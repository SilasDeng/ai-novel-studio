# 叙芽 · 六格三线 AI 小说共创平台

> 先搭骨架，再写故事。

交互式 AI 小说共创 Web 应用。创作者用“作品名片 + 六要素 + 三条贯穿线”把想法拆成可回答的问题，再由 AI 负责追问、检查和整理，最后进入章节正文创作。

这一版不是“AI 生成几个方案，创作者挑一个”。六格与三线的核心内容由创作者填写和确认；AI 只提供框架、追问、检查与整理。仓库同时包含 **Netlify Functions 后端**，已经接入 **Kimi K3.1 Pro**，用于区块检查、字段草稿、场景规划、流式正文生成、改写、摘要、审校和记忆提取。

- **在线前端（GitHub Pages，当前仍为演示模式）**：https://silasdeng.github.io/ai-novel-studio/
- **GitHub 仓库**：https://github.com/SilasDeng/ai-novel-studio
- **后端说明与接口**：[docs/BACKEND.md](docs/BACKEND.md)
- **当前阶段**：后端代码与前端 API 接入已完成，等待重新部署到 Netlify 并配置 `KIMI_API_KEY`

![叙芽首页](docs/preview-home.png)

![叙芽六格工作纸](docs/preview-worksheet.png)

![叙芽创作工作台](docs/preview-workspace.png)

> 页面里的“前端预览 / 演示 / 本地演示”和“Kimi 实时”是有意的状态说明：没有后端地址时不会把本地演示结果伪装成真实模型输出；Netlify 后端联通后会自动显示“Kimi 实时”。

## 创作框架

### 作品名片

| 字段 | 说明 |
| --- | --- |
| 作品名称、题材 / 类型、整体气质 / 文风 | 作品的边界与气质 |
| 预计篇幅、目标读者、结局倾向 | 写给谁、写多长、最后想把读者带到哪里 |

### 六要素

| 要素 | 核心问题 | 细化槽位 |
| --- | --- | --- |
| **时间** | 故事发生在什么时间，时间又在怎样逼近人物？ | 时代与时段、季节、故事跨度、关键时间节点、截止时刻与时间压力、讲述顺序 |
| **地点** | 人物生活在什么空间里，这个空间怎样限制或推动他们？ | 世界/大环境、主要场景、边界、感官质感、关键物件、世界规则 |
| **人物** | 谁最想要什么，为此愿意付出什么，又会变成谁？ | 欲望、真正需要、创伤、缺陷、底线、秘密、弧光、说话方式；人物关系 |
| **起因** | 什么打破了原来的生活，为什么主角不能转身离开？ | 原有日常、远因、触发事件、无法离开的理由、不行动的代价、初始目标 |
| **经过** | 主角做了什么，遇到了什么，局面如何一次次改变？ | 主线、核心问题、推进节拍（发生了什么/转折/代价/钩子）、中点、最低谷、副线 |
| **结果** | 最后的选择是什么，哪些东西从此再也回不去？ | 最终选择、直接后果、外部变化、人物变化、关系变化、主题回答、余味、最后一个画面 |

### 三条贯穿线

- **主题线**：故事真正追问的问题、冲突的价值观，以及结局对它的回答。
- **叙事线**：叙事视角、时态、叙述者、可信度、结构、信息揭示顺序、节奏。
- **语言线**：用词、句子节奏、对话比例、描写方式、内心戏、意象、绝不要出现的表达。

### 创作者填写，AI 只做四件事

1. **框定问题**：每一格不是一个空输入框，而是核心问题加若干引导问题。
2. **复述与检查**：指出这一格缺了什么，或哪些核心内容已经写齐。
3. **继续追问**：在已写齐后，再问一个更深层的问题，而不是给出“方案 A/B/C”。
4. **整理**：按创作者填写的内容生成“故事纲要”，不擅自添加新的设定或替写故事简介。

确认故事骨架之前，19 个核心问题必须填写完整。六格可以跳着写，不要求按顺序完成。

## 当前可以体验什么

