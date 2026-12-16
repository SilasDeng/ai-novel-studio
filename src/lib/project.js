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

export function emptyBible() {
  return {
    status: 'empty',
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
      chapters: [],
      progress: '',
    },
    requirements: [],
    openQuestions: [],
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

export function createProject(idea = '') {
  const time = nowIso();
  return {
    id: uid('prj'),
    title: '未命名故事',
    createdAt: time,
    updatedAt: time,
    seed: {
      idea: idea.trim(),
      rejectedDirections: [],
    },
    preferences: {
      genre: '',
      style: '',
      requirements: [],
    },
    exploreMessages: [],
    explorePending: false,
    proposedBible: null,
    proposalAccepted: false,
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
  const next = { ...base, ...(raw || {}) };
  next.outline = { ...base.outline, ...((raw && raw.outline) || {}) };
  for (const key of ['worldRules', 'characters', 'relationships', 'requirements', 'openQuestions']) {
    next[key] = Array.isArray(next[key]) ? next[key] : [];
  }
  next.outline.chapters = Array.isArray(next.outline.chapters) ? next.outline.chapters : [];
  next.characters = next.characters.map((character) => ({
    id: character.id || uid('chr'),
    name: character.name || '',
    role: character.role || '',
    identity: character.identity || '',
    personality: character.personality || '',
    desire: character.desire || '',
    secret: character.secret || '',
    arc: character.arc || '',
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
  const base = createProject(raw && raw.seed ? raw.seed.idea : '');
  const next = { ...base, ...(raw || {}) };
  next.seed = { ...base.seed, ...((raw && raw.seed) || {}) };
  next.seed.rejectedDirections = Array.isArray(next.seed.rejectedDirections)
    ? next.seed.rejectedDirections
    : [];
  next.preferences = { ...base.preferences, ...((raw && raw.preferences) || {}) };
  next.exploreMessages = Array.isArray(next.exploreMessages) ? next.exploreMessages : [];
  next.assistantMessages = Array.isArray(next.assistantMessages)
    ? next.assistantMessages
    : [];
  next.proposedBible = next.proposedBible ? normalizeBible(next.proposedBible) : null;
  next.bible = normalizeBible(next.bible);
  next.storyState = { ...emptyStoryState(), ...((raw && raw.storyState) || {}) };
  next.chapters = (Array.isArray(next.chapters) ? next.chapters : []).map(normalizeChapter);
  if (!next.chapters.some((chapter) => chapter.id === next.currentChapterId)) {
    next.currentChapterId = next.chapters[0]?.id || null;
  }
  next.title = next.title || '未命名故事';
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
  if (project.bible?.status === 'confirmed') {
    return `/story/${project.id}/write`;
  }
  if (project.proposedBible) {
    return `/story/${project.id}/setup`;
  }
  return `/story/${project.id}/explore`;
}

export function truncate(text = '', length = 60) {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trim()}…`;
}

export function projectGenre(project) {
  return (
    project.bible?.genre ||
    project.proposedBible?.genre ||
    project.preferences?.genre ||
    '未定类型'
  );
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
  if (project.proposedBible) return { label: '设定待确认', tone: 'pending' };
  return { label: '灵感探索', tone: 'seed' };
}
