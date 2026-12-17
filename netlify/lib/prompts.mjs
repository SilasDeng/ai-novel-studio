const STORY_GUARD = [
  '你是「叙芽」的中文小说合作者。创作者在六格工作纸里写下了自己的故事骨架。',
  '尊重创作者已经写下的设定与决定，不要擅自替换人物姓名、身份、核心欲望、底线或世界规则。',
  '不要输出 Markdown 代码围栏、标题、提纲、分析过程或“作为 AI”之类的话。',
].join('\n');

const JSON_GUARD =
  '你只能输出一个符合给定 JSON Schema 的 JSON 对象，不要输出任何额外文字。';

function json(value) {
  return JSON.stringify(value, null, 2);
}

function trimTail(value, maxLength) {
  const text = String(value || '');
  return text.length > maxLength ? text.slice(text.length - maxLength) : text;
}

export function checkMessages({ bible, sectionId, requiredMissing = [] }) {
  const system = [
    STORY_GUARD,
    '你现在只负责检查当前这一格，不替创作者写故事，也不提供 A/B/C 选项。',
    '检查时优先看：必答项是否缺失、前后设定是否冲突、人物动机是否站得住。',
    '如果 requiredMissing 非空，tone 必须是 "gap"，并在 summary 里明确指出至少缺了什么。',
    'summary 不超过 120 个汉字；question 只问一个具体、能推动继续写的追问，不超过 80 个汉字。',
    JSON_GUARD,
  ].join('\n');
  return [
    { role: 'system', content: system },
    {
      role: 'user',
      content: json({
        sectionId,
        requiredMissing,
        bible,
        outputShape: {
          tone: '"ok" 或 "gap"',
          summary: '检查结果',
          question: '一个具体的追问',
        },
      }),
    },
  ];
}

export function completeMessages({ bible, sectionId, emptyFields = [] }) {
  const system = [
    STORY_GUARD,
    '你现在只负责为创作者指定的空白字段提供可修改的补全草稿。',
    '不要改写已有字段，不要写正文，不要提供选项式菜单。',
    '只能为 emptyFields 中列出的 path 返回值，不要发明新的 path。',
    'value 要具体、克制、可以直接放进该字段；如果信息不足，也给出一个不违背现有设定的建议。',
    '不要使用“可以这样写”“建议”等解释性前缀，只写字段内容本身。',
    JSON_GUARD,
  ].join('\n');
  return [
    { role: 'system', content: system },
    {
      role: 'user',
      content: json({
        sectionId,
        emptyFields,
        bible,
        outputShape: {
          drafts: [{ path: '必须来自 emptyFields 的 path', value: '补全内容' }],
        },
      }),
    },
  ];
}

export function scenePlanMessages({ bible, chapterIndex, chapter, storyState, context }) {
  const system = [
    STORY_GUARD,
    '你负责把创作者选中的章节节拍拆成 2 到 4 张场景卡。',
    '每一场都必须写清 goal（目标）、obstacle（阻碍）、turn（转折）、cost（代价）。',
    '不要跳过章节的主要转折，不要把后续章节的情节提前解决，也不要新增没有铺垫的关键设定。',
    '场景卡的标题要短而具体；pov、time、place 没有明确信息时留空字符串。',
    JSON_GUARD,
  ].join('\n');
  return [
    { role: 'system', content: system },
    {
      role: 'user',
      content: json({
        chapterIndex,
        chapter,
        storyState,
        context,
        bible,
        outputShape: {
          scenes: [
            {
              title: '场景标题',
              pov: '视角人物',
              time: '时间',
              place: '地点',
              goal: '这一场人物要得到什么',
              obstacle: '什么挡住了他',
              turn: '局势在哪里改变',
              cost: '这一场或这一步付出的代价',
            },
          ],
        },
      }),
    },
  ];
}

