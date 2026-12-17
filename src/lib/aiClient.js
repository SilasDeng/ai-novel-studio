const configuredBase = String(import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');
const isNetlifyHost =
  typeof window !== 'undefined' && /(^|\.)netlify\.app$/i.test(window.location.hostname);
const baseUrl = configuredBase;

/**
 * 是否使用真实后端。
 * - Netlify 托管的页面默认调用同源 /api；
 * - GitHub Pages 需要在构建时配置 VITE_API_BASE_URL；
 * - 两者都没有时继续使用本地演示，方便离线检查界面。
 */
export const isRemoteAI = Boolean(configuredBase) || isNetlifyHost;

function endpoint(path) {
  return `${baseUrl}${path}`;
}

function apiError(message, { status = 0, code = 'api_error' } = {}) {
  const error = new Error(message);
  error.name = 'ApiError';
  error.status = status;
  error.code = code;
  return error;
}

async function errorFromResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  const message =
    payload?.error?.message ||
    (response.status === 401 || response.status === 403
      ? '后端拒绝了这次请求，请检查部署和访问权限。'
      : `后端请求失败（${response.status}）。`);
  return apiError(message, {
    status: response.status,
    code: payload?.error?.code || 'http_error',
  });
}

async function postJson(path, body, { signal } = {}) {
  let response;
  try {
    response = await fetch(endpoint(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw apiError('无法连接后端，请检查网络或稍后再试。', { code: 'network_error' });
  }
  if (!response.ok) throw await errorFromResponse(response);
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw apiError('后端返回了无法解析的响应。', { code: 'invalid_response' });
  }
  if (payload?.ok === false) {
    throw apiError(payload?.error?.message || '后端请求失败。', {
      status: response.status,
      code: payload?.error?.code || 'api_error',
    });
  }
  return payload;
}

function previousChapters(project, chapter) {
  return (project?.chapters || [])
    .filter((item) => item.number < (chapter?.number || 1))
    .sort((a, b) => a.number - b.number)
    .map((item) => ({
      number: item.number,
      title: item.title || '',
      summary: item.summary || String(item.content || '').slice(0, 500),
    }));
}

function generateBody({ project, chapter, instruction = '', scene = null }) {
  return {
    bible: project.bible,
    chapter: {
      number: chapter.number,
      title: chapter.title || '',
      content: chapter.content || '',
      summary: chapter.summary || '',
    },
    previousChapters: previousChapters(project, chapter),
    storyState: project.storyState || null,
    scene,
    instruction,
  };
}

function rewriteBody({ project, chapter, instruction = '' }) {
  return {
    bible: project.bible,
    chapter: {
      number: chapter.number,
      title: chapter.title || '',
      content: chapter.content || '',
      summary: chapter.summary || '',
    },
    previousChapters: previousChapters(project, chapter),
    storyState: project.storyState || null,
    instruction,
  };
}

export async function checkWorksheetSectionRemote({ bible, sectionId, requiredMissing = [] }) {
  const payload = await postJson('/api/worksheet/check', {
    bible,
    sectionId,
    requiredMissing,
  });
  return {
    tone: payload.tone === 'gap' ? 'gap' : 'ok',
    summary: payload.summary || '',
    question: payload.question || '',
  };
}

export async function completeWorksheetSectionRemote({ bible, sectionId, emptyFields = [] }) {
  const payload = await postJson('/api/worksheet/complete', {
    bible,
    sectionId,
    emptyFields,
  });
  return payload.drafts || [];
}

export async function planScenesRemote({ bible, chapterIndex, chapter, storyState, context }) {
  const payload = await postJson('/api/scenes/plan', {
    bible,
    chapterIndex,
    chapter,
    storyState,
    context,
  });
  return payload.scenes || [];
}

export async function* streamChapterRemote({
  project,
  chapter,
  instruction = '',
  scene = null,
  signal,
}) {
  const body = generateBody({ project, chapter, instruction, scene });
  let response;
  try {
    response = await fetch(endpoint('/api/chapter/generate'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw apiError('无法连接后端，请检查网络或稍后再试。', { code: 'network_error' });
  }
  if (!response.ok) throw await errorFromResponse(response);
  if (!response.body) throw apiError('后端没有返回可读取的内容。', { code: 'empty_stream' });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let emitted = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        const block = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        boundary = buffer.indexOf('\n\n');
        for (const line of block.split(/\r?\n/)) {
          if (!line.startsWith('data:')) continue;
          const raw = line.slice(5).trim();
          if (!raw) continue;
          let event;
          try {
            event = JSON.parse(raw);
          } catch {
            continue;
          }
          if (event.type === 'delta' && event.text) {
            emitted += 1;
            yield event.text;
          } else if (event.type === 'error') {
            throw apiError(event.error?.message || '生成过程被中断，请再试一次。', {
              code: event.error?.code || 'stream_error',
            });
          }
        }
      }
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // 忽略释放异常
    }
  }
  if (!emitted) {
    throw apiError('模型没有写出正文，请再试一次。', { code: 'empty_generation' });
  }
}

export async function requestChapterRewriteRemote({ project, chapter, instruction = '' }) {
  const payload = await postJson('/api/chapter/rewrite', rewriteBody({ project, chapter, instruction }));
  return payload.text || '';
}

export async function generateChapterSummaryRemote({ project, chapter }) {
  const payload = await postJson('/api/chapter/summary', {
    bible: project.bible,
    chapter: {
      number: chapter.number,
      title: chapter.title || '',
      content: chapter.content || '',
    },
  });
  return payload.summary || '';
}

export async function reviewChapterRemote({ project, chapter }) {
  const payload = await postJson('/api/review', {
    bible: project.bible,
    chapter: {
      number: chapter.number,
      title: chapter.title || '',
      content: chapter.content || '',
      summary: chapter.summary || '',
    },
    storyState: project.storyState || null,
  });
  return payload;
}

export async function extractMemoryRemote({ project, chapter }) {
  const payload = await postJson('/api/memory/extract', {
    bible: project.bible,
    chapter: {
      number: chapter.number,
      title: chapter.title || '',
      content: chapter.content || '',
      summary: chapter.summary || '',
    },
    storyState: project.storyState || null,
  });
  return payload;
}
