export const FRAMEWORK_SECTIONS = [
  {
    id: 'card',
    group: '作品名片',
    number: '00',
    navLabel: '作品名片',
    title: '作品名片',
    description: '先把作品的边界立起来。它不是创作的全部，却决定了每一格的尺度。',
    coreQuestion: '这是一部写给谁、大约多长、希望把人带到哪里的故事？',
  },
  {
    id: 'time',
    group: '六要素',
    number: '01',
    navLabel: '时间',
    title: '一、时间',
    description: '时间不只是背景。它给出压力，也决定故事的节奏。',
    coreQuestion: '故事发生在什么时间，时间又在怎样逼近人物？',
  },
  {
    id: 'place',
    group: '六要素',
    number: '02',
    navLabel: '地点',
    title: '二、地点',
    description: '写出一个会反复出现的地方，也写出这个地方的规则与气味。',
    coreQuestion: '人物生活在什么空间里，这个空间怎样限制或推动他们？',
  },
  {
    id: 'characters',
    group: '六要素',
    number: '03',
    navLabel: '人物',
    title: '三、人物',
    description: '这里不只记录人物简历，更要写下欲望、缺口、底线与变化。',
    coreQuestion: '谁最想要什么，为此愿意付出什么，又会变成谁？',
  },
  {
    id: 'cause',
    group: '六要素',
    number: '04',
    navLabel: '起因',
    title: '四、起因',
    description: '把“以前发生过什么”和“今天发生了什么”分开写。',
    coreQuestion: '什么打破了原来的生活，为什么主角不能转身离开？',
  },
  {
    id: 'process',
    group: '六要素',
    number: '05',
    navLabel: '经过',
    title: '五、经过',
    description: '经过不是事件清单，而是行动、阻碍、代价与选择的循环。',
    coreQuestion: '主角做了什么，遇到了什么，局面如何一次次改变？',
  },
  {
    id: 'result',
    group: '六要素',
    number: '06',
    navLabel: '结果',
    title: '六、结果',
    description: '结果要由人物的选择生长出来，而不是由巧合突然降临。',
    coreQuestion: '最后的选择是什么，哪些东西从此再也回不去？',
  },
  {
    id: 'theme',
    group: '三条贯穿线',
    number: 'A',
    navLabel: '主题线',
    title: '主题线',
    description: '主题不是一句口号，而是故事结束时仍然留在读者心里的那个问题。',
    coreQuestion: '这个故事真正要追问的问题是什么？',
  },
  {
    id: 'narrative',
    group: '三条贯穿线',
    number: 'B',
    navLabel: '叙事线',
    title: '叙事线',
    description: '同样的故事，换一种讲法就会成为另一个故事。',
    coreQuestion: '谁在讲？读者能看到多少，什么时候知道真相？',
  },
  {
    id: 'language',
    group: '三条贯穿线',
    number: 'C',
    navLabel: '语言线',
    title: '语言线',
    description: '语言不是装饰，它决定读者如何呼吸、停顿和相信。',
    coreQuestion: '如果这个故事被读出声，它应该是什么味道？',
  },
];

export const FRAMEWORK_GROUPS = [
  { id: 'card', label: '作品名片', sections: ['card'] },
  { id: 'elements', label: '六要素', sections: ['time', 'place', 'characters', 'cause', 'process', 'result'] },
  { id: 'lines', label: '三条贯穿线', sections: ['theme', 'narrative', 'language'] },
];

export function sectionById(id) {
  return FRAMEWORK_SECTIONS.find((section) => section.id === id) || FRAMEWORK_SECTIONS[0];
}