- **首页**：六格三线框架介绍、最近作品、六要素说明、示例作品入口。
- **新建入口**：`开始创作 → 打开空白工作纸`。
- **六格工作纸**：
  - 左侧十个区块导航与核心进度；
  - 中间当前区块的问题、槽位和创作者填写区；
  - 右侧 AI 检查、追问和“整理成故事纲要”；
  - 顶部作品标题、进度和自动保存状态。
- **必答校验**：未填完时列出缺少的核心问题，点击可跳到对应区块。
- **故事纲要**：按区块整理创作者已经写下的内容，确认后进入正文工作台。
- **确认后的持续编辑**：从工作台侧栏进入“人物 / 时间”等区块，修改立即用于后续章节，已经写好的正文不会被自动改写。
- **正文工作台**：
  - 三栏布局：故事资料与章节、正文编辑、AI 创作助手；
  - 章节生成/续写、停止生成、改写预览；
  - 章节摘要、故事状态、版本历史；
  - 再次进入六格工作纸修改人物、地点、起因、经过等设定。
- **本地持久化**：作品、六格骨架、三条贯穿线、章节、版本历史自动保存到浏览器 LocalStorage，刷新后仍然存在。
- **响应式**：桌面三栏；平板合并 AI 栏；手机上六格导航自动换成多行标签，页面可单列阅读。
- **示例作品**：《潮汐失语者》已经迁移为新的六格数据，可直接体验完整故事骨架与章节。
- **旧数据迁移**：旧版本保存在 LocalStorage 的 `proposedBible` / 旧 `bible` 会在加载时迁移到新的单份 `bible` 结构。

## 技术栈

| 层 | 选择 | 说明 |
| --- | --- | --- |
| 前端框架 | React 18 + Vite 6 | 构建快、结构清晰，适合个人维护 |
| 路由 | React Router 6（HashRouter） | GitHub Pages 静态托管下刷新和深链接不会 404 |
| UI | 原生 CSS 设计系统 + lucide-react | 不引入大型组件库，保持视觉统一 |
| 数据 | LocalStorage | 当前浏览器本地保存；结构可映射到云数据库 |
| AI 框架检查 | `src/lib/framework.js` | 框定区块、必答项、检查问题与整理纲要 |
| AI 演示 | `src/lib/aiDemo.js` | 没有后端时的浏览器本地演示；不联网、不需要密钥 |
| 后端 | Netlify Functions（Node 22） | 保护 `KIMI_API_KEY`，提供 CORS、输入限制、限流与 SSE |
| 模型 | Kimi K3.1 Pro | 国内直连，1M 上下文；流式生成与 JSON Schema |
| 部署 | GitHub Actions + GitHub Pages；Netlify | 前端 Pages；API 与 Netlify 托管的页面共用同源 `/api` |

## 项目结构

```text
ai-novel-studio/
├── .github/workflows/deploy-pages.yml   # GitHub Pages 自动部署
├── docs/                                # README 预览图与后端说明
│   ├── BACKEND.md                       # Netlify Functions / Kimi 接口说明
│   └── preview-*.png                    # README 预览图
├── public/favicon.svg
├── netlify/
│   ├── functions/api.mjs                # /api/* 路由入口
│   └── lib/                             # Kimi 适配、提示词与 HTTP 工具
├── scripts/
│   ├── smoke-test.mjs                   # 端到端冒烟测试（Playwright + 本机 Chrome）
│   ├── dev-api.mjs                      # 本地 API 适配器
│   └── capture-docs.mjs                 # 重新生成 README 预览图
├── src/
│   ├── main.jsx
│   ├── App.jsx                          # 路由
│   ├── pages/
│   │   ├── HomePage.jsx                 # 首页
│   │   ├── CreateStartPage.jsx          # 新建入口与六格说明
│   │   ├── WorksPage.jsx                # 作品列表
│   │   ├── SetupPage.jsx                # 六格三线工作纸
│   │   └── WorkspacePage.jsx            # 三栏创作工作台
│   ├── components/
│   │   ├── FrameworkFields.jsx          # 10 个区块的表单
│   │   ├── BibleSections.jsx            # 文本框、列表、人物、关系表单
│   │   ├── BlueprintSummaryModal.jsx    # 故事纲要
│   │   └── ...                          # 导航、弹窗、消息、版本等
│   ├── contexts/
│   │   ├── ProjectContext.jsx           # 作品状态与本地持久化
│   │   └── ToastContext.jsx
│   ├── data/
│   │   └── sampleProject.js             # 示例作品《潮汐失语者》
│   ├── lib/
│   │   ├── framework.js                 # 六格三线定义、必答项、检查与整理
│   │   ├── aiDemo.js                    # 本地演示生成层
│   │   ├── aiClient.js                  # 真实 API 客户端与 SSE 解析
│   │   ├── aiService.js                 # 真实 API / 演示模式的统一入口
│   │   └── project.js                   # 数据结构与工具函数
│   └── styles/                          # tokens / base / components / pages / worksheet
├── .env.example
├── index.html
├── netlify.toml                         # Netlify 构建与 /api 重写
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── vite.config.js
└── README.md
```

