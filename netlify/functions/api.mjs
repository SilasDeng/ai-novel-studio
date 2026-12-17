import {
  corsHeaders,
  ensureAllowedOrigin,
  errorResponse,
  HttpError,
  json,
  preflight,
  readJson,
  requireArray,
  requireObject,
  requireText,
} from '../lib/http.mjs';
import {
  isKimiConfigured,
  kimiJson,
  kimiModel,
  kimiStream,
  kimiText,
  readKimiStream,
} from '../lib/kimi.mjs';
import {
  chapterMessages,
  checkMessages,
  completeMessages,
  memoryMessages,
  reviewMessages,
  rewriteMessages,
  scenePlanMessages,
  schemas,
  summaryMessages,
} from '../lib/prompts.mjs';

const RATE_WINDOW_MS = Number(process.env.API_RATE_WINDOW_SECONDS || 600) * 1000;
const RATE_LIMIT_MAX = Number(process.env.API_RATE_LIMIT || 60);
const rateBuckets = new Map();

function apiPath(request) {
  const raw = new URL(request.url).pathname;
  const cleaned = raw
    .replace(/^\/\.netlify\/functions\/api(?=\/|$)/, '')
    .replace(/^\/api(?=\/|$)/, '');
  return (cleaned || '/').replace(/\/+$/, '') || '/';
}

function clientKey(request, context) {
  const forwarded = request.headers.get('x-forwarded-for');
  return context?.ip || forwarded?.split(',')[0]?.trim() || 'unknown';
}

function enforceRateLimit(request, context, path) {
  if (path === '/health') return null;
  const key = clientKey(request, context);
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now - bucket.startedAt >= RATE_WINDOW_MS) {
    rateBuckets.set(key, { startedAt: now, count: 1 });
    if (rateBuckets.size > 1000) {
      for (const [candidate, item] of rateBuckets) {
        if (now - item.startedAt >= RATE_WINDOW_MS) rateBuckets.delete(candidate);
      }
    }
    return null;
  }
  bucket.count += 1;
  if (bucket.count > RATE_LIMIT_MAX) {
    const retryAfter = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - bucket.startedAt)) / 1000));
    return retryAfter;
  }
  return null;
}

function textValue(value, maxLength = 1000) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function cleanBible(value) {
  return requireObject(value, 'bible');
}

function cleanChapter(value, { maxContent = 50_000 } = {}) {
  const raw = requireObject(value, 'chapter');
  const numberValue = Number(raw.number);
  return {
    number: Number.isFinite(numberValue) && numberValue > 0 ? Math.floor(numberValue) : 1,
    title: textValue(raw.title, 200),
    content: textValue(raw.content, maxContent),
    summary: textValue(raw.summary, 1200),
  };
}

function cleanPreviousChapters(value) {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-8)
    .map((item, index) => ({
      number:
        Number.isFinite(Number(item?.number)) && Number(item?.number) > 0
          ? Math.floor(Number(item.number))
          : index + 1,
      title: textValue(item?.title, 200),
      summary: textValue(item?.summary, 1000),
    }))
    .filter((item) => item.title || item.summary);
}

function cleanPreviousChaptersForRewrite(value) {
  return cleanPreviousChapters(value);
}

function cleanStoryState(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value;
}

function cleanScene(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return {
    title: textValue(value.title, 200),
    pov: textValue(value.pov, 200),
    time: textValue(value.time, 200),
    place: textValue(value.place, 200),
    goal: textValue(value.goal, 600),
    obstacle: textValue(value.obstacle, 600),
    turn: textValue(value.turn, 600),
    cost: textValue(value.cost, 600),
  };
}

function cleanEmptyFields(value) {
  if (value === undefined || value === null) return [];
  const list = requireArray(value, 'emptyFields', { maxLength: 30 });
  return list
    .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
    .map((item) => ({
      path: textValue(item.path, 200),
      label: textValue(item.label, 80),
      hint: textValue(item.hint, 300),
    }))
    .filter((item) => item.path);
}