export function isFilled(value) {
  if (typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.some((item) => isFilled(item));
  return String(value ?? '').trim().length > 0;
}

export function valueAt(source, path) {
  return String(path)
    .split('.')
    .reduce((current, key) => (current == null ? undefined : current[key]), source);
}

export function getProtagonist(bible) {
  const characters = Array.isArray(bible?.characters) ? bible.characters : [];
  return (
    characters.find((character) => /主角/.test(character.role || '')) || characters[0] || null
  );
}

function countFilledBeats(bible) {
  const chapters = bible?.outline?.chapters || [];
  return chapters.filter((chapter) => isFilled(chapter.summary)).length;
}

export function getSectionProgress(bible) {
  const protagonist = getProtagonist(bible);
  const characterChecks = ['name', 'desire', 'need', 'bottomLine'];
  const progress = {};

  const add = (id, values) => {
    const filled = values.filter((value) => isFilled(value)).length;
    progress[id] = { filled, total: values.length, complete: filled === values.length };
  };

  add('card', [bible.title, bible.genre, bible.style]);
  add('time', [bible.time?.era, bible.time?.span]);
  add('place', [bible.place?.world, bible.place?.mainScenes]);
  add(
    'characters',
    protagonist ? characterChecks.map((field) => protagonist[field]) : [false, false, false, false],
  );
  add('cause', [bible.cause?.trigger, bible.cause?.stakes]);
  add('process', [countFilledBeats(bible) > 0, countFilledBeats(bible) > 1]);
  add('result', [bible.result?.finalChoice]);
  add('theme', [bible.theme]);
  add('narrative', [bible.narrative?.pov]);
  add('language', [bible.language?.diction]);
  return progress;
}

export function getMissingRequirements(bible) {
  const missing = [];
  const protagonist = getProtagonist(bible);

  const push = (section, label, message) => missing.push({ section, label, message });

  if (!isFilled(bible.title)) push('card', '作品名称', '先给作品起一个暂定名。');
  if (!isFilled(bible.genre)) push('card', '题材 / 类型', '告诉读者它大致属于什么类型。');
  if (!isFilled(bible.style)) push('card', '整体气质 / 文风', '如果读出声，这个故事应该是什么味道？');
  if (!isFilled(bible.time?.era)) push('time', '故事发生的时间', '故事发生在什么时代、哪一年或什么节点？');
  if (!isFilled(bible.time?.span)) push('time', '故事的时间跨度', '从第一页到最后一页，故事跨越多长时间？');
  if (!isFilled(bible.place?.world)) push('place', '世界 / 大环境', '故事发生在怎样的大环境里？');
  if (!isFilled(bible.place?.mainScenes)) push('place', '主要场景', '哪个地方会反复出现？');

  if (!protagonist) {
    push('characters', '主角', '先写下主角的名字、欲望、需要与底线。');
  } else {
    if (!isFilled(protagonist.name)) push('characters', '主角姓名', '主角叫什么？');
    if (!isFilled(protagonist.desire)) push('characters', '主角想要什么', '主角现在最想得到什么？');
    if (!isFilled(protagonist.need)) push('characters', '主角真正需要什么', '主角真正缺的是什么？');
    if (!isFilled(protagonist.bottomLine)) push('characters', '主角的底线', '什么条件下主角会违背自己的原则？');
  }

  if (!isFilled(bible.cause?.trigger)) push('cause', '触发事件', '今天发生了什么事，让原来的生活无法继续？');
  if (!isFilled(bible.cause?.stakes)) push('cause', '不行动的代价', '如果主角什么都不做，会失去什么？');
  if (countFilledBeats(bible) < 2) {
    push('process', '经过的推进节拍', '至少写两个推进节拍，每个节拍都要有“发生了什么”。');
  }
  if (!isFilled(bible.result?.finalChoice)) push('result', '最终选择', '最后那个只能由主角做出的选择是什么？');
  if (!isFilled(bible.theme)) push('theme', '核心问题', '这个故事真正要追问的问题是什么？');
  if (!isFilled(bible.narrative?.pov)) push('narrative', '叙事视角', '谁来讲这个故事？');
  if (!isFilled(bible.language?.diction)) push('language', '用词偏好', '用词偏书面、口语、古雅，还是冷峻？');

  return missing;
}

export function getFrameworkProgress(bible) {
  const progress = getSectionProgress(bible);
  const entries = Object.values(progress);
  const filled = entries.reduce((sum, item) => sum + item.filled, 0);
  const total = entries.reduce((sum, item) => sum + item.total, 0);
  return { filled, total, percent: total ? Math.round((filled / total) * 100) : 0, progress };
}

const FOLLOW_UPS = {
  card: [
    ['title', '先给故事起一个暂定的名字，之后随时可以改。'],
    ['genre', '如果要用一个类型标签告诉书店店员，你会怎么说？'],
    ['style', '如果把这部作品的气质说成一种感觉，你会怎么形容？'],
    ['card.length', '你预计写多长：短篇、中篇、长篇，还是先不设上限？'],
    ['card.targetReader', '你希望谁读到这个故事？'],
    ['card.endingType', '你希望读者合上书时，更多是释然、震动，还是带着一点难过？'],
  ],
  time: [
    ['time.era', '故事发生在什么时代、哪一年，或者什么样的时间节点？'],
    ['time.span', '从第一页到最后一页，故事总共跨越多长时间？'],
    ['time.season', '故事主要落在什么季节、什么时段？'],
    ['time.keyDates', '有哪些日期、节日或周期，会反复影响人物的选择？'],
    ['time.deadline', '有没有一个不能错过的截止时刻？错过会怎样？'],
    ['time.order', '你会顺着时间讲，还是让过去和现在交错出现？'],
  ],
  place: [
    ['place.world', '这个故事发生在怎样的大环境里？'],
    ['place.mainScenes', '哪个地方会反复出现，成为人物的活动中心？'],
    ['worldRules', '这个地方有什么规则不能轻易打破？打破后要付出什么？'],
    ['place.boundaries', '这个地方的边界在哪里？人物能离开吗？离开意味着什么？'],
    ['place.sensory', '这里最典型的光线、声音、气味或温度是什么？'],
    ['place.objects', '哪件物件会反复出现，并承载人物的记忆或选择？'],
  ],
  cause: [
    ['cause.trigger', '具体是哪件事打破了原来的生活？'],
    ['cause.stakes', '如果主角什么都不做，会失去什么？'],
    ['cause.normal', '在这件事发生之前，他们每天的生活是什么样的？'],
    ['cause.farCause', '更早以前发生过什么，让今天这件事变得重要？'],
    ['cause.hesitation', '他/她为什么不转身离开？'],
    ['cause.initialGoal', '因此，他/她决定去做什么？'],
  ],
  result: [
    ['result.finalChoice', '最后那个只能由主角做出的选择是什么？'],
    ['result.directEffect', '这个选择立刻带来了什么后果？'],
    ['result.outerChange', '故事结束时，外部世界发生了什么变化？'],
    ['result.innerChange', '主角变成了什么样的人？他/她失去了什么，又得到了什么？'],
    ['result.relationChange', '哪个关系的结果最能说明这个结局？'],
    ['result.themeAnswer', '这个结局回答或拒绝了主题里的哪个问题？'],
    ['result.aftertaste', '读者合上书时，最后留下的情绪是什么？'],
    ['result.finalImage', '如果最后停在一个画面上，你会把镜头放在哪里？'],
  ],
  theme: [
    ['theme', '这个故事真正想问的问题是什么？'],
    ['coreConflict', '故事里哪两种价值观在正面冲突？'],
  ],
  narrative: [
    ['narrative.pov', '谁来讲这个故事？用第几人称，读者能知道多少？'],
    ['narrative.tense', '故事用过去时还是现在时来讲述？'],
    ['narrative.narrator', '叙述者和主角是同一人，还是一个站在旁边的人？'],
    ['narrative.reliability', '叙述者有没有可能撒谎或看错？'],
    ['narrative.structure', '故事按顺序推进，还是用倒叙、双线、书信或别的结构？'],
    ['narrative.revealOrder', '最重要的信息应该在哪一章、通过谁说给读者听？'],
    ['narrative.pacing', '你希望读者读起来是紧促、舒缓，还是张弛交替？'],
  ],
  language: [
    ['language.diction', '用词偏书面、口语、古雅，还是冷峻？'],
    ['language.rhythm', '句子偏长还是偏短？想让读者在哪些地方停下来？'],
    ['language.dialogue', '对话会很多，还是叙述占大头？'],
    ['language.description', '你更愿意写环境、动作，还是人物的内心？'],
    ['language.interiority', '读者能听到人物多少内心声音？'],
    ['language.imagery', '有没有一个意象会反复出现？'],
    ['language.forbidden', '哪些表达、桥段或语气你绝对不想出现？'],
  ],
};

export function getSectionFollowUp(bible, sectionId) {
  if (sectionId === 'characters') {
    const protagonist = getProtagonist(bible);
    if (!protagonist) return '先写下主角的名字，以及他/她在这个故事里的位置。';
    if (!isFilled(protagonist.name)) return '主角叫什么？';
    if (!isFilled(protagonist.desire)) return '主角现在最想要什么？';
    if (!isFilled(protagonist.need)) return '主角真正需要的是什么？它和他/她嘴上想要的，是同一件吗？';
    if (!isFilled(protagonist.bottomLine)) return '什么情况下，主角会背叛自己的原则？';
    if (!isFilled(protagonist.personality)) return '主角最明显的性格特点是什么？';
    if (!isFilled(protagonist.wound)) return '过去有什么创伤，让他/她今天会做出这样的选择？';
    if (!isFilled(protagonist.flaw)) return '主角最致命的缺陷是什么？';
    if (!isFilled(protagonist.secret)) return '他/她最怕别人知道什么？';
    if (!isFilled(protagonist.arc)) return '从开场到结尾，他/她最根本的变化是什么？';
    if (!(bible.relationships || []).length) return '主角与谁的关系最紧密，也最容易被撕裂？';
    return '这个人物在故事开头和结尾之间，最想说“不”的那一刻是什么？';
  }

  if (sectionId === 'process') {
    const beats = bible.outline?.chapters || [];
    if (countFilledBeats(bible) < 2) {
      return '至少写两拍：第一次行动如何受挫？受挫后得到的新信息是什么？';
    }
    if (!isFilled(bible.process?.coreQuestion)) return '整段故事一直在追问的那个问题是什么？';
    if (!isFilled(bible.process?.midpoint)) return '故事中途，什么信息或事件改变了主角对局面的理解？';
    if (!isFilled(bible.process?.lowPoint)) return '最低谷时，他/她失去了什么，还剩下什么？';
    if (!isFilled(bible.process?.sublines)) return '有没有一条副线，在主线最紧的时候提供另一种视角？';
    return '现在再看一遍这些节拍：失败之后，代价有没有真正升级？';
  }

  const list = FOLLOW_UPS[sectionId] || [];
  for (const [path, question] of list) {
    if (!isFilled(valueAt(bible, path))) return question;
  }
  return '这一部分已经写得比较完整了。接下来可以把“为什么会这样”再追问一层。';
}

export function buildCheckFeedback(bible, sectionId) {
  const missing = getMissingRequirements(bible).filter((item) => item.section === sectionId);
  const label = sectionById(sectionId).navLabel;
  const question = getSectionFollowUp(bible, sectionId);
  if (missing.length) {
    return {
      tone: 'gap',
      summary: `“${label}”还有 ${missing.length} 个必答内容没写：${missing
        .map((item) => item.label)
        .join('、')}。`,
      question,
    };
  }
  return {
    tone: 'ok',
    summary: `“${label}”的核心内容已经写齐了。内容由你写下，我只负责检查有没有缺口。`,
    question,
  };
}

function clause(value) {
  return String(value || '')
    .trim()
    .replace(/[。！？!?；;，,]+$/g, '');
}

function sentence(value) {
  const content = clause(value);
  return content ? `${content}。` : '';
}

export function compileBlueprint(source) {
  const bible = source || {};
  const process = bible.process || {};
  // 不替创作者重写故事简介。只有创作者自己写过的简介/一句话故事才会保留。
  // 这里只补一个“主线”的脚手架字段，方便工作台显示和后续生成时检索。
  const outlineMain = isFilled(bible.outline?.main)
    ? bible.outline.main
    : sentence(process.coreQuestion) || sentence(bible.cause?.initialGoal) || '';
  return {
    ...bible,
    logline: bible.logline || '',
    synopsis: bible.synopsis || '',
    outline: {
      ...(bible.outline || {}),
      main: outlineMain,
    },
  };
}

function entries(pairs) {
  return pairs
    .map(([label, value]) => ({ label, value: String(value || '').trim() }))
    .filter((item) => item.value);
}

export function getSectionEntries(bible, sectionId) {
  const protagonist = getProtagonist(bible);
  const relationshipText = (bible.relationships || [])
    .map((relation) => {
      const note = relation.note ? `（${relation.note}）` : '';
      return `${relation.from} → ${relation.to}：${relation.relation}${note}`;
    })
    .join('\n');

  switch (sectionId) {
    case 'card':
      return entries([
        ['作品名称', bible.title],
        ['题材 / 类型', bible.genre],
        ['整体气质 / 文风', bible.style],
        ['预计篇幅', bible.card?.length],
        ['目标读者', bible.card?.targetReader],
        ['结局倾向', bible.card?.endingType],
      ]);
    case 'time':
      return entries([
        ['时代与时段', [bible.time?.era, bible.time?.season].filter(Boolean).join(' · ')],
        ['故事跨度', bible.time?.span],
        ['关键时间节点', bible.time?.keyDates],
        ['截止时刻 / 时间压力', bible.time?.deadline],
        ['讲述顺序', bible.time?.order],
      ]);
    case 'place':
      return entries([
        ['世界 / 大环境', bible.place?.world],
        ['主要场景', bible.place?.mainScenes],
        ['世界的规则', (bible.worldRules || []).filter(Boolean).join('\n')],
        ['边界', bible.place?.boundaries],
        ['感官质感', bible.place?.sensory],
        ['关键物件', bible.place?.objects],
      ]);
    case 'characters':
      return entries([
        ...(bible.characters || []).map((character) => [
          `${character.name || '未命名人物'}${character.role ? `（${character.role}）` : ''}`,
          [
            character.identity && `身份：${character.identity}`,
            character.desire && `想要：${character.desire}`,
            character.need && `需要：${character.need}`,
            character.bottomLine && `底线：${character.bottomLine}`,
            character.arc && `弧光：${character.arc}`,
          ]
            .filter(Boolean)
            .join('；'),
        ]),
        ['人物关系', relationshipText],
      ]);
    case 'cause':
      return entries([
        ['原有的日常', bible.cause?.normal],
        ['远因：更早以前', bible.cause?.farCause],
        ['触发事件', bible.cause?.trigger],
        ['无法转身离开的理由', bible.cause?.hesitation],
        ['不行动的代价', bible.cause?.stakes],
        ['初始目标', bible.cause?.initialGoal],
      ]);
    case 'process':
      return entries([
        ['主线', bible.outline?.main],
        ['核心问题', bible.process?.coreQuestion],
        ...(bible.outline?.chapters || []).flatMap((chapter, index) => {
          const parts = [
            chapter.summary && `发生了什么：${chapter.summary}`,
            chapter.turn && `转折：${chapter.turn}`,
            chapter.cost && `代价：${chapter.cost}`,
            chapter.hook && `章末钩子：${chapter.hook}`,
          ].filter(Boolean);
          return parts.length
            ? [[`第 ${index + 1} 拍：${chapter.title || '未命名'}`, parts.join('；')]]
            : [];
        }),
        ['中点转折', bible.process?.midpoint],
        ['最低谷', bible.process?.lowPoint],
        ['副线', bible.process?.sublines],
      ]);
    case 'result':
      return entries([
        ['最终选择', bible.result?.finalChoice],
        ['直接后果', bible.result?.directEffect],
        ['外部世界的变化', bible.result?.outerChange],
        ['人物的变化', bible.result?.innerChange],
        ['关系的变化', bible.result?.relationChange],
        ['主题的回答', bible.result?.themeAnswer],
        ['余味', bible.result?.aftertaste],
        ['最后一个画面', bible.result?.finalImage],
      ]);
    case 'theme':
      return entries([
        ['核心问题', bible.theme],
        ['价值冲突', bible.coreConflict],
        ['结局的回答', bible.result?.themeAnswer],
        ['希望留下的感受', bible.result?.aftertaste],
      ]);
    case 'narrative':
      return entries([
        ['叙事视角', bible.narrative?.pov],
        ['时态', bible.narrative?.tense],
        ['叙述者', bible.narrative?.narrator],
        ['可信度', bible.narrative?.reliability],
        ['结构', bible.narrative?.structure],
        ['信息揭示顺序', bible.narrative?.revealOrder],
        ['节奏', bible.narrative?.pacing],
      ]);
    case 'language':
      return entries([
        ['用词', bible.language?.diction],
        ['句子节奏', bible.language?.rhythm],
        ['对话比例', bible.language?.dialogue],
        ['描写方式', bible.language?.description],
        ['内心戏', bible.language?.interiority],
        ['意象', bible.language?.imagery],
        ['绝不要出现', bible.language?.forbidden],
      ]);
    default:
      return [];
  }
}

export function buildBlueprintOverview(bible) {
  const compiled = compileBlueprint(bible);
  return {
    title: compiled.title || '未命名故事',
    logline: compiled.logline,
    synopsis: compiled.synopsis,
    sections: FRAMEWORK_SECTIONS.map((section) => ({
      id: section.id,
      title: section.title,
      entries: getSectionEntries(compiled, section.id),
    })).filter((section) => section.entries.length),
    missing: getMissingRequirements(compiled),
    protagonist: protagonistSnapshot(compiled),
  };
}

function protagonistSnapshot(bible) {
  const protagonist = getProtagonist(bible);
  if (!protagonist) return null;
  return {
    name: protagonist.name,
    desire: protagonist.desire,
    need: protagonist.need,
  };
}
