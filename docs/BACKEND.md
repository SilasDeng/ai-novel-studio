# Netlify 后端（Kimi K3.1 Pro）

后端运行在 **Netlify Functions**（Node 22）中，通过 `/api/*` 提供接口；模型调用由服务端完成，浏览器只拿到 `VITE_API_BASE_URL` 指向的 API 地址，不接触 `KIMI_API_KEY`。

## 目录结构

```text
netlify.toml                  # 构建、Functions 目录、/api/* 重写
netlify/functions/api.mjs     # API 路由入口
netlify/lib/kimi.mjs          # Kimi Chat Completions 适配与 SSE 解析
netlify/lib/prompts.mjs       # 各阶段的系统提示词与 JSON Schema
netlify/lib/http.mjs          # CORS、输入大小限制、错误响应
scripts/dev-api.mjs           # 本地 Node HTTP 适配器
```

## 部署到 Netlify

1. 在 Netlify 里导入仓库 `SilasDeng/ai-novel-studio`，分支选 `main`。
2. 构建配置已经写在 `netlify.toml` 中：
   - Build command：`pnpm build`
   - Publish directory：`dist`
   - Functions directory：`netlify/functions`
   - `/api/*` 重写到 `/.netlify/functions/api/:splat`
3. 在 **Site configuration → Environment variables** 中配置：

   | 变量 | 是否必需 | 说明 |
   | --- | --- | --- |
   | `KIMI_API_KEY` | 是 | Kimi 开放平台（platform.kimi.com）的 API Key；只能在 Netlify 中配置 |
   | `KIMI_MODEL` | 否 | 默认 `kimi-k3.1-pro` |
   | `KIMI_BASE_URL` | 否 | 默认 `https://api.moonshot.cn/v1` |
   | `ALLOWED_ORIGINS` | 否 | 逗号分隔的浏览器来源白名单，默认包含 `https://silasdeng.github.io` 与 `https://novelst.netlify.app` |
   | `KIMI_REASONING_EFFORT` | 否 | `low` / `high` / `max`，默认 `low` |
   | `KIMI_STREAM_MAX_TOKENS` | 否 | 正文生成的最大输出 token，默认 8192 |
   | `KIMI_STREAM_REASONING_EFFORT` | 否 | 正文生成的推理强度，默认 `low` |
   | `API_RATE_LIMIT` | 否 | 每 IP 在窗口内的请求数上限，默认 60 |
   | `API_RATE_WINDOW_SECONDS` | 否 | 限流窗口秒数，默认 600 |

4. 让站点可以公开访问。如果访问 `https://你的站点.netlify.app/` 时被 401 重定向到 Netlify 登录页，说明站点的访问保护仍开启；GitHub Pages 前端会无法调用这个 API。
5. 重新部署后检查：

   ```text
   GET https://你的站点.netlify.app/api/health
   ```

   期望返回 JSON 中包含：

   ```json
   { "ok": true, "provider": "kimi", "model": "kimi-k3.1-pro", "configured": true }
   ```

如果 `configured` 为 `false`，说明当前部署还没有读取到 `KIMI_API_KEY`；修改环境变量后需要重新部署。

## 前端在两种模式下工作

- **Netlify 托管的页面**：自动使用同源 `/api`，不需要设置 `VITE_API_BASE_URL`。
- **GitHub Pages 托管的页面**：需要一个构建时环境变量：

  ```text
  VITE_API_BASE_URL=https://你的站点.netlify.app
  ```

  然后重新构建并部署 GitHub Pages。如果不设置，页面继续使用浏览器里的本地演示模式，不会消耗模型额度。

本地开发时可以用快捷方式测试真实后端：

```text
VITE_API_BASE_URL=http://127.0.0.1:8787
```

## 接口

所有 JSON 接口失败时返回：

```json
{ "ok": false, "error": { "code": "...", "message": "..." } }
```

### `GET /api/health`

返回服务状态、模型名和是否已经配置密钥。不需要模型调用。

