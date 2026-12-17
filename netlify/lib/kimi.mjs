const DEFAULT_BASE_URL = 'https://api.moonshot.cn/v1';
const DEFAULT_MODEL = 'kimi-k3.1-pro';

export class KimiError extends Error {
  constructor(message, { status = 502, code = 'provider_error', expose = true } = {}) {
    super(message);
    this.name = 'KimiError';
    this.status = status;
    this.code = code;
    this.expose = expose;
  }
}

export function isKimiConfigured() {
  return Boolean(process.env.KIMI_API_KEY && process.env.KIMI_API_KEY.trim());
}

export function kimiModel() {
  return (process.env.KIMI_MODEL || DEFAULT_MODEL).trim();
}

function settings() {
  const apiKey = process.env.KIMI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new KimiError('后端还没有配置 KIMI_API_KEY。请先在 Netlify 环境变量中配置后再试。', {
      status: 503,
      code: 'provider_not_configured',
    });
  }
  const baseUrl = (process.env.KIMI_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
  return { apiKey: apiKey.trim(), baseUrl, model: kimiModel() };
}

function reasoningEffort(value) {
  const requested = String(value || process.env.KIMI_REASONING_EFFORT || 'low').toLowerCase();
  return ['low', 'high', 'max'].includes(requested) ? requested : 'low';
}

function buildBody({
  messages,
  stream = false,
  schema = null,
  maxCompletionTokens = 2048,
  reasoning = 'low',
}) {
  const body = {
    model: kimiModel(),
    messages,
    reasoning_effort: reasoningEffort(reasoning),
    max_completion_tokens: Number.isFinite(maxCompletionTokens)
      ? Math.max(64, Math.min(131072, Math.floor(maxCompletionTokens)))
      : 2048,
  };
  if (stream) {
    body.stream = true;
    body.stream_options = { include_usage: true };
  }
  if (schema) {
    body.response_format = {
      type: 'json_schema',
      json_schema: {
        name: schema.name,
        strict: true,
        schema: schema.schema,
      },
    };
  }
  return body;
}

function mapTransportError(error) {
  if (error?.name === 'AbortError' || error?.name === 'TimeoutError') {
    return new KimiError('Kimi 请求超时或被取消，请稍后再试。', {
      status: 504,
      code: 'provider_timeout',
    });
  }
  return new KimiError('无法连接 Kimi API。请稍后再试。', {
    status: 502,
    code: 'provider_network_error',
  });
}

async function upstreamError(response) {
  let raw = '';
  try {
    raw = await response.text();
  } catch {
    raw = '';
  }
  const status = response.status;
  if (status === 401 || status === 403) {
    return new KimiError('Kimi 鉴权失败。请检查 Netlify 环境变量 KIMI_API_KEY 是否是有效的开放平台密钥。', {
      status: 503,
      code: 'provider_auth_failed',
    });
  }
  if (status === 402) {
    return new KimiError('Kimi 账户余额不足，请先在 Kimi 开放平台充值。', {
      status: 402,
      code: 'provider_insufficient_balance',
    });
  }
  if (status === 429) {
    return new KimiError('Kimi 请求太频繁，请稍后再试。', {
      status: 429,
      code: 'provider_rate_limited',
    });
  }
  if (status === 400) {
    return new KimiError('模型请求格式无效。', {
      status: 400,
      code: 'provider_bad_request',
      expose: false,
    });
  }
  return new KimiError('Kimi API 暂时不可用，请稍后再试。', {
    status: 502,
    code: 'provider_unavailable',
  });
}

function combineSignals(signal, timeoutMs) {
  const timeout = AbortSignal.timeout(timeoutMs);
  if (!signal) return timeout;
  if (typeof AbortSignal.any === 'function') return AbortSignal.any([signal, timeout]);
  return signal;
}

export async function kimiJson({
  messages,
  schema,
  maxCompletionTokens = 2048,
  reasoning = 'low',
  signal,
  timeoutMs = 50_000,
}) {
  const { apiKey, baseUrl } = settings();
  const requestSignal = combineSignals(signal, timeoutMs);
  let response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(
        buildBody({ messages, schema, maxCompletionTokens, reasoning }),
      ),
      signal: requestSignal,
    });
  } catch (error) {
    throw mapTransportError(error);
  }
  if (!response.ok) throw await upstreamError(response);

  let data;
  try {
    data = await response.json();
  } catch {
    throw new KimiError('模型返回了无法解析的响应。', {
      status: 502,
      code: 'invalid_provider_response',
    });
  }
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new KimiError('模型没有返回内容。', {
      status: 502,
      code: 'empty_provider_response',
    });
  }
  let parsed;
  try {
    parsed = JSON.parse(stripJsonFence(content));
  } catch {
    throw new KimiError('模型返回的内容不是有效 JSON。', {
      status: 502,
      code: 'invalid_model_json',
    });
  }
  return { data: parsed, usage: data?.usage || null };
}

export async function kimiText({
  messages,
  maxCompletionTokens = 4096,
  reasoning = 'low',
  signal,
  timeoutMs = 50_000,
}) {
  const { apiKey, baseUrl } = settings();
  const requestSignal = combineSignals(signal, timeoutMs);
  let response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(buildBody({ messages, maxCompletionTokens, reasoning })),
      signal: requestSignal,
    });
  } catch (error) {
    throw mapTransportError(error);
  }
  if (!response.ok) throw await upstreamError(response);

  let data;
  try {
    data = await response.json();
  } catch {
    throw new KimiError('模型返回了无法解析的响应。', {
      status: 502,
      code: 'invalid_provider_response',
    });
  }
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new KimiError('模型没有返回内容。', {
      status: 502,
      code: 'empty_provider_response',
    });
  }
  return {
    text: content.trim(),
    usage: data?.usage || null,
    finishReason: data?.choices?.[0]?.finish_reason || null,
  };
}

export async function kimiStream({
  messages,
  maxCompletionTokens = 8192,
  reasoning = 'low',
  signal,
  timeoutMs = 55_000,
}) {
  const { apiKey, baseUrl, model } = settings();
  const requestSignal = combineSignals(signal, timeoutMs);
  let response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(buildBody({ messages, stream: true, maxCompletionTokens, reasoning })),
      signal: requestSignal,
    });
  } catch (error) {
    throw mapTransportError(error);
  }
  if (!response.ok) throw await upstreamError(response);
  return { response, model };
}

export async function* readKimiStream(response) {
  const reader = response.body?.getReader();
  if (!reader) {
    throw new KimiError('模型没有返回可读取的流。', {
      status: 502,
      code: 'empty_provider_stream',
    });
  }
  const decoder = new TextDecoder();
  let buffer = '';
  let usage = null;
  let finishReason = null;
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
        for (const rawLine of block.split(/\r?\n/)) {
          if (!rawLine.startsWith('data:')) continue;
          const payload = rawLine.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          let parsed;
          try {
            parsed = JSON.parse(payload);
          } catch {
            continue;
          }
          if (parsed.usage) usage = parsed.usage;
          const choice = parsed.choices?.[0];
          if (choice?.finish_reason) finishReason = choice.finish_reason;
          const text = choice?.delta?.content;
          if (typeof text === 'string' && text) {
            yield { type: 'text', text };
          }
        }
      }
    }
    yield { type: 'done', usage, finishReason };
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // ignore
    }
  }
}

function stripJsonFence(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed.startsWith('```')) return trimmed;
  return trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}
