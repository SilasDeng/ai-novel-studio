import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  Info,
  Sparkles,
  Trash2,
} from 'lucide-react';
import EmptyState from '../components/EmptyState';
import FlowHeader from '../components/FlowHeader';
import Modal from '../components/Modal';
import {
  CharacterFields,
  CoreFields,
  NotesFields,
  OutlineFields,
  RelationshipFields,
  WorldFields,
} from '../components/BibleSections';
import { useProjects } from '../contexts/ProjectContext';
import { useToast } from '../contexts/ToastContext';
import {
  createChapter,
  deepClone,
  normalizeBible,
  nowIso,
  uid,
} from '../lib/project';

const SECTIONS = [
  {
    id: 'core',
    number: '01',
    label: '故事核心',
    title: '故事核心',
    description: '先把名字、类型、气质和一句话故事定下来。',
  },
  {
    id: 'world',
    number: '02',
    label: '世界规则',
    title: '世界规则',
    description: '规则不需要多，但必须是会在故事里真正起作用的规则。',
  },
  {
    id: 'characters',
    number: '03',
    label: '人物',
    title: '人物',
    description: '想要什么、隐瞒什么，决定了一个人在压力下会怎么选择。',
  },
  {
    id: 'relationships',
    number: '04',
    label: '人物关系',
    title: '人物关系',
    description: '谁和谁站在一起，谁又在什么事上不能退让。',
  },
  {
    id: 'outline',
    number: '05',
    label: '故事大纲',
    title: '故事大纲',
    description: '这是路线图，不是轨道。写到一半想改，随时可以回来。',
  },
  {
    id: 'notes',
    number: '06',
    label: '要求与问题',
    title: '要求与待确认问题',
    description: '保留你明确说过的话，也别怕留下还没有答案的问题。',
  },
];

function MissingDraft() {
  return (
    <div className="result-page">
      <FlowHeader stage={2} title="故事设定" />
      <main className="container page-shell">
        <EmptyState
          title="还没有可以确认的故事初稿"
          description="先回到探索对话，让 AI 根据你们的聊天整理一份初稿吧。"
          action={
            <Link to="/create" className="btn btn-primary">
              开始一个新故事
            </Link>
          }
        />
      </main>
    </div>
  );
}