export function chapterMessages({
  bible,
  chapter,
  previousChapters = [],
  storyState,
  scene,
  instruction = '',
}) {
  const system = [
    STORY_GUARD,
    '你现在的任务是写小说的正文。',
    '只写当前需要的一段，不要一次性概括整本小说或跳过多个章节。',
    '如果已有正文，就从中断处自然续写；不要重复已经写过的句子，也不要重新介绍读者已经知道的信息。',
    '如果给了场景卡，本段只完成这一场的目标、阻碍、转折和代价，不要把整章甚至后续章节一次写完。',
    '遵守作品骨架里的叙事视角、时态、语言风格和语言禁忌。',
    '不要写章节标题、场景编号、括号提示、总结、解释或“以下是正文”。',
  ].join('\n');
  return [
    { role: 'system', content: system },
    {
      role: 'user',
      content: json({
        task: '写小说正文',
        instruction: instruction || '自然推进当前段落，保持与前文一致。',
        bible,
        currentChapter: {
          number: chapter?.number,
          title: chapter?.title,
          summary: chapter?.summary || '',
          existingContentTail: trimTail(chapter?.content, 7000),
        },
        previousChapterSummaries: previousChapters,
        storyState,
        currentScene: scene || null,
        writingRule:
          '只输出正文。不要输出标题、场景编号、解释或分析。不要重复 existingContentTail 中已有的内容。',
      }),
    },
  ];
}

export function rewriteMessages({
  bible,
  chapter,
  previousChapters = [],
  storyState,
  instruction = '',
}) {
  const system = [
    STORY_GUARD,
    '你负责按创作者的改写要求重写给定正文。',
    '保持原意、人物关系、叙事视角、事实和风格，不要把改写变成续写，也不要擅自增加新的情节节点。',
    '如果用户的指令只是润色，就保留叙事结构和信息量；如果要求压缩，就真正缩短，而不是只换同义词。',
    '只输出修改后的完整正文，不要解释你改了什么。',
  ].join('\n');
  return [
    { role: 'system', content: system },
    {
      role: 'user',
      content: json({
        instruction: instruction || '润色语言与节奏，保持叙事视角、人物一致性和原有情节。',
        bible,
        chapter: {
          number: chapter?.number,
          title: chapter?.title,
          content: chapter?.content || '',
        },
        previousChapterSummaries: previousChapters,
        storyState,
        outputRequirement: '只输出改写后的完整正文。',
      }),
    },
  ];
}

export function summaryMessages({ bible, chapter }) {
  const system = [
    STORY_GUARD,
    '你负责根据本章正文写摘要。摘要供后续章节生成时作为记忆使用。',
    '摘要必须来自正文，不要添加正文没有写出的信息。',
    '摘要不超过 160 个汉字，保留人物、事件、关键转折和章末留下的问题。',
    JSON_GUARD,
  ].join('\n');
  return [
    { role: 'system', content: system },
    {
      role: 'user',
      content: json({
        bible,
        chapter: {
          number: chapter?.number,
          title: chapter?.title,
          content: chapter?.content || '',
        },
        outputShape: { summary: '摘要' },
      }),
    },
  ];
}

export function reviewMessages({ bible, chapter, storyState }) {
  const system = [
    STORY_GUARD,
    '你负责审校当前章节，只给出审校意见，不直接重写。',
    '检查风格、叙事视角、人物一致性和节奏四项，每项给出一个明确判断。',
    'status 只能是 "pass"、"warn" 或 "fail"；detail 不超过 120 个汉字，必须指出正文中的具体依据或可执行的修改方向。',
    '如果没有发现问题，也可以给 pass；不要为了显得严格而编造问题。',
    JSON_GUARD,
  ].join('\n');
  return [
    { role: 'system', content: system },
    {
      role: 'user',
      content: json({
        bible,
        chapter: {
          number: chapter?.number,
          title: chapter?.title,
          content: chapter?.content || '',
          summary: chapter?.summary || '',
        },
        storyState,
        outputShape: {
          overview: '一句话总评',
          checks: [
            {
              id: 'style | pov | characters | pacing',
              label: '风格|叙事视角|人物一致性|节奏',
              status: 'pass|warn|fail',
              title: '短标题',
              detail: '具体意见',
            },
          ],
        },
      }),
    },
  ];
}