function cleanSceneDrafts(scenes, chapterTitle) {
  const list = Array.isArray(scenes) ? scenes.slice(0, 8) : [];
  return list.map((scene) => ({
    title: textValue(scene?.title, 200) || chapterTitle || '新场景',
    pov: textValue(scene?.pov, 200),
    time: textValue(scene?.time, 200),
    place: textValue(scene?.place, 200),
    goal: textValue(scene?.goal, 800),
    obstacle: textValue(scene?.obstacle, 800),
    turn: textValue(scene?.turn, 800),
    cost: textValue(scene?.cost, 800),
  }));
}

function sseHeaders(request) {
  return {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store, no-transform',
    'X-Accel-Buffering': 'no',
    'X-Content-Type-Options': 'nosniff',
    Connection: 'keep-alive',
    ...corsHeaders(request),
  };
}

function createGenerationStream(upstream, model, abortController, wasCancelled) {
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (payload) => {
        if (closed) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };
      const close = () => {
        if (closed) return;
        closed = true;
        try {
          controller.close();
        } catch {
          // The client may have already closed the stream.
        }
      };
      send({ type: 'status', phase: 'thinking', model });
      const keepAlive = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(': keep-alive\n\n'));
        } catch {
          closed = true;
          clearInterval(keepAlive);
        }
      }, 15_000);
      let text = '';
      let usage = null;
      let finishReason = null;
      try {
        for await (const event of readKimiStream(upstream)) {
          if (event.type === 'text') {
            text += event.text;
            send({ type: 'delta', text: event.text });
          } else if (event.type === 'done') {
            usage = event.usage || null;
            finishReason = event.finishReason || null;
          }
        }
        if (!text.trim()) {
          send({
            type: 'error',
            error: { code: 'empty_generation', message: '模型没有写出正文，请再试一次。' },
          });
        } else {
          send({
            type: 'done',
            model,
            finishReason,
            usage,
          });
        }
      } catch (error) {
        console.error('[api] streaming response failed', error?.code || error?.name || 'unknown');
        if (!wasCancelled()) {
          send({
            type: 'error',
            error: {
              code: error?.code || 'stream_failed',
              message:
                error?.name === 'AbortError' || error?.name === 'TimeoutError'
                  ? '本次生成超时或被中断，已经写下的内容仍然保留。'
                  : '生成过程中出现了问题，已经写下的内容仍然保留。',
            },
          });
        }
      } finally {
        clearInterval(keepAlive);
        close();
      }
    },
    cancel() {
      abortController.abort();
    },
  });
}

async function handleCheck(request, body) {
  const bible = cleanBible(body.bible);
  const sectionId = requireText(body.sectionId, 'sectionId', { required: true, maxLength: 60 });
  const requiredMissing = Array.isArray(body.requiredMissing)
    ? body.requiredMissing.map((item) => textValue(item, 100)).filter(Boolean).slice(0, 20)
    : [];
  const { data } = await kimiJson({
    messages: checkMessages({ bible, sectionId, requiredMissing }),
    schema: schemas.check,
    maxCompletionTokens: 2048,
    reasoning: 'low',
  });
  let summary = textValue(data.summary, 800);
  const question = textValue(data.question, 300);
  if (!summary) throw new HttpError(502, 'empty_model_output', '模型没有返回检查结果。');
  if (requiredMissing.length && !requiredMissing.some((label) => summary.includes(label))) {
    summary = `这一格还有未填写的内容：${requiredMissing.join('、')}。${summary}`;
  }
  const tone = requiredMissing.length ? 'gap' : data.tone === 'gap' ? 'gap' : 'ok';
  return json(request, { ok: true, tone, summary, question });
}

