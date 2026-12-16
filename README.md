# 叙芽 · AI 小说共创平台

> 从一句话，长出一部小说。

交互式 AI 小说共创 Web 应用。当前阶段是**前端预览版**：已经跑通“灵感探索 → 故事设定 → 章节生成 → 版本改写 → 本地保存”的完整交互闭环，但 AI 回应、设定初稿、正文生成与摘要目前由浏览器内置的演示服务提供，**尚未调用真实模型**。

- **在线预览（GitHub Pages）**：https://silasdeng.github.io/ai-novel-studio/
- **GitHub 仓库**：https://github.com/SilasDeng/ai-novel-studio
- **当前阶段**：前端预览，等待查验后接入真实后端

![叙芽首页](docs/preview-home.png)

![叙芽创作工作台](docs/preview-workspace.png)

> 页面中的“前端预览”“演示模式”和“本地演示，不调用真实模型”都是有意保留的状态说明，避免把本地演示内容误认为真实模型结果。

## 这一版已经可以体验什么

- **首页与作品库**：产品介绍、一句话起笔、最近作品、示例作品入口、按状态筛选与删除。
- **灵感探索**：输入一个不完整的念头，AI 先复述理解，再**每轮只追问一个核心问题**；支持多轮对话和快捷回复。
- **控制权优先**：AI 生成的故事方向始终是“未确认提案”。可以采纳为草稿，也可以直接“换一个方向”；被拒绝的方向会记录在“已排除的方向”，**不会写入正式故事资料**。
- **先给初稿**：可以跳过追问，让 AI 直接根据当前对话整理一份完整初稿。
- **故事设定逐项编辑**：作品名、类型、文风、一句话故事、简介、主题、核心冲突、世界规则、人物、人物关系、章节大纲、用户要求、待确认问题都可编辑；只有点击“确认设定”之后才会成为后续创作使用的正式资料。
- **三栏创作工作台**：左侧故事资料与章节导航，中间正文编辑，右侧 AI 创作助手；桌面端三栏，平板与手机端以抽屉方式切换面板。
- **流式生成与续写**：正文生成时逐段流式显示，生成过程中可以停止，已生成的内容不会丢失。
- **AI 改写预览**：先展示当前版本与改写预览，再决定是否应用；应用前会把原文保存到版本历史。
- **版本历史**：支持查看改写前版本、恢复历史版本；恢复动作也会先保存当前正文。
- **章节记忆**：生成完成后自动整理本章摘要，并把关键事件写入故事状态；下一章生成会读取前文摘要和更新后的故事资料。
- **本地持久化**：作品、设定、对话、章节、版本历史会自动保存到当前浏览器的 LocalStorage；刷新后仍然存在。
- **响应式布局**：桌面、平板、手机三种尺寸均已做布局处理，并有移动端浏览器冒烟测试覆盖。
- **示例作品**：内置《潮汐失语者》示例，可直接进入工作台查看完整设定与章节记忆，无需先走完创建流程。

## 技术栈

| 层 | 选择 | 说明 |
| --- | --- | --- |
| 前端框架 | React 18 + Vite 6 | 构建快、结构清晰，适合个人维护 |
| 路由 | React Router 6（HashRouter） | GitHub Pages 静态托管下刷新和深链接不会 404 |
| UI | 原生 CSS 设计系统 + lucide-react | 不引入大型组件库，保持视觉统一和包体积可控 |
| 数据 | LocalStorage | 数据暂存当前浏览器；结构已按云端迁移设计 |
| AI（当前） | `src/lib/aiDemo.js` | 浏览器本地演示适配层，不联网、不需要密钥 |
| AI（下一阶段） | 独立后端代理 | 密钥只放在后端 Secret 中，前端只持有 API 地址 |
| 部署 | GitHub Actions + GitHub Pages | 推送 `main` 自动构建并发布 |

## 项目结构

```text
ai-novel-studio/
├── .github/workflows/deploy-pages.yml   # GitHub Pages 自动部署
├── docs/                                # README 预览图
├── public/favicon.svg
├── scripts/
│   ├── smoke-test.mjs                   # 端到端冒烟测试（Playwright + 本机 Chrome）
│   └── capture-docs.mjs                 # 重新生成 README 预览图
├── src/
│   ├── main.jsx                         # 应用入口
│   ├── App.jsx                          # 路由
│   ├── pages/
│   │   ├── HomePage.jsx                 # 首页
│   │   ├── WorksPage.jsx                # 作品列表
│   │   ├── ExplorePage.jsx              # 灵感探索
│   │   ├── SetupPage.jsx                # 故事设定确认
│   │   └── WorkspacePage.jsx            # 三栏创作工作台
│   ├── components/                      # 导航、弹窗、表单、侧栏、消息气泡等
│   ├── contexts/
│   │   ├── ProjectContext.jsx           # 作品状态与本地持久化
│   │   └── ToastContext.jsx             # 全局提示
│   ├── data/
│   │   ├── ideaPrompts.js               # 灵感示例
│   │   └── sampleProject.js             # 示例作品
│   ├── lib/
│   │   ├── aiDemo.js                    # 演示 AI 适配层（下一阶段替换为真实 API 客户端）
│   │   └── project.js                   # ID、数据结构、工具函数
│   └── styles/                          # tokens / base / components / pages 四层样式
├── .env.example                         # 仅占位符，不含密钥
├── index.html
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml                  # 允许 esbuild 安装脚本
└── vite.config.js
```