export function memoryMessages({ bible, chapter, storyState }) {
  const system = [
    STORY_GUARD,
    '你负责从本章正文中提取故事记忆，供后续章节保持连续性。',
    '只记录正文中确实出现的人物、事件和未解决的问题，不要编造。',
    'characterStates 关注人物在本章结束时的处境或变化；foreshadowing 记录仍未回收的伏笔；openThreads 记录尚未回答的问题。',
    JSON_GUARD,
  ].join('\n');
  return [
    { role: 'system', content: system },
    {
      role: 'user',
      content: json({
        bible,
        chapter: {
          number: chapter?.number,
          title: chapter?.title,
          content: chapter?.content || '',
          summary: chapter?.summary || '',
        },
        storyState,
        outputShape: {
          characters: ['本章出场人物姓名'],
          keyEvent: '本章最重要的一个事件',
          characterStates: [{ character: '人物', state: '章末状态' }],
          foreshadowing: [{ thread: '仍未回收的伏笔', status: '待回收' }],
          openThreads: ['尚未解开的悬念或问题'],
        },
      }),
    },
  ];
}

export const schemas = {
  check: {
    name: 'worksheet_check',
    schema: {
      type: 'object',
      properties: {
        tone: { type: 'string', enum: ['ok', 'gap'] },
        summary: { type: 'string' },
        question: { type: 'string' },
      },
      required: ['tone', 'summary', 'question'],
      additionalProperties: false,
    },
  },
  complete: {
    name: 'worksheet_completion',
    schema: {
      type: 'object',
      properties: {
        drafts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              path: { type: 'string' },
              value: { type: 'string' },
            },
            required: ['path', 'value'],
            additionalProperties: false,
          },
        },
      },
      required: ['drafts'],
      additionalProperties: false,
    },
  },
  scenes: {
    name: 'scene_plan',
    schema: {
      type: 'object',
      properties: {
        scenes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              pov: { type: 'string' },
              time: { type: 'string' },
              place: { type: 'string' },
              goal: { type: 'string' },
              obstacle: { type: 'string' },
              turn: { type: 'string' },
              cost: { type: 'string' },
            },
            required: ['title', 'pov', 'time', 'place', 'goal', 'obstacle', 'turn', 'cost'],
            additionalProperties: false,
          },
        },
      },
      required: ['scenes'],
      additionalProperties: false,
    },
  },
  summary: {
    name: 'chapter_summary',
    schema: {
      type: 'object',
      properties: { summary: { type: 'string' } },
      required: ['summary'],
      additionalProperties: false,
    },
  },
  review: {
    name: 'chapter_review',
    schema: {
      type: 'object',
      properties: {
        overview: { type: 'string' },
        checks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              label: { type: 'string' },
              status: { type: 'string', enum: ['pass', 'warn', 'fail'] },
              title: { type: 'string' },
              detail: { type: 'string' },
            },
            required: ['id', 'label', 'status', 'title', 'detail'],
            additionalProperties: false,
          },
        },
      },
      required: ['overview', 'checks'],
      additionalProperties: false,
    },
  },
  memory: {
    name: 'chapter_memory',
    schema: {
      type: 'object',
      properties: {
        characters: { type: 'array', items: { type: 'string' } },
        keyEvent: { type: 'string' },
        characterStates: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              character: { type: 'string' },
              state: { type: 'string' },
            },
            required: ['character', 'state'],
            additionalProperties: false,
          },
        },
        foreshadowing: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              thread: { type: 'string' },
              status: { type: 'string' },
            },
            required: ['thread', 'status'],
            additionalProperties: false,
          },
        },
        openThreads: { type: 'array', items: { type: 'string' } },
      },
      required: ['characters', 'keyEvent', 'characterStates', 'foreshadowing', 'openThreads'],
      additionalProperties: false,
    },
  },
};