export default function SetupPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { getProject, updateProject } = useProjects();
  const { push } = useToast();
  const project = getProject(projectId);
  const draft = project?.proposedBible || null;
  const [activeSection, setActiveSection] = useState('core');
  const [titleError, setTitleError] = useState(false);
  const [abandonOpen, setAbandonOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!project) {
    return (
      <div className="result-page">
        <FlowHeader stage={2} title="未找到作品" />
        <main className="container page-shell">
          <EmptyState
            title="这部作品没有找到"
            description="它可能已经被删除，或者这个浏览器里还没有保存过它。"
            action={
              <Link to="/works" className="btn btn-primary">
                返回我的作品
              </Link>
            }
          />
        </main>
      </div>
    );
  }

  if (project.bible?.status === 'confirmed') {
    return <Navigate to={`/story/${project.id}/write`} replace />;
  }

  if (!draft) return <MissingDraft />;

  function updateDraft(patch) {
    updateProject(project.id, (current) =>
      current
        ? {
            ...current,
            proposedBible: { ...current.proposedBible, ...patch },
          }
        : current,
    );
    if (patch.title !== undefined && titleError) setTitleError(false);
  }

  function jumpTo(sectionId) {
    setActiveSection(sectionId);
    const node = document.getElementById(`setup-${sectionId}`);
    if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleConfirm() {
    if (!draft.title.trim()) {
      setTitleError(true);
      setActiveSection('core');
      jumpTo('core');
      push('先给故事起个名字，再确认设定。', { tone: 'error' });
      return;
    }
    setConfirmOpen(true);
  }

  function confirmStoryBible() {
    const bible = normalizeBible({
      ...deepClone(draft),
      title: draft.title.trim(),
      status: 'confirmed',
    });
    setConfirmOpen(false);
    updateProject(project.id, (current) => {
      if (!current) return current;
      let chapters = current.chapters;
      if (!chapters.length) {
        chapters = [
          createChapter({
            number: 1,
            title: bible.outline.chapters[0]?.title || '第一章',
          }),
        ];
      }
      const currentChapterId = chapters.some(
        (chapter) => chapter.id === current.currentChapterId,
      )
        ? current.currentChapterId
        : chapters[0].id;
      return {
        ...current,
        title: bible.title,
        bible,
        proposedBible: null,
        proposalAccepted: true,
        preferences: {
          ...current.preferences,
          genre: bible.genre,
          style: bible.style,
          requirements: bible.requirements,
        },
        chapters,
        currentChapterId,
        assistantMessages: [
          ...current.assistantMessages,
          {
            id: uid('msg'),
            role: 'assistant',
            content:
              '设定已确认。接下来写正文时，我会使用这份故事资料、当前大纲和章节记忆。你可以让我续写第一章，也可以先自己写一段。',
            createdAt: nowIso(),
          },
        ],
      };
    });
    push('故事设定已确认，现在可以开始写第一章了。', { tone: 'success' });
    navigate(`/story/${project.id}/write`);
  }

  function abandonDraft() {
    const rejected = {
      title: draft.title || '未命名初稿',
      logline: draft.logline || '',
      rejectedAt: nowIso(),
    };
    setAbandonOpen(false);
    updateProject(project.id, (current) =>
      current
        ? {
            ...current,
            seed: {
              ...current.seed,
              rejectedDirections: [
                ...(current.seed.rejectedDirections || []),
                rejected,
              ],
            },
            proposedBible: null,
            proposalAccepted: false,
            exploreMessages: [
              ...current.exploreMessages,
              {
                id: uid('msg'),
                role: 'assistant',
                content:
                  '好，这份初稿先不采用。我已经把它放进“已排除的方向”，它不会写入正式故事资料。我们可以接着刚才的对话，重新找一条路。',
                createdAt: nowIso(),
              },
            ],
          }
        : current,
    );
    push('已放弃这份初稿；它没有写进正式故事资料。', { tone: 'info' });
    navigate(`/story/${project.id}/explore`);
  }

  const sectionCounts = {
    world: draft.worldRules?.length || 0,
    characters: draft.characters?.length || 0,
    relationships: draft.relationships?.length || 0,
    outline: draft.outline?.chapters?.length || 0,
    notes: (draft.requirements?.length || 0) + (draft.openQuestions?.length || 0),
  };

  return (
    <div className="result-page setup-page">
      <FlowHeader stage={2} title={draft.title || '故事设定'} />

      <main className="container setup-shell">
        <div className="setup-topline">
          <Link to={`/story/${project.id}/explore`} className="inline-link">
            <ArrowLeft size={15} aria-hidden="true" />
            回到探索对话
          </Link>
          <span className="setup-topline-note">
            <Sparkles size={14} aria-hidden="true" />
            你正在检查一份 AI 初稿
          </span>
        </div>

        <header className="setup-heading">
          <div>
            <span className="eyebrow">STORY BIBLE · DRAFT</span>
            <h1>把故事世界的骨架，握在自己手里。</h1>
            <p>
              AI 已经把你们的对话收拢成一份初稿。它还不是正式设定——每一栏都可以改，
              只有你确认之后，后续创作才会使用它。
            </p>
          </div>
        </header>

        <div className="setup-layout">
          <aside className="setup-aside">
            <div className="setup-aside-card">
              <div className="setup-aside-status">
                <span className="draft-dot" aria-hidden="true" />
                尚未确认
              </div>
              <h2>初稿结构</h2>
              <nav className="setup-nav" aria-label="故事设定章节">
                {SECTIONS.map((section) => (
                  <button
                    type="button"
                    key={section.id}
                    className={activeSection === section.id ? 'active' : ''}
                    onClick={() => jumpTo(section.id)}
                  >
                    <span>{section.number}</span>
                    <span>{section.label}</span>
                    {sectionCounts[section.id] !== undefined && (
                      <em>{sectionCounts[section.id]}</em>
                    )}
                  </button>
                ))}
              </nav>
              <div className="setup-aside-note">
                <Info size={14} aria-hidden="true" />
                <p>
                  确认以后，你仍然可以在工作台里打开“故事资料”修改设定。
                  修改会从下一段生成开始生效，已经写好的正文不会被自动改动。
                </p>
              </div>
              <div className="setup-aside-actions">
                <button type="button" className="btn btn-primary" onClick={handleConfirm}>
                  <Check size={16} aria-hidden="true" />
                  确认设定，开始创作
                </button>
                <button
                  type="button"
                  className="inline-link danger-link"
                  onClick={() => setAbandonOpen(true)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  放弃这份初稿
                </button>
              </div>
            </div>
          </aside>

          <div className="setup-content">
            <div className="setup-banner">
              <AlertCircle size={16} aria-hidden="true" />
              <p>
                这是 AI 的初稿，不是最终答案。被拒绝或未确认的内容不会进入正文生成。
                请把每一栏改成你真正认可的样子。
              </p>
            </div>

            <section className="setup-section" id="setup-core">
              <div className="setup-section-heading">
                <span>{SECTIONS[0].number}</span>
                <div>
                  <h2>{SECTIONS[0].title}</h2>
                  <p>{SECTIONS[0].description}</p>
                </div>
              </div>
              <div className="setup-section-card">
                <CoreFields value={draft} onChange={updateDraft} />
                {titleError && (
                  <p className="form-error setup-inline-error" role="alert">
                    <AlertCircle size={14} aria-hidden="true" />
                    作品名称不能为空。
                  </p>
                )}
                <div className="field-tip">
                  <BookOpenCheck size={14} aria-hidden="true" />
                  <span>提示：一句话故事会帮助后续章节在生成时抓住故事的核心张力。</span>
                </div>
              </div>
            </section>

            <section className="setup-section" id="setup-world">
              <div className="setup-section-heading">
                <span>{SECTIONS[1].number}</span>
                <div>
                  <h2>{SECTIONS[1].title}</h2>
                  <p>{SECTIONS[1].description}</p>
                </div>
              </div>
              <div className="setup-section-card">
                <WorldFields value={draft} onChange={updateDraft} />
              </div>
            </section>

            <section className="setup-section" id="setup-characters">
              <div className="setup-section-heading">
                <span>{SECTIONS[2].number}</span>
                <div>
                  <h2>{SECTIONS[2].title}</h2>
                  <p>{SECTIONS[2].description}</p>
                </div>
              </div>
              <div className="setup-section-card">
                <CharacterFields value={draft} onChange={updateDraft} />
              </div>
            </section>

            <section className="setup-section" id="setup-relationships">
              <div className="setup-section-heading">
                <span>{SECTIONS[3].number}</span>
                <div>
                  <h2>{SECTIONS[3].title}</h2>
                  <p>{SECTIONS[3].description}</p>
                </div>
              </div>
              <div className="setup-section-card">
                <RelationshipFields value={draft} onChange={updateDraft} />
              </div>
            </section>

            <section className="setup-section" id="setup-outline">
              <div className="setup-section-heading">
                <span>{SECTIONS[4].number}</span>
                <div>
                  <h2>{SECTIONS[4].title}</h2>
                  <p>{SECTIONS[4].description}</p>
                </div>
              </div>
              <div className="setup-section-card">
                <OutlineFields value={draft} onChange={updateDraft} />
              </div>
            </section>

            <section className="setup-section" id="setup-notes">
              <div className="setup-section-heading">
                <span>{SECTIONS[5].number}</span>
                <div>
                  <h2>{SECTIONS[5].title}</h2>
                  <p>{SECTIONS[5].description}</p>
                </div>
              </div>
              <div className="setup-section-card">
                <NotesFields value={draft} onChange={updateDraft} />
              </div>
            </section>

            <div className="setup-bottom-actions">
              <Link to={`/story/${project.id}/explore`} className="btn btn-secondary">
                <ArrowLeft size={16} aria-hidden="true" />
                再聊几句
              </Link>
              <button type="button" className="btn btn-primary" onClick={handleConfirm}>
                <Check size={16} aria-hidden="true" />
                确认设定，进入创作
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {abandonOpen && (
        <Modal
          title="放弃这份初稿？"
          onClose={() => setAbandonOpen(false)}
          size="sm"
          footer={
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setAbandonOpen(false)}
              >
                继续修改
              </button>
              <button type="button" className="btn btn-danger" onClick={abandonDraft}>
                <Trash2 size={15} aria-hidden="true" />
                放弃初稿
              </button>
            </>
          }
        >
          <p className="modal-copy">
            这份初稿会被记录为“已排除的方向”，不会写入正式故事资料。你不用重新开始，
            可以回到对话里继续聊，也可以让 AI 换一个角度。
          </p>
        </Modal>
      )}

      {confirmOpen && (
        <Modal
          title="确认这份故事设定？"
          description="确认后，它就会成为后续章节创作使用的正式故事资料。"
          onClose={() => setConfirmOpen(false)}
          size="md"
          footer={
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmOpen(false)}
              >
                再检查一下
              </button>
              <button type="button" className="btn btn-primary" onClick={confirmStoryBible}>
                <Check size={16} aria-hidden="true" />
                确认，进入创作
              </button>
            </>
          }
        >
          <div className="confirm-summary">
            <h3>{draft.title}</h3>
            <p>{draft.logline || draft.synopsis}</p>
            <dl>
              <div>
                <dt>人物</dt>
                <dd>{draft.characters?.length || 0} 位</dd>
              </div>
              <div>
                <dt>世界规则</dt>
                <dd>{draft.worldRules?.length || 0} 条</dd>
              </div>
              <div>
                <dt>章节规划</dt>
                <dd>{draft.outline?.chapters?.length || 0} 章</dd>
              </div>
            </dl>
            <p className="confirm-note">
              确认后仍然可以回到“故事资料”修改。修改后的设定会用于后续章节生成。
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