async function handleComplete(request, body) {
  const bible = cleanBible(body.bible);
  const sectionId = requireText(body.sectionId, 'sectionId', { required: true, maxLength: 60 });
  const emptyFields = cleanEmptyFields(body.emptyFields);
  if (!emptyFields.length) return json(request, { ok: true, drafts: [] });
  const { data } = await kimiJson({
    messages: completeMessages({ bible, sectionId, emptyFields }),
    schema: schemas.complete,
    maxCompletionTokens: 4096,
    reasoning: 'low',
  });
  const allowed = new Map(emptyFields.map((field) => [field.path, field]));
  const seen = new Set();
  const drafts = [];
  for (const item of Array.isArray(data.drafts) ? data.drafts : []) {
    if (!item || typeof item !== 'object') continue;
    const path = textValue(item.path, 200);
    if (!allowed.has(path) || seen.has(path)) continue;
    const value = textValue(item.value, 3000);
    if (!value) continue;
    seen.add(path);
    drafts.push({ path, label: allowed.get(path).label || path, value });
  }
  return json(request, { ok: true, drafts });
}

async function handleScenePlan(request, body) {
  const bible = cleanBible(body.bible);
  const chapterIndex = Number(body.chapterIndex);
  if (!Number.isInteger(chapterIndex) || chapterIndex < 0) {
    throw new HttpError(400, 'invalid_request', 'chapterIndex 必须是非负整数。');
  }
  const chapter = cleanChapter(body.chapter);
  const storyState = cleanStoryState(body.storyState);
  const context = cleanStoryState(body.context);
  const { data } = await kimiJson({
    messages: scenePlanMessages({ bible, chapterIndex, chapter, storyState, context }),
    schema: schemas.scenes,
    maxCompletionTokens: 6144,
    reasoning: 'low',
  });
  const scenes = cleanSceneDrafts(data.scenes, chapter.title);
  return json(request, { ok: true, scenes });
}

async function handleGenerate(request, body) {
  const bible = cleanBible(body.bible);
  const chapter = cleanChapter(body.chapter);
  const previousChapters = cleanPreviousChapters(body.previousChapters);
  const storyState = cleanStoryState(body.storyState);
  const scene = cleanScene(body.scene);
  const instruction = requireText(body.instruction, 'instruction', { maxLength: 3000 });
  const messages = chapterMessages({
    bible,
    chapter,
    previousChapters,
    storyState,
    scene,
    instruction,
  });

  const abortController = new AbortController();
  let cancelled = false;
  const markCancelled = () => {
    cancelled = true;
    abortController.abort();
  };
  if (request.signal) {
    if (request.signal.aborted) abortController.abort();
    else request.signal.addEventListener('abort', markCancelled, { once: true });
  }

  const upstream = await kimiStream({
    messages,
    maxCompletionTokens: Number(process.env.KIMI_STREAM_MAX_TOKENS || 8192),
    reasoning: process.env.KIMI_STREAM_REASONING_EFFORT || 'low',
    signal: abortController.signal,
    timeoutMs: Number(process.env.KIMI_STREAM_TIMEOUT_MS || 55_000),
  });

  return new Response(
    createGenerationStream(upstream.response, upstream.model, abortController, () => cancelled),
    {
      status: 200,
      headers: sseHeaders(request),
    },
  );
}

async function handleRewrite(request, body) {
  const bible = cleanBible(body.bible);
  const chapter = cleanChapter(body.chapter);
  const previousChapters = cleanPreviousChaptersForRewrite(body.previousChapters);
  const storyState = cleanStoryState(body.storyState);
  const instruction = requireText(body.instruction, 'instruction', { maxLength: 3000 });
  if (!chapter.content.trim()) {
    throw new HttpError(400, 'empty_chapter', '这一章还没有正文，不能改写。');
  }
  const result = await kimiText({
    messages: rewriteMessages({ bible, chapter, previousChapters, storyState, instruction }),
    maxCompletionTokens: Number(process.env.KIMI_REWRITE_MAX_TOKENS || 8192),
    reasoning: process.env.KIMI_REWRITE_REASONING_EFFORT || 'low',
    signal: request.signal,
    timeoutMs: 50_000,
  });
  return json(request, { ok: true, text: result.text, usage: result.usage });
}

