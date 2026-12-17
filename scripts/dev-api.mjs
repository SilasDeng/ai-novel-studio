import http from 'node:http';
import { randomUUID } from 'node:crypto';
import handler from '../netlify/functions/api.mjs';

const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || '127.0.0.1';

const server = http.createServer(async (req, res) => {
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue;
      headers.set(key, Array.isArray(value) ? value.join(', ') : String(value));
    }
    const request = new Request(`http://${req.headers.host || `${host}:${port}`}${req.url}`, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method || 'GET') ? undefined : body,
    });
    const response = await handler(request, {
      ip: req.socket.remoteAddress?.replace(/^::ffff:/, '') || '127.0.0.1',
      requestId: randomUUID(),
      site: { name: 'local-dev', id: 'local-dev', url: `http://${host}:${port}` },
    });
    const responseHeaders = {};
    for (const [key, value] of response.headers.entries()) responseHeaders[key] = value;
    res.writeHead(response.status, responseHeaders);
    if (!response.body) {
      res.end();
      return;
    }
    const reader = response.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
    res.end();
  } catch (error) {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify({
          ok: false,
          error: { code: 'local_server_error', message: error?.message || 'Local server error' },
        }),
      );
    } else {
      res.end();
    }
  }
});

server.listen(port, host, () => {
  console.log(`XUYA local API listening on http://${host}:${port}`);
  console.log(`Health check: http://${host}:${port}/api/health`);
  console.log('Set KIMI_API_KEY in the environment before testing model endpoints.');
});