## 本地启动

环境要求：Node.js 20+（CI 使用 Node 22）、pnpm 11。

```bash
pnpm install
pnpm dev
```

默认打开 `http://127.0.0.1:5173/`。

生产构建与本地预览：

```bash
pnpm build
pnpm preview
```

`pnpm-workspace.yaml` 已允许 esbuild 的安装脚本。若需要从本机重新生成 README 预览图：

```bash
# 终端 A 运行 pnpm preview 后
pnpm docs:capture
```

## 端到端验证

没有安装依赖时先执行 `pnpm install`。启动预览服务后，在另一个终端运行：

```bash
# 终端 A
pnpm preview

# 终端 B
pnpm test:smoke
```

如果 Chrome 不在默认路径，可通过环境变量指定：

```powershell
$env:CHROME_PATH = 'C:\path\to\chrome.exe'
pnpm test:smoke
```

本次前端预览的验证结果（2026-12-16，Chromium / 本地生产构建）：

- 首页、新建入口和空白六格工作纸可以正常打开，十个区块导航完整。
- 初始必答项为 `0 / 19`；点击确认会先列出所缺内容，不能直接进入创作。
- 填写作品名片后，“检查这一格”能识别已写齐，并继续追问下一层问题。
- 六格中的时间、地点、人物、起因、经过、结果、主题、叙事、语言依次填写后，进度显示 `19 / 19`。
- “故事纲要”按六格与三条线整理创作者填写的内容，确认后进入工作台。
- 确认后第一章生成成功，章节摘要与章节状态自动写入。
- 从工作台侧栏回到“人物”修改姓名，确认模式会提示“已经确认的故事骨架”；修改后第二章使用更新后的人物设定，并引用前 1 章的摘要。
- 刷新后正文、章节、人物设定仍然存在。
- AI 改写预览、应用、版本历史和恢复流程仍然可用。
- 示例作品《潮汐失语者》可打开，并能在工作台与六格工作纸的“时间”区块之间跳转，字段内容正确迁移。
- 移动端首页、新建页、六格工作纸无横向溢出，十个区块可以切换。
- 浏览器控制台无错误。

> 该测试依赖本机安装的 Chrome；GitHub Actions 工作流目前只做构建与部署，不在 CI 中运行浏览器测试。

### 本地联调真实后端

后端函数需要进程环境变量 `KIMI_API_KEY`（必需）和可选的 `ALLOWED_ORIGINS`。启动本地 API：

```powershell
$env:KIMI_API_KEY = (Get-Content 'C:\Users\Asus\.xuya\kimi_api_key.txt' -Raw).Trim()
pnpm dev:api
```

本地 API 默认监听 `http://127.0.0.1:8787`，健康检查：

```text
http://127.0.0.1:8787/api/health
```

另开一个终端，让 Vite 前端指向本地后端：

```powershell
$env:VITE_API_BASE_URL = 'http://127.0.0.1:8787'
pnpm dev
```

