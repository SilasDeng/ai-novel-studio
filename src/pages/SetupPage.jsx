import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Info,
  LoaderCircle,
  MessageCircleQuestion,
  Sparkles,
} from 'lucide-react';
import BlueprintSummaryModal from '../components/BlueprintSummaryModal';
import EmptyState from '../components/EmptyState';
import FlowHeader from '../components/FlowHeader';
import FrameworkSectionFields from '../components/FrameworkFields';
import Modal from '../components/Modal';
import { useProjects } from '../contexts/ProjectContext';
import { useToast } from '../contexts/ToastContext';
import {
  buildBlueprintOverview,
  compileBlueprint,
  FRAMEWORK_GROUPS,
  FRAMEWORK_SECTIONS,
  getFrameworkProgress,
  getMissingRequirements,
  sectionById,
} from '../lib/framework';
import { checkWorksheetSection, isRemoteAI } from '../lib/aiService';
import { createChapter, nowIso, uid } from '../lib/project';

function MissingProject() {
  return (
    <div className="result-page">
      <FlowHeader stage={1} title="未找到作品" />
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

export default function SetupPage() {
  const { projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { getProject, updateProject } = useProjects();
  const { push } = useToast();
  const project = getProject(projectId);

  const [activeSection, setActiveSection] = useState(
    () => location.state?.section || 'card',
  );
  const [feedbackMap, setFeedbackMap] = useState({});
  const [checkingSection, setCheckingSection] = useState(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [missingOpen, setMissingOpen] = useState(false);

  const bible = project?.bible;
  const confirmed = bible?.status === 'confirmed';

  const progress = useMemo(
    () => (bible ? getFrameworkProgress(bible) : { filled: 0, total: 0, percent: 0, progress: {} }),
    [bible],
  );
  const missing = useMemo(() => (bible ? getMissingRequirements(bible) : []), [bible]);
  const overview = useMemo(
    () => (bible ? buildBlueprintOverview(bible) : null),
    [bible],
  );

  if (!project) return <MissingProject />;

  const section = sectionById(activeSection);
  const sectionProgress = progress.progress[activeSection];
  const sectionIndex = FRAMEWORK_SECTIONS.findIndex((item) => item.id === activeSection);
  const previousSection = FRAMEWORK_SECTIONS[sectionIndex - 1] || null;
  const nextSection = FRAMEWORK_SECTIONS[sectionIndex + 1] || null;
  const feedback = feedbackMap[activeSection];

  function updateBible(patch) {
    updateProject(project.id, (current) => {
      if (!current) return current;
      return {
        ...current,
        title: patch.title !== undefined ? patch.title || '未命名故事' : current.title,
        bible: { ...current.bible, ...patch },
      };
    });
    setFeedbackMap((current) => {
      if (!current[activeSection]) return current;
      const next = { ...current };
      delete next[activeSection];
      return next;
    });
  }

  function selectSection(sectionId) {
    setActiveSection(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function checkCurrentSection() {
    if (!section) return;
    const target = activeSection;
    setCheckingSection(target);
    try {
      const requiredMissing = getMissingRequirements(project.bible)
        .filter((item) => item.section === target)
        .map((item) => item.label);
      const result = await checkWorksheetSection({
        bible: project.bible,
        sectionId: target,
        requiredMissing,
      });
      setFeedbackMap((current) => ({
        ...current,
        [target]: result,
      }));
    } catch (error) {
      console.warn('检查这一格失败。', error);
      push(error?.message || '检查没有完成，请稍后再试。', { tone: 'error' });
    } finally {
      setCheckingSection((current) => (current === target ? null : current));
    }
  }

  function requestSummary() {
    setSummaryOpen(true);
  }

  function requestConfirm() {
    if (missing.length) {
      setMissingOpen(true);
      return;
    }
    setSummaryOpen(true);
  }

  function finishWorksheet() {
    const alreadyConfirmed = project.bible.status === 'confirmed';
    const compiled = compileBlueprint(project.bible);
    const title = compiled.title?.trim() || project.title || '未命名故事';

    updateProject(project.id, (current) => {
      if (!current) return current;
      if (alreadyConfirmed) {
        return {
          ...current,
          title,
          bible: compiled,
        };
      }
      const bibleToSave = { ...compiled, title, status: 'confirmed' };
      let chapters = current.chapters;
      if (!chapters.length) {
        chapters = [
          createChapter({
            number: 1,
            title: bibleToSave.outline?.chapters?.[0]?.title || '第一章',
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
        title,
        bible: bibleToSave,
        chapters,
        currentChapterId,
        assistantMessages: [
          ...current.assistantMessages,
          {
            id: uid('msg'),
            role: 'assistant',
            content:
              '故事骨架已确认。接下来写正文时，我会使用你写下的时间、地点、人物、起因、经过、结果与三条贯穿线。你可以让我续写第一章，也可以先自己写一段。',
            createdAt: nowIso(),
          },
        ],
      };
    });
    setSummaryOpen(false);
    push(
      alreadyConfirmed ? '故事骨架已更新，正在返回工作台。' : '故事骨架已确认，可以开始写第一章了。',
      { tone: 'success' },
    );
    navigate(`/story/${project.id}/write`);
  }

  function jumpToMissing(item) {
    setMissingOpen(false);
    selectSection(item.section);
  }

  return (
    <div className="result-page worksheet-page">
      <FlowHeader stage={1} title={bible.title || project.title || '未命名故事'} />

      <main className="container worksheet-shell">
        <div className="worksheet-topline">
          <Link to="/works" className="inline-link">
            <ArrowLeft size={15} aria-hidden="true" />
            我的作品
          </Link>
          <span className="worksheet-topline-note">
            {confirmed ? '已确认故事骨架 · 修改即时生效' : '六格工作纸 · 尚未确认'}
          </span>
        </div>

        <header className="worksheet-heading">
          <div>
            <span className="eyebrow">STORY WORKSHEET</span>
            <h1>把故事拆成你能回答的问题。</h1>
            <p>
              AI 把小说拆成时间、地点、人物、起因、经过、结果六格，再用主题、叙事、语言三条线贯穿。
              每个问题都由你亲手回答，系统只负责追问、检查与整理。
            </p>
          </div>
          <div className="worksheet-heading-progress">
            <div>
              <span>核心问题进度</span>
              <strong>
                {progress.filled} / {progress.total}
              </strong>
            </div>
            <div className="worksheet-progress-track" aria-hidden="true">
              <i style={{ width: `${progress.percent}%` }} />
            </div>
            <small>{progress.percent}% · 带 * 的是确认前必答项</small>
          </div>
        </header>

        {confirmed && (
          <div className="worksheet-confirmed-banner">
            <CheckCircle2 size={16} aria-hidden="true" />
            <p>
              你正在修改已经确认的故事骨架。这里的改动会自动保存，并从下一段生成开始生效；
              已经写好的正文不会被自动改写。
            </p>
          </div>
        )}

        <div className="worksheet-layout">
          <aside className="worksheet-nav-card">
            <div className="worksheet-nav-title">
              <span className="eyebrow">WORKSHEET</span>
              <strong>故事拆解</strong>
            </div>
            {FRAMEWORK_GROUPS.map((group) => (
              <div className="worksheet-nav-group" key={group.id}>
                {group.id !== 'card' && (
                  <span className="worksheet-nav-group-label">{group.label}</span>
                )}
                <nav aria-label={group.label}>
                  {group.sections.map((sectionId) => {
                    const item = sectionById(sectionId);
                    const itemProgress = progress.progress[sectionId];
                    return (
                      <button
                        type="button"
                        key={sectionId}
                        data-section={sectionId}
                        className={`worksheet-nav-item ${activeSection === sectionId ? 'active' : ''}`}
                        onClick={() => selectSection(sectionId)}
                        aria-current={activeSection === sectionId ? 'step' : undefined}
                      >
                        <span className="worksheet-nav-number">{item.number}</span>
                        <span className="worksheet-nav-label">{item.navLabel}</span>
                        <span
                          className={`worksheet-nav-status ${itemProgress?.complete ? 'complete' : ''}`}
                        >
                          {itemProgress?.complete ? (
                            <Check size={13} aria-label="核心内容已填写" />
                          ) : (
                            `${itemProgress?.filled || 0}/${itemProgress?.total || 0}`
                          )}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            ))}
            <div className="worksheet-nav-note">
              <MessageCircleQuestion size={15} aria-hidden="true" />
              <p>右上角 AI 会追问缺口，但不会替你选答案或填内容。</p>
            </div>
          </aside>

          <section className="worksheet-content">
            <div className="worksheet-section-heading">
              <span className="worksheet-section-number">{section.number}</span>
              <div>
                <h2>{section.title}</h2>
                <p>{section.description}</p>
              </div>
            </div>

            <div className="worksheet-question-card">
              <span>这一格的核心问题</span>
              <p>{section.coreQuestion}</p>
            </div>

            <div className="worksheet-section-card">
              <FrameworkSectionFields
                sectionId={section.id}
                value={bible}
                onChange={updateBible}
              />
            </div>

            <div className="worksheet-section-footnote">
              <Info size={14} aria-hidden="true" />
              六格可以跳着写，不需要从头按顺序完成。带 * 的必答项写完后，才能确认故事骨架。
              {sectionProgress?.complete && (
                <span className="worksheet-section-done">
                  <Check size={13} aria-hidden="true" />
                  这一格的核心内容已填写
                </span>
              )}
            </div>

            <div className="worksheet-bottom-bar">
              <div className="worksheet-step-nav">
                <button
                  type="button"
                  className="btn btn-secondary btn-small"
                  disabled={!previousSection}
                  onClick={() => previousSection && selectSection(previousSection.id)}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  {previousSection ? previousSection.navLabel : '已到第一格'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-small"
                  disabled={!nextSection}
                  onClick={() => nextSection && selectSection(nextSection.id)}
                >
                  {nextSection ? nextSection.navLabel : '已到最后一格'}
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="worksheet-final-actions">
                <button type="button" className="btn btn-secondary btn-small" onClick={requestSummary}>
                  <Sparkles size={14} aria-hidden="true" />
                  整理成故事纲要
                </button>
                {confirmed ? (
                  <button type="button" className="btn btn-primary btn-small" onClick={finishWorksheet}>
                    返回创作工作台
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary btn-small" onClick={requestConfirm}>
                    <Check size={15} aria-hidden="true" />
                    确认拆解，进入创作
                  </button>
                )}
              </div>
            </div>
          </section>

          <aside className="worksheet-ai">
            <div className="worksheet-ai-card">
              <header className="worksheet-ai-head">
                <div>
                  <span className="eyebrow">AI QUESTIONS</span>
                  <h2>只问，不代写</h2>
                </div>
                <span className={`demo-mode-badge${isRemoteAI ? ' live' : ''}`}>
                  {isRemoteAI ? 'Kimi 实时' : '演示'}
                </span>
              </header>
              <p className="worksheet-ai-intro">
                我不会给你 A/B/C 选项。你写下自己的想法，我只负责复述、追问、
                指出缺口和前后矛盾。
              </p>

              <div className="worksheet-ai-question">
                <span>当前这一格</span>
                <strong>{section.navLabel}</strong>
                <p>{section.coreQuestion}</p>
              </div>

              <button
                type="button"
                className="btn btn-secondary worksheet-ai-check"
                onClick={checkCurrentSection}
                disabled={checkingSection === activeSection}
              >
                {checkingSection === activeSection ? (
                  <LoaderCircle size={15} className="spin" aria-hidden="true" />
                ) : (
                  <Sparkles size={15} aria-hidden="true" />
                )}
                {checkingSection === activeSection
                  ? '正在检查这一格…'
                  : feedback
                    ? '重新检查这一格'
                    : '检查这一格'}
              </button>

              {feedback ? (
                <div className={`worksheet-ai-feedback ${feedback.tone}`}>
                  <div className="worksheet-ai-feedback-head">
                    <MessageCircleQuestion size={15} aria-hidden="true" />
                    <span>检查结果</span>
                  </div>
                  <p>{feedback.summary}</p>
                  <div className="worksheet-ai-followup">
                    <span>接下来可以问自己</span>
                    <p>{feedback.question}</p>
                  </div>
                </div>
              ) : (
                <div className="worksheet-ai-empty">
                  写完这一格后，点“检查这一格”。我会先告诉你缺了什么，再追问一个具体问题。
                </div>
              )}

              <div className="worksheet-ai-summary">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={requestSummary}
                >
                  <Sparkles size={15} aria-hidden="true" />
                  整理成故事纲要
                </button>
                <small>只整理你已经写下的内容，不添加新设定。</small>
              </div>
            </div>

            <blockquote className="worksheet-ai-quote">
              “不是你被动选择，而是你在框架里把自己的想法写清楚。”
            </blockquote>
          </aside>
        </div>
      </main>

      {missingOpen && (
        <Modal
          title="先把核心问题写完整"
          description="这些是确认故事骨架前必须写下的内容。你可以先补其中最想写的一项，其他可以稍后再来。"
          size="md"
          onClose={() => setMissingOpen(false)}
          footer={
            <button type="button" className="btn btn-secondary" onClick={() => setMissingOpen(false)}>
              继续填写
            </button>
          }
        >
          <ul className="missing-list">
            {missing.map((item) => (
              <li key={`${item.section}-${item.label}`}>
                <button type="button" onClick={() => jumpToMissing(item)}>
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.message}</small>
                  </span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </Modal>
      )}

      {summaryOpen && overview && (
        <BlueprintSummaryModal
          overview={overview}
          confirmed={confirmed}
          onClose={() => setSummaryOpen(false)}
          onConfirm={finishWorksheet}
        />
      )}
    </div>
  );
}