## 本地启动

环境要求：Node.js 20+（CI 使用 Node 22）、pnpm 11。

```bash
pnpm install
pnpm dev
```

打开终端输出的地址，默认是 `http://127.0.0.1:5173/`。

生产构建与本地预览：

```bash
pnpm build
pnpm preview
```

`pnpm-workspace.yaml` 已允许 esbuild 的安装脚本，因此新环境不需要额外执行 `pnpm approve-builds`。

## 端到端验证

`scripts/smoke-test.mjs` 使用 Playwright 驱动本机 Chrome，覆盖真实浏览器中的关键路径。先启动预览服务：

```bash
# 终端 A
pnpm preview
```

然后在另一个终端运行：

```bash
# 终端 B
pnpm test:smoke
```

如果 Chrome 不在默认路径，可通过环境变量指定：

```powershell
$env:CHROME_PATH = 'C:\path\to\chrome.exe'
pnpm test:smoke
```

本次前端阶段的验证结果（2026-12-16，Chromium / 生产构建）：

- 新用户输入完整畅想后，AI 给出探索式追问与未确认提案。
- 拒绝 AI 提案后，记录“已排除 1 个方向”，系统仍有可查看的新提案。
- 采纳提案、确认故事设定后可进入工作台并生成第一章。
- 生成过程中显示流式状态；生成完成后写出正文、自动整理摘要并保存章节状态。
- 修改人物姓名后，故事资料立即更新；第二章生成会读取更新后的姓名。
- 第二章会参考第一章摘要，并在助手消息中说明引用了前 1 章摘要。
- 刷新浏览器后，作品、正文、章节与人物设定仍然保留。
- 改写先生成预览、应用后可在版本历史中找到“改写前”版本。
- 手机尺寸下首页与探索页无横向溢出；工作台的“故事资料”和“AI 助手”抽屉可正常打开和关闭。
- “先让 AI 给出一个初稿”可从探索页直接进入故事设定初稿页。
- 浏览器控制台无错误。

> 该测试依赖本机安装的 Chrome；GitHub Actions 工作流目前只做构建与部署，不在 CI 中运行浏览器测试。

## GitHub Pages 部署

仓库已配置 `.github/workflows/deploy-pages.yml`：

- 推送到 `main` 分支，或在 Actions 中手动触发，都会构建 `dist/` 并发布到 GitHub Pages。
- `vite.config.js` 使用 `base: './'`，资源路径兼容仓库子路径。
- 路由使用 HashRouter，地址形如 `/#/works`、`/#/story/<id>/write`，静态托管刷新不会丢失当前页。

部署环境变量不需要填写模型密钥；当前预览版不读取任何密钥。`.env.example` 中的 `VITE_API_BASE_URL` 预留给下一阶段的后端地址。**模型 API Key 不得出现在前端环境变量、源码、构建产物或 Git 历史中。**

## 数据与持久化

保存键：`xuya.projects.v1`。每个 `Project` 的核心结构如下：

```js
{
  id,
  title,
  createdAt,
  updatedAt,
  seed: {
    idea,                 // 最初的灵感
    rejectedDirections    // 用户明确拒绝过的 AI 方向
  },
  exploreMessages,        // 探索对话
  proposedBible,          // AI 初稿（尚未确认）
  proposalAccepted,
  bible: {
    status,               // empty | draft | confirmed
    title, genre, style, logline, synopsis, theme, coreConflict,
    worldRules: [],
    characters: [],
    relationships: [],
    outline: { main, progress, chapters: [] },
    requirements: [],
    openQuestions: []
  },
  chapters: [
    {
      id, number, title, content, summary, status,
      createdAt, updatedAt,
      versions: [{ id, content, label, createdAt }]
    }
  ],
  currentChapterId,
  assistantMessages,      // 工作台 AI 对话
  storyState: {
    timeline, characterStates, keyEvents, foreshadowing, openThreads
  }
}
```

