# 叙芽 · 六格三线 AI 小说共创平台

> 先搭骨架，再写故事。

交互式 AI 小说共创 Web 应用。当前是**前端预览版**：创作者用“作品名片 + 六要素 + 三条贯穿线”把想法拆成可回答的问题，再由 AI 负责追问、检查和整理，最后进入章节正文创作。

这一版不是“AI 生成几个方案，创作者挑一个”。**每个空都由创作者写，AI 只提供框架、追问、检查与整理。** AI 检查与正文生成目前由浏览器本地演示服务提供，尚未调用真实模型。

- **在线预览（GitHub Pages）**：https://silasdeng.github.io/ai-novel-studio/
- **GitHub 仓库**：https://github.com/SilasDeng/ai-novel-studio
- **当前阶段**：前端预览，等待查验后接入真实后端

![叙芽首页](docs/preview-home.png)

![叙芽六格工作纸](docs/preview-worksheet.png)

![叙芽创作工作台](docs/preview-workspace.png)

> 页面里的“前端预览”“演示”“本地演示，不调用真实模型”都是有意的状态说明，避免把本地演示结果误认为真实模型输出。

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
| AI 框架检查 | `src/lib/framework.js` | 框定区块、必答项、准备检查问题与整理纲要 |
| AI 演示 | `src/lib/aiDemo.js` | 浏览器本地模拟章节生成与摘要，不联网、不需要密钥 |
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
│   │   └── project.js                   # 数据结构与工具函数
│   └── styles/                          # tokens / base / components / pages / worksheet
├── .env.example
├── index.html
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

## GitHub Pages 部署

仓库已配置 `.github/workflows/deploy-pages.yml`：

- 推送到 `main` 分支，或在 Actions 中手动触发，都会构建 `dist/` 并发布到 GitHub Pages。
- `vite.config.js` 使用 `base: './'`，资源路径兼容仓库子路径。
- 路由使用 HashRouter，地址形如 `/#/works`、`/#/story/<id>/setup`、`/#/story/<id>/write`，静态托管刷新不会丢失当前页。

当前预览版不读取任何模型密钥。`.env.example` 中的 `VITE_API_BASE_URL` 预留给下一阶段的后端地址。**模型 API Key 不得出现在前端环境变量、源码、构建产物或 Git 历史中。**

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

## 当前 AI 演示层的边界

- `src/lib/framework.js` 负责所有“框架”逻辑：区块定义、必答项、进度、检查反馈、追问建议和故事纲要整理。这里没有生成新的设定内容。
- `src/lib/aiDemo.js` 负责本地的正文生成、摘要与局部改写演示。
- 页面明确标注了“演示”“前端预览”“本地演示，不调用真实模型”。

本地检查主要按必答项和占位问题给出反馈，它能发现“没写”与“没有写齐”，但还不会像真实模型一样深入理解因果矛盾、时间线冲突或人物动机。下一阶段接入后端后，可以把“检查”明确改成 AI 辅助诊断，但诊断结果仍然只能追问与提示，不能替创作者填写。

## 下一阶段：接入真实后端

建议继续使用轻量 Serverless 后端（例如 Cloudflare Workers）作为模型代理与业务层。后端只通过 Secret / 环境变量读取密钥，例如 `DEEPSEEK_API_KEY`；前端不持有任何供应商密钥。

计划中的调用链：

```text
浏览器 React 前端
  → VITE_API_BASE_URL 指向的后端代理
    → 统一模型适配层（DeepSeek 优先，后续可接 Kimi）
      → 模型 API
```

计划中的接口（最终以实际实现为准）：

| 接口 | 作用 | 返回方式 |
| --- | --- | --- |
| `POST /api/worksheet/check` | 对创作者写下的区块做 AI 诊断、追问与一致性检查 | JSON |
| `POST /api/chapter/stream` | 根据六格骨架生成/续写章节 | SSE 流 |
| `POST /api/chapter/rewrite` | 生成改写预览 | SSE 或 JSON |
| `POST /api/chapter/summary` | 生成章节摘要与故事状态更新 | JSON |

下一阶段还需要补齐：

- 服务端输入长度限制、超时、错误映射与重试；
- CORS 白名单；
- 章节生成对六格三线的结构化上下文选择；
- 真实模型下的章节摘要、人物状态、伏笔与时间线更新；
- 把前端本地检查切换为后端模型诊断，同时保持“只追问、不代写”的产品边界；
- 后端部署说明、密钥配置与线上端到端验证。

## 已知限制

- **AI 是本地演示**：不调用真实模型，正文与检查建议的质量不代表真实模型效果。
- **检查是本地规则**：当前只做必答项、文章完整度和简单追问，不具备真实语义理解，也不做真正的因果/矛盾分析。
- **数据只在当前浏览器**：清除浏览器数据、使用无痕窗口或更换设备后不会自动同步；没有账号与云备份。
- **尚无账号、社区、分享、付费、复杂分支**：按 PRD 不在当前范围。
- **正文生成是演示草稿**：正文流式显示、章节记忆、改写和版本保护流程是完整的，但生成内容由本地规则拼装，不代表真实写作能力。
- **六格以外的旧字段**：`logline` / `synopsis` / `requirements` 等字段仍保留用于旧数据和示例，不会在新作品的必须填写项中出现。
- **删除作品与清空浏览器数据的风险**：删除将一并移除骨架、章节与版本历史，且不可撤销。

## 安全说明

- 仓库与前端构建产物中不包含任何模型 API Key、Token 或私密配置。
- `.env*` 已在 `.gitignore` 中排除，只提交 `.env.example` 占位符。
- 当前数据只保存在浏览器 LocalStorage，不会发送到服务器。
- 下一阶段后端必须把供应商密钥保存在 Secret / 环境变量中，并在服务端处理模型请求。
- 部署后泄露的密钥应立即撤销并重新签发，不能只从 Git 历史中删除。

## 文档与任务依据

- 产品定位与 MVP 边界来自《AI 小说共创平台 PRD 与 Agent 开发任务书》。
- 本仓库当前交付的是**前端预览**：六格三线工作纸、故事纲要、必答校验、创作工作台、本地持久化与 GitHub Pages 部署；真实模型接入与后端代理将在下一阶段继续推进。

## 许可

本项目为个人开发者的 MVP 项目，暂未指定开源许可证。
