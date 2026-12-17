const DEFAULT_ORIGINS = [
  'https://silasdeng.github.io',
  'https://novelst.netlify.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:8787',
  'http://127.0.0.1:8787',
];

const MAX_BODY_BYTES = Number(process.env.API_MAX_BODY_BYTES || 1_500_000);

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }
}

function allowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS;
  if (!raw || !raw.trim()) return DEFAULT_ORIGINS;
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function originAllowed(origin) {
  if (!origin) return true;
  const list = allowedOrigins();
  return list.includes('*') || list.includes(origin);
}

export function corsHeaders(request) {
  const origin = request.headers.get('Origin');
  const headers = { Vary: 'Origin' };
  if (!origin) return headers;
  if (!originAllowed(origin)) return headers;
  const list = allowedOrigins();
  headers['Access-Control-Allow-Origin'] = list.includes('*') ? '*' : origin;
  headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS';
  headers['Access-Control-Allow-Headers'] = 'Content-Type,Accept';
  headers['Access-Control-Max-Age'] = '86400';
  return headers;
}

export function ensureAllowedOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!originAllowed(origin)) {
    throw new HttpError(403, 'origin_not_allowed', '这个来源暂时没有被允许访问 API。');
  }
}

export function json(request, body, { status = 200, headers = {} } = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...corsHeaders(request),
      ...headers,
    },
  });
}

export function preflight(request) {
  ensureAllowedOrigin(request);
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(request),
      'Access-Control-Max-Age': '86400',
    },
  });
}

export function errorResponse(request, error) {
  const status = Number.isInteger(error?.status) ? error.status : 500;
  const code = error?.code || 'internal_error';
  const message =
    error?.expose === false
      ? '后端发生了一个未预期的问题。'
      : error?.message || '后端发生了一个未预期的问题。';
  return json(request, { ok: false, error: { code, message } }, { status });
}

export async function readJson(request) {
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (declaredLength > MAX_BODY_BYTES) {
    throw new HttpError(413, 'payload_too_large', '请求内容过大。请减少设定或正文后再试。');
  }
  let text;
  try {
    text = await request.text();
  } catch {
    throw new HttpError(400, 'invalid_body', '无法读取请求内容。');
  }
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
    throw new HttpError(413, 'payload_too_large', '请求内容过大。请减少设定或正文后再试。');
  }
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, 'invalid_json', '请求内容不是有效的 JSON。');
  }
}

export function requireObject(value, field) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'invalid_request', `请求缺少字段 ${field}。`);
  }
  return value;
}

export function requireText(value, field, { maxLength = 20000, required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) throw new HttpError(400, 'invalid_request', `请求缺少字段 ${field}。`);
    return '';
  }
  if (typeof value !== 'string') {
    throw new HttpError(400, 'invalid_request', `字段 ${field} 必须是文本。`);
  }
  if (required && !value.trim()) {
    throw new HttpError(400, 'invalid_request', `字段 ${field} 不能为空。`);
  }
  return value.trim().slice(0, maxLength);
}

export function requireArray(value, field, { maxLength = 100 } = {}) {
  if (!Array.isArray(value)) {
    throw new HttpError(400, 'invalid_request', `字段 ${field} 必须是数组。`);
  }
  return value.slice(0, maxLength);
}