此时页面状态会从“前端预览 / 演示”变成“Kimi 实时”。不设置 `VITE_API_BASE_URL` 时，前端继续调用本地演示层。注意不要把密钥写入 `.env`、源码或提交历史。

### 后端验证结果（2026-12-17）

- `GET /api/health` 返回 200，`provider=kimi`、`model=kimi-k3.1-pro`、`configured=true`。
- CORS 白名单生效：GitHub Pages 来源放行，未授权来源返回 403。
- `POST /api/worksheet/check` 返回真实检查反馈和追问。
- `POST /api/worksheet/complete` 只为给出的 path 返回草稿。
- `POST /api/chapter/generate` 以 SSE 流式返回正文增量，不包含思维链。
- `POST /api/chapter/rewrite`、`/api/chapter/summary`、`/api/scenes/plan` 均返回 200。
- 浏览器端已验证真实模式：打开示例 → 检查这一格 → 生成正文 → 自动摘要，接口依次返回 200；页面显示“Kimi 实时”。
- Kimi 账户在短时间连续请求时返回过 429；后端已映射为“请求太频繁”的明确提示。若正文已生成而自动摘要遭遇限流，页面会保留正文并用本地摘要兜底，不会把已写下的内容当成失败丢掉。

## GitHub Pages 部署

仓库已配置 `.github/workflows/deploy-pages.yml`：

- 推送到 `main` 分支，或在 Actions 中手动触发，都会构建 `dist/` 并发布到 GitHub Pages。
- `vite.config.js` 使用 `base: './'`，资源路径兼容仓库子路径。
- 路由使用 HashRouter，地址形如 `/#/works`、`/#/story/<id>/setup`、`/#/story/<id>/write`，静态托管刷新不会丢失当前页。

前端不会包含任何模型密钥。GitHub Pages 当前没有设置 `VITE_API_BASE_URL`，因此保持本地演示模式；确认 Netlify 后端的 `/api/health` 可公开访问后，在 Pages 构建环境里设置 `VITE_API_BASE_URL=https://你的站点.netlify.app` 并重新部署即可切换到真实模型。**模型 API Key 不得出现在前端环境变量、源码、构建产物或 Git 历史中。**

## 数据结构

保存键：`xuya.projects.v1`。每个 `Project` 的核心结构：

```js
{
  id,
  title,
  createdAt,
  updatedAt,
  isSample,
  bible: {
    status, // draft | confirmed
    title, genre, style, logline, synopsis, theme, coreConflict,
    card: { length, targetReader, endingType },
    time: { era, season, span, keyDates, deadline, order },
    place: { world, mainScenes, boundaries, sensory, objects },
    worldRules: [],
    characters: [{ id, name, role, identity, personality, desire, need, wound, flaw, bottomLine, secret, arc, voice }],
    relationships: [{ id, from, to, relation, note }],
    cause: { normal, farCause, trigger, hesitation, stakes, initialGoal },
    process: { coreQuestion, midpoint, lowPoint, sublines },
    outline: { main, progress, chapters: [{ id, title, summary, turn, cost, hook }] },
    result: { finalChoice, directEffect, outerChange, innerChange, relationChange, themeAnswer, aftertaste, finalImage },
    narrative: { pov, tense, narrator, reliability, structure, revealOrder, pacing },
    language: { diction, rhythm, dialogue, description, interiority, imagery, forbidden },
  },
  chapters: [
    {
      id, number, title, content, summary, status,
      createdAt, updatedAt,
      versions: [{ id, content, label, createdAt }]
    }
  ],
  currentChapterId,
  assistantMessages,
  storyState: {
    timeline, characterStates, keyEvents, foreshadowing, openThreads
  }
}
```

当前所有读写都在浏览器内完成，没有账号、云同步或跨设备同步。未来迁移到云数据库时，这套结构可以直接映射为项目表、六格 JSON、章节表、版本表和对话表。

## AI 模式与后端边界