当前所有读写都在浏览器内完成，没有账号、云同步或跨设备同步。未来迁移到云数据库时，这套结构可以直接映射为项目表、设定 JSON、章节表、版本表和对话表。

## 当前 AI 演示层的边界

`src/lib/aiDemo.js` 是专门隔离出来的演示适配层，当前负责：

- 根据灵感关键词判断题材气质，生成探索追问、初步提案和完整初稿；
- 以本地流式片段模拟正文生成；
- 根据当前作品资料与章节摘要生成续写草稿；
- 用浏览器本地规则生成摘要、改写预览与故事状态关键事件。

它**不是**真实模型，也不包含任何模型供应商密钥。页面已用“演示模式”“本地演示，不调用真实模型”等状态说明这一点。演示层的存在让前端可以独立查验交互、状态管理、错误恢复与响应式布局；下一阶段接入后端时，只需要用真实 API 客户端替换这一适配层，页面和数据模型不需要重写。

当前演示层没有实现的行为也已列在下方“已知限制”中，不会被包装成已完成能力。

## 下一阶段：接入真实后端

根据 PRD 的建议，下一阶段适合采用轻量 Serverless 后端（例如 Cloudflare Workers）作为模型代理与业务层，由后端保存密钥、组织提示词、限制请求并流式返回结果。

计划中的调用链：

```text
浏览器 React 前端
  → VITE_API_BASE_URL 指向的后端代理
    → 统一模型适配层（DeepSeek 优先，后续可接 Kimi）
      → 模型 API
```

后端只通过 Secret / 环境变量读取密钥，例如 `DEEPSEEK_API_KEY`；前端不会收到任何供应商密钥。计划中的接口（最终以实际实现为准）：

| 接口 | 作用 | 返回方式 |
| --- | --- | --- |
| `POST /api/explore` | 多轮灵感探索与追问 | JSON |
| `POST /api/story/draft` | 生成故事设定初稿 | JSON |
| `POST /api/chapter/stream` | 生成/续写章节 | SSE 流 |
| `POST /api/chapter/rewrite` | 生成改写预览 | SSE 或 JSON |
| `POST /api/chapter/summary` | 生成章节摘要与故事状态更新 | JSON |

下一阶段还需要补齐：

- 服务端输入长度限制、超时、错误映射与重试；
- 服务器端 CORS 白名单；
- 与既有设定冲突时的“先询问、不静默覆盖”流程；
- 真实模型下的章节摘要、人物状态更新、伏笔更新；
- 前端 API 客户端与演示模式开关；
- 后端部署说明、密钥配置与线上端到端验证。

进入下一阶段前，需要用户确认后端部署平台，并在对应平台提供模型 API Key（只配置为服务端 Secret，不发送到前端或聊天中）。

## 已知限制

- **AI 是本地演示**：不调用真实模型，正文与设定质量不代表真实模型效果；没有真实调用，因此也没有真实 API 失败重试流程可验证。
- **数据只在当前浏览器**：清除浏览器数据、使用无痕窗口或更换设备后不会自动同步；没有账号与云备份。
- **冲突检测尚未实现**：当前前端没有真实的“新指令与既有设定冲突时先询问”的模型判断，这属于下一阶段后端工作；当前已实现的是提案必须确认、拒绝的方向不写入正式资料、正文不被静默覆盖。
- **摘要更新是半自动**：AI 生成或改写完成后会更新摘要；手动编辑正文后需要点击“重新整理”或让助手整理摘要，不会在每次输入时自动重算。
- **演示改写质量有限**：本地规则的改写/压缩只是为了验证预览与版本保护流程，不代表真实写作能力。
- **无账号、社区、分享、付费、复杂分支**：按 PRD 纳入后续或暂不做范围。
- **未包含云同步、向量检索、多 Agent 编排**：按 PRD 保持单体工作流优先。

## 安全说明

- 仓库与前端构建产物中不包含任何模型 API Key、Token 或私密配置。
- `.env*` 已在 `.gitignore` 中排除，只提交 `.env.example` 占位符。
- 当前数据只保存在浏览器 LocalStorage，不会发送到服务器。
- 下一阶段后端必须把供应商密钥保存在 Secret / 环境变量中，并在服务端处理模型请求。
- 任何部署后泄露过的密钥都应立即撤销并重新签发，不能只从 Git 历史中删除。

## 文档与任务依据

- 产品定位与 MVP 边界来自《AI 小说共创平台 PRD 与 Agent 开发任务书》。
- 本仓库当前交付的是**阶段 1 前端预览**：首页、创建页、设定页、创作工作台、故事资料、示例作品、本地持久化与 GitHub Pages 部署；真实模型接入（原任务阶段 2–4）将在后续阶段继续推进。

## 许可

本项目为个人开发者的 MVP 项目，暂未指定开源许可证。
