export function uid(prefix = 'id') {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${raw}`;
}

export function nowIso() {
  return new Date().toISOString();
}

export function deepClone(value) {
  return typeof structuredClone === 'function'
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value));
}

function emptyFields(keys) {
  return Object.fromEntries(keys.map((key) => [key, '']));
}

export function emptyBible() {
  return {
    status: 'draft',
    title: '',
    genre: '',
    style: '',
    logline: '',
    synopsis: '',
    theme: '',
    coreConflict: '',
    worldRules: [],
    characters: [],
    relationships: [],
    outline: {
      main: '',
      progress: '',
      chapters: [],
    },
    requirements: [],
    openQuestions: [],
    card: emptyFields(['length', 'targetReader', 'endingType']),
    time: emptyFields(['era', 'season', 'span', 'keyDates', 'deadline', 'order']),
    place: emptyFields(['world', 'mainScenes', 'boundaries', 'sensory', 'objects']),
    cause: emptyFields(['normal', 'farCause', 'trigger', 'hesitation', 'stakes', 'initialGoal']),
    process: emptyFields(['coreQuestion', 'midpoint', 'lowPoint', 'sublines']),
    result: emptyFields([
      'finalChoice',
      'directEffect',
      'outerChange',
      'innerChange',
      'relationChange',
      'themeAnswer',
      'aftertaste',
      'finalImage',
    ]),
    narrative: emptyFields([
      'pov',
      'tense',
      'narrator',
      'reliability',
      'structure',
      'revealOrder',
      'pacing',
    ]),
    language: emptyFields([
      'diction',
      'rhythm',
      'dialogue',
      'description',
      'interiority',
      'imagery',
      'forbidden',
    ]),
  };
}

export function emptyStoryState() {
  return {
    timeline: '',
    characterStates: [],
    keyEvents: [],
    foreshadowing: [],
    openThreads: [],
  };
}

export function createProject() {
  const time = nowIso();
  return {
    id: uid('prj'),
    title: '未命名故事',
    createdAt: time,
    updatedAt: time,
    bible: emptyBible(),
    isSample: false,
    chapters: [],
    currentChapterId: null,
    assistantMessages: [],
    storyState: emptyStoryState(),
  };
}

export function normalizeBible(raw) {
  const base = emptyBible();
  const source = raw || {};
  const next = { ...base, ...source };
  const status = source.status === 'confirmed' ? 'confirmed' : 'draft';
  next.status = status;
  next.outline = { ...base.outline, ...(source.outline || {}) };
  for (const key of ['worldRules', 'characters', 'relationships', 'requirements', 'openQuestions']) {
    next[key] = Array.isArray(next[key]) ? next[key] : [];
  }
  for (const key of ['card', 'time', 'place', 'cause', 'process', 'result', 'narrative', 'language']) {
    next[key] = { ...base[key], ...(source[key] || {}) };
  }
  next.outline.chapters = Array.isArray(next.outline.chapters) ? next.outline.chapters : [];
  next.characters = next.characters.map((character) => ({
    id: character.id || uid('chr'),
    name: character.name || '',
    role: character.role || '',
    identity: character.identity || '',
    personality: character.personality || '',
    desire: character.desire || '',
    need: character.need || '',
    wound: character.wound || '',
    flaw: character.flaw || '',
    bottomLine: character.bottomLine || '',
    secret: character.secret || '',
    arc: character.arc || '',
    voice: character.voice || '',
  }));
  next.relationships = next.relationships.map((relation) => ({
    id: relation.id || uid('rel'),
    from: relation.from || '',
    to: relation.to || '',
    relation: relation.relation || '',
    note: relation.note || '',
  }));
  next.outline.chapters = next.outline.chapters.map((chapter) => ({
    id: chapter.id || uid('plan'),
    title: chapter.title || '',
    summary: chapter.summary || '',
    turn: chapter.turn || '',
    cost: chapter.cost || '',
    hook: chapter.hook || '',
  }));
  return next;
}

export function normalizeChapter(raw, index = 0) {
  const time = nowIso();
  return {
    id: raw.id || uid('chp'),
    number: Number.isFinite(raw.number) ? raw.number : index + 1,
    title: raw.title || '',
    content: raw.content || '',
    summary: raw.summary || '',
    status: raw.status || 'draft',
    createdAt: raw.createdAt || time,
    updatedAt: raw.updatedAt || time,
    versions: Array.isArray(raw.versions) ? raw.versions : [],
  };
}

export function normalizeProject(raw) {
  const safeRaw = raw || {};
  const base = createProject();
  const next = { ...base, ...safeRaw };

  // 旧版本以 proposedBible 保存 AI 提案；新版本把“六格工作纸”直接存在 bible 中。
  const legacyBible = safeRaw.bible;
  const legacyProposal = safeRaw.proposedBible;
  const bibleSource =
    legacyBible?.status === 'confirmed' ? legacyBible : legacyProposal || legacyBible || {};

  next.bible = normalizeBible(bibleSource);
  next.assistantMessages = Array.isArray(next.assistantMessages) ? next.assistantMessages : [];
  next.storyState = { ...emptyStoryState(), ...((safeRaw && safeRaw.storyState) || {}) };
  next.chapters = (Array.isArray(next.chapters) ? next.chapters : []).map(normalizeChapter);
  if (!next.chapters.some((chapter) => chapter.id === next.currentChapterId)) {
    next.currentChapterId = next.chapters[0]?.id || null;
  }
  next.title = next.bible.title || next.title || '未命名故事';

  // 新模型不再使用探索提案与提示词种子。
  delete next.seed;
  delete next.preferences;
  delete next.exploreMessages;
  delete next.explorePending;
  delete next.proposedBible;
  delete next.proposalAccepted;
  return next;
}

export function createChapter({ number = 1, title = '', content = '' } = {}) {
  const time = nowIso();
  return {
    id: uid('chp'),
    number,
    title: title || `第 ${number} 章`,
    content,
    summary: '',
    status: 'draft',
    createdAt: time,
    updatedAt: time,
    versions: [],
  };
}

export function countCharacters(text = '') {
  return String(text).replace(/\s+/g, '').length;
}

export function formatDateTime(value, options = {}) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  }).format(date);
}

export function formatRelativeTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const diff = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return '刚刚';
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`;
  return new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' }).format(date);
}

export function getProjectPath(project) {
  if (!project) return '/create';
  if (project.bible?.status === 'confirmed') return `/story/${project.id}/write`;
  return `/story/${project.id}/setup`;
}

export function truncate(text = '', length = 60) {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trim()}…`;
}

export function projectGenre(project) {
  return project.bible?.genre || '未定类型';
}

export function projectWordCount(project) {
  return project.chapters.reduce((total, chapter) => total + countCharacters(chapter.content), 0);
}

export function coverTone(project) {
  const genre = projectGenre(project);
  if (/科幻/.test(genre)) return 'scifi';
  if (/悬疑/.test(genre)) return 'mystery';
  if (/奇幻/.test(genre)) return 'fantasy';
  if (/古风/.test(genre)) return 'historical';
  if (/都市/.test(genre)) return 'urban';
  if (/校园/.test(genre)) return 'campus';
  if (/言情/.test(genre)) return 'romance';
  return 'reality';
}

export function projectStatus(project) {
  if (project.isSample) return { label: '示例作品', tone: 'sample' };
  if (project.bible?.status === 'confirmed') return { label: '创作中', tone: 'active' };
  return { label: '拆解中', tone: 'pending' };
}