- `src/lib/framework.js` 负责“框架”逻辑：区块定义、必答项、进度、问题与故事纲要整理。
- `src/lib/aiDemo.js` 是浏览器本地的演示生成层，不联网、不需要密钥。
- `src/lib/aiClient.js` 是真实后端的客户端，负责请求、错误处理和 SSE 解析。
- `src/lib/aiService.js` 在真实 API 和本地演示之间切换：配置了 `VITE_API_BASE_URL`，或页面由 Netlify 托管时使用真实 API；否则保留本地演示。

当前真实模式已接通的链路：

- 六格工作纸的“检查这一格”；
- 章节生成/续写（SSE）；
- 改写预览；
- 章节摘要。

Netlify Functions 后端还已经提供 `worksheet/complete`、`scenes/plan`、`review`、`memory/extract` 接口，接口与请求示例见 [docs/BACKEND.md](docs/BACKEND.md)。

六步工作流当前状态：

1. **框定**：六格三线工作纸已在线上。
2. **补全**：后端接口已完成；前端“待确认草稿”界面尚未接入。
3. **场景规划**：后端接口已完成；前端场景卡页面尚未接入，章节生成接口已经预留了 `scene` 上下文。
4. **正文生成**：后端按章节/可选场景流式生成；当前前端仍是按章生成，场景级生成界面待接入。
5. **审校重写**：改写预览已接通；后端审校报告接口已完成，前端审校面板待接入。
6. **记忆更新**：当前使用本地摘要和故事状态合并；后端记忆提取接口已完成，前端记忆面板待接入。

真实模型的判断需要作者复核。Kimi 返回的 429 限流、余额不足等错误会以明确提示返回，不会静默改写成“成功”。若正文已生成但自动摘要失败，页面会保留正文并用本地摘要兜底。

## 已知限制

- **GitHub Pages 当前仍是本地演示**：没有设置 `VITE_API_BASE_URL` 时不会调用真实模型；Netlify 托管的页面会自动使用同源 API。
- **六步工作流的前端界面尚未全部接入**：补全草稿、场景卡、审校面板、记忆面板已有后端接口，但前端还没有最后接通。
- **使用真实模型需要 Kimi 余额与限额**：余额不足或短时间内请求过多时，Kimi 会返回错误；后端会明确提示，不会伪造输出。
- **数据只在当前浏览器**：清除浏览器数据、使用无痕窗口或更换设备后不会自动同步；没有账号与云备份。
- **后端当前没有登录、数据库和持久化**：Netlify Functions 只做模型代理与处理；作品数据仍存在浏览器 LocalStorage。
- **尚无账号、社区、分享、付费、复杂分支**：按 PRD 不在当前范围。
- **六格以外的旧字段**：`logline` / `synopsis` / `requirements` 等字段仍保留用于旧数据和示例，不会在新作品的必须填写项中出现。
- **删除作品与清空浏览器数据的风险**：删除将一并移除骨架、章节与版本历史，且不可撤销。

## 安全说明

- 仓库与前端构建产物中不包含任何模型 API Key、Token 或私密配置。
- `.env*` 已在 `.gitignore` 中排除，只提交 `.env.example` 占位符。
- 后端只在 Netlify 环境变量中读取 `KIMI_API_KEY`，浏览器不接触供应商密钥。
- API 有来源白名单、请求体上限和按 IP 的内存限流；正式上线前仍建议增加登录与更可靠的限流/计费保护。
- 如果密钥曾在聊天、截图或日志中暴露，应立即在 Kimi 控制台吊销并重新签发；不要只从 Git 历史中删除。

## 文档与任务依据

- 产品定位与 MVP 边界来自《AI 小说共创平台 PRD 与 Agent 开发任务书》。
- 当前仓库包含六格三线前端、GitHub Pages 部署、Netlify Functions 后端、Kimi 适配以及真实 API/演示双模式。
- 后续重点是把六步工作流的补全、场景、审校和记忆界面接到已经完成的后端接口上。

## 许可

本项目为个人开发者的 MVP 项目，暂未指定开源许可证。