async function handleSummary(request, body) {
  const bible = cleanBible(body.bible);
  const chapter = cleanChapter(body.chapter);
  if (!chapter.content.trim()) {
    throw new HttpError(400, 'empty_chapter', '本章还没有正文，不能生成摘要。');
  }
  const { data } = await kimiJson({
    messages: summaryMessages({ bible, chapter }),
    schema: schemas.summary,
    maxCompletionTokens: 4096,
    reasoning: 'low',
    signal: request.signal,
  });
  return json(request, { ok: true, summary: textValue(data.summary, 1200) });
}

async function handleReview(request, body) {
  const bible = cleanBible(body.bible);
  const chapter = cleanChapter(body.chapter);
  const storyState = cleanStoryState(body.storyState);
  if (!chapter.content.trim()) {
    throw new HttpError(400, 'empty_chapter', '本章还没有正文，不能运行审校。');
  }
  const { data } = await kimiJson({
    messages: reviewMessages({ bible, chapter, storyState }),
    schema: schemas.review,
    maxCompletionTokens: 4096,
    reasoning: 'low',
    signal: request.signal,
  });
  return json(request, { ok: true, ...data });
}

async function handleMemory(request, body) {
  const bible = cleanBible(body.bible);
  const chapter = cleanChapter(body.chapter);
  const storyState = cleanStoryState(body.storyState);
  if (!chapter.content.trim()) {
    throw new HttpError(400, 'empty_chapter', '本章还没有正文，不能提取记忆。');
  }
  const { data } = await kimiJson({
    messages: memoryMessages({ bible, chapter, storyState }),
    schema: schemas.memory,
    maxCompletionTokens: 4096,
    reasoning: 'low',
    signal: request.signal,
  });
  return json(request, { ok: true, ...data });
}

const POST_ROUTES = {
  '/worksheet/check': handleCheck,
  '/worksheet/complete': handleComplete,
  '/scenes/plan': handleScenePlan,
  '/chapter/generate': handleGenerate,
  '/chapter/rewrite': handleRewrite,
  '/chapter/summary': handleSummary,
  '/review': handleReview,
  '/memory/extract': handleMemory,
};

export default async function handler(request, context = {}) {
  const method = String(request.method || 'GET').toUpperCase();
  const path = apiPath(request);
  try {
    ensureAllowedOrigin(request);
    if (method === 'OPTIONS') return preflight(request);

    if (path === '/health') {
      if (method !== 'GET') {
        return json(
          request,
          { ok: false, error: { code: 'method_not_allowed', message: '这个接口只支持 GET。' } },
          { status: 405, headers: { Allow: 'GET, OPTIONS' } },
        );
      }
      return json(request, {
        ok: true,
        service: 'xuya-api',
        provider: 'kimi',
        model: kimiModel(),
        configured: isKimiConfigured(),
        timestamp: new Date().toISOString(),
      });
    }

    const retryAfter = enforceRateLimit(request, context, path);
    if (retryAfter) {
      return json(
        request,
        {
          ok: false,
          error: { code: 'rate_limited', message: '请求有点多，请稍等一会儿再试。' },
        },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } },
      );
    }

    if (!POST_ROUTES[path]) {
      return json(
        request,
        { ok: false, error: { code: 'not_found', message: '没有这个 API 接口。' } },
        { status: 404 },
      );
    }

    if (method !== 'POST') {
      return json(
        request,
        { ok: false, error: { code: 'method_not_allowed', message: '这个接口只支持 POST。' } },
        { status: 405, headers: { Allow: 'POST, OPTIONS' } },
      );
    }

    if (!isKimiConfigured()) {
      return json(
        request,
        {
          ok: false,
          error: {
            code: 'provider_not_configured',
            message: '后端还没有配置 KIMI_API_KEY。请先在 Netlify 环境变量中配置后再试。',
          },
        },
        { status: 503 },
      );
    }

    const body = await readJson(request);
    return await POST_ROUTES[path](request, body);
  } catch (error) {
    if (error instanceof HttpError || error?.name === 'KimiError') {
      return errorResponse(request, error);
    }
    console.error('[api] unexpected error', error?.code || error?.name || 'unknown');
    return errorResponse(
      request,
      new HttpError(500, 'internal_error', '后端发生了一个未预期的问题。'),
    );
  }
}