### `POST /api/worksheet/check`

检查当前六格区块。请求：

```json
{
  "bible": {},
  "sectionId": "characters",
  "requiredMissing": ["主角底线"]
}
```

返回 `tone`（`ok` / `gap`）、`summary`、`question`。它只检查和追问，不替创作者写答案。

### `POST /api/worksheet/complete`

为空字段生成待确认草稿。请求：

```json
{
  "bible": {},
  "sectionId": "time",
  "emptyFields": [
    { "path": "time.season", "label": "季节与时段", "hint": "..." }
  ]
}
```

返回：

```json
{
  "ok": true,
  "drafts": [{ "path": "time.season", "label": "季节与时段", "value": "..." }]
}
```

只使用请求中提供的 path；不会覆盖已有内容。前端需要把这些结果标记为“待确认草稿”，不能自动写入。

### `POST /api/scenes/plan`

把一章节拍拆成场景卡。请求：

```json
{
  "bible": {},
  "chapterIndex": 0,
  "chapter": { "number": 1, "title": "回声抵达之前", "summary": "..." },
  "storyState": {},
  "context": {}
}
```

返回场景数组，每场包含 `title / pov / time / place / goal / obstacle / turn / cost`。

### `POST /api/chapter/generate`（SSE）

根据故事骨架、前情摘要、故事状态和可选场景卡生成正文。请求：

```json
{
  "bible": {},
  "chapter": { "number": 1, "title": "...", "content": "", "summary": "" },
  "previousChapters": [{ "number": 1, "title": "...", "summary": "..." }],
  "storyState": {},
  "scene": null,
  "instruction": ""
}
```

返回 `text/event-stream`（SSE）：

- `{"type":"status", "phase":"thinking"}`：开始生成；
- `{"type":"delta", "text":"..."}`：正文增量，不包含思维链；
- `{"type":"done", "usage":{...}}`：完成；
- `{"type":"error", "error":{"code":"...","message":"..."}}`：生成中断。

Netlify 流式函数有 60 秒执行上限；本实现默认在 55 秒左右结束并给出可重试的错误，已经收到的正文由前端保留。

### `POST /api/chapter/rewrite`

请求与生成类似，额外包含 `chapter.content` 与 `instruction`。返回：

```json
{ "ok": true, "text": "改写后的完整正文", "usage": {} }
```

客户端用预览确认后才替换正文。

### `POST /api/chapter/summary`

请求包含 `bible` 与 `chapter`（含 `content`）。返回：

```json
{ "ok": true, "summary": "..." }
```

### `POST /api/review`

检查风格、叙事视角、人物一致性和节奏，返回 `overview` 与 `checks[]`。这是审校环节的后端接口，前端界面仍待接入。

### `POST /api/memory/extract`

从本章正文提取人物状态、关键事件、伏笔和未解问题，返回：

```json
{
  "characters": [],
  "keyEvent": "",
  "characterStates": [],
  "foreshadowing": [],
  "openThreads": []
}
```

## 安全边界

- `KIMI_API_KEY` 只存在 Netlify 环境变量中，不写入前端、不进入 Git。
- API 默认只允许白名单 Origin 访问；这个措施不能代替登录鉴权，但可以避免随机网页直接调用。
- 后端按 IP 做内存级限流；`API_RATE_LIMIT` 只是 MVP 保护。
- 请求体默认上限 1.5 MB；单次请求的上下文由前端裁剪，不把整本正文全部发出去。
- 流式正文只转发模型 `content` 增量，不转发 `reasoning_content`。
- 模型侧返回 401/402/429 时，后端映射为明确的错误信息；不会返回密钥。

## 尚未完成的 UI 部分

后端已经准备好“补全、场景规划、审校重写、记忆更新”的接口，但当前前端仍以框定、AI 检查、章节生成与续写、改写预览、章节摘要为主。“六步工作流”的补全草稿、场景卡、审校和记忆界面还未全部接上。
