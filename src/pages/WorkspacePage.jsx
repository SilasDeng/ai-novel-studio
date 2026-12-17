import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  Bot,
  Check,
  Circle,
  Clock3,
  History,
  LibraryBig,
  LoaderCircle,
  Menu,
  MessageSquareText,
  BookOpenText,
  PenLine,
  RefreshCw,
  Sparkles,
  Square,
  WandSparkles,
  X,
} from 'lucide-react';
import AutoTextarea from '../components/AutoTextarea';
import Brand from '../components/Brand';
import HistoryModal from '../components/HistoryModal';
import MessageBubble from '../components/MessageBubble';
import RewriteModal from '../components/RewriteModal';
import SaveIndicator from '../components/SaveIndicator';
import StorySidebar from '../components/StorySidebar';
import { useProjects } from '../contexts/ProjectContext';
import { useToast } from '../contexts/ToastContext';
import {
  extractStoryUpdates,
  suggestedChapterTitle,
  summarizeChapter,
} from '../lib/aiDemo';
import {
  generateChapterSummary,
  isRemoteAI,
  requestChapterRewrite,
  streamChapterText,
} from '../lib/aiService';
import {
  countCharacters,
  createChapter,
  getProjectPath,
  nowIso,
  uid,
} from '../lib/project';

function mergeChapterMemory(storyState, chapter, updates) {
  const existingEvents = Array.isArray(storyState?.keyEvents)
    ? storyState.keyEvents.filter((event) => event.chapter !== chapter.number)
    : [];
  return {
    ...(storyState || {}),
    keyEvents: [
      ...existingEvents,
      { chapter: chapter.number, event: updates.keyEvent },
    ],
  };
}

function MissingProject() {
  return (
    <div className="result-page">
      <main className="container page-shell">
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">
            <AlertCircle size={24} />
          </span>
          <h3>这部作品没有找到</h3>
          <p>它可能已经被删除，或者这个浏览器里还没有保存过它。</p>
          <Link to="/works" className="btn btn-primary">
            返回我的作品
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function WorkspacePage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { getProject, updateProject } = useProjects();
  const { push } = useToast();
  const project = getProject(projectId);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [rewriteOpen, setRewriteOpen] = useState(false);
  const [rewriteInstruction, setRewriteInstruction] = useState('');
  const [rewritePreview, setRewritePreview] = useState('');
  const [rewriteLoading, setRewriteLoading] = useState(false);
  const [rewriteError, setRewriteError] = useState('');
  const [mobilePanel, setMobilePanel] = useState(null);
  const [assistantInput, setAssistantInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationPhase, setGenerationPhase] = useState('idle');
  const [summarizing, setSummarizing] = useState(false);
  const [streamError, setStreamError] = useState('');

  const abortRef = useRef(null);
  const generatingRef = useRef(false);
  const textareaRef = useRef(null);
  const editorScrollRef = useRef(null);
  const assistantScrollRef = useRef(null);

  const chapters = project?.chapters || [];
  const currentChapter =
    chapters.find((chapter) => chapter.id === project?.currentChapterId) ||
    chapters[0] ||
    null;
  const busy = isGenerating || summarizing;
  const wordCount = countCharacters(currentChapter?.content || '');

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = 'auto';
    node.style.height = `${Math.max(node.scrollHeight, 480)}px`;
  }, [currentChapter?.id, currentChapter?.content]);

  useEffect(() => {
    if (!isGenerating) return;
    const node = editorScrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [currentChapter?.content, isGenerating]);

  useEffect(() => {
    const node = assistantScrollRef.current;
    if (node) node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }, [
    project?.assistantMessages?.length,
    isGenerating,
    summarizing,
    project?.currentChapterId,
  ]);

  if (!project) return <MissingProject />;

  if (project.bible?.status !== 'confirmed') {
    return <Navigate to={getProjectPath(project)} replace />;
  }

  function addAssistantMessage(content, role = 'assistant') {
    updateProject(project.id, (current) =>
      current
        ? {
            ...current,
            assistantMessages: [
              ...current.assistantMessages,
              { id: uid('msg'), role, content, createdAt: nowIso() },
            ],
          }
        : current,
    );
  }

  function updateChapter(chapterId, updater) {
    updateProject(project.id, (current) =>
      current
        ? {
            ...current,
            chapters: current.chapters.map((chapter) =>
              chapter.id === chapterId ? updater(chapter) : chapter,
            ),
          }
        : current,
    );
  }

  function handleSelectChapter(chapterId) {
    if (isGenerating) return;
    updateProject(project.id, (current) =>
      current ? { ...current, currentChapterId: chapterId } : current,
    );
    setMobilePanel(null);
  }

  function handleAddChapter() {
    if (isGenerating) return;
    updateProject(project.id, (current) => {
      if (!current) return current;
      const nextNumber =
        Math.max(0, ...current.chapters.map((chapter) => chapter.number || 0)) + 1;
      const planned = current.bible.outline?.chapters?.[nextNumber - 1];
      const chapter = createChapter({
        number: nextNumber,
        title: planned?.title || `第 ${nextNumber} 章`,
      });
      return {
        ...current,
        chapters: [...current.chapters, chapter],
        currentChapterId: chapter.id,
      };
    });
    setMobilePanel(null);
    push('新章节已创建，可以开始写了。', { tone: 'success', duration: 2000 });
  }

  function handleTitleChange(value) {
    if (!currentChapter || isGenerating) return;
    updateChapter(currentChapter.id, (chapter) => ({
      ...chapter,
      title: value,
      updatedAt: nowIso(),
    }));
  }

  function handleContentChange(value) {
    if (!currentChapter || isGenerating) return;
    updateChapter(currentChapter.id, (chapter) => ({
      ...chapter,
      content: value,
      status: 'draft',
      updatedAt: nowIso(),
    }));
  }

  function openRewrite(instruction = '') {
    if (!currentChapter || !currentChapter.content.trim()) {
      push('先写一点正文，再让 AI 改写。', { tone: 'info' });
      return;
    }
    setRewriteInstruction(instruction);
    setRewritePreview('');
    setRewriteError('');
    setRewriteOpen(true);
  }

  function closeRewrite() {
    if (rewriteLoading) return;
    setRewriteOpen(false);
    setRewritePreview('');
    setRewriteError('');
    setRewriteInstruction('');
  }

  function handleRewriteInstructionChange(value) {
    setRewriteInstruction(value);
    if (rewritePreview) setRewritePreview('');
  }

  async function handleRequestRewrite() {
    if (!currentChapter) return;
    setRewriteLoading(true);
    setRewriteError('');
    try {
      const preview = await requestChapterRewrite({
        project,
        chapter: currentChapter,
        instruction: rewriteInstruction,
      });
      setRewritePreview(preview);
    } catch (error) {
      console.warn('生成改写预览失败。', error);
      setRewriteError('改写预览没有生成成功。原文没有被改动，可以再试一次。');
      push('生成改写预览失败，请稍后重试。', { tone: 'error' });
    } finally {
      setRewriteLoading(false);
    }
  }

  function handleApplyRewrite() {
    if (!currentChapter || !rewritePreview) return;
    const sourceContent = currentChapter.content;
    const preview = rewritePreview;
    updateProject(project.id, (current) => {
      if (!current) return current;
      const chapter = current.chapters.find((item) => item.id === currentChapter.id);
      if (!chapter || chapter.content !== sourceContent) return current;
      const rewritten = {
        ...chapter,
        versions: [
          ...(chapter.versions || []),
          {
            id: uid('ver'),
            content: chapter.content,
            label: '改写前',
            createdAt: nowIso(),
          },
        ],
        content: preview,
        summary: summarizeChapter({ ...chapter, content: preview }, current),
        status: 'draft',
        updatedAt: nowIso(),
      };
      const updates = extractStoryUpdates({ chapter: rewritten, project: current });
      return {
        ...current,
        chapters: current.chapters.map((item) =>
          item.id === rewritten.id ? rewritten : item,
        ),
        storyState: mergeChapterMemory(current.storyState, rewritten, updates),
        assistantMessages: [
          ...current.assistantMessages,
          {
            id: uid('msg'),
            role: 'assistant',
            content:
              '改写已应用。改写前的正文已保存到“版本历史”，本章摘要也已重新整理。你可以随时回退。',
            createdAt: nowIso(),
          },
        ],
      };
    });
    setRewriteOpen(false);
    setRewritePreview('');
    setRewriteInstruction('');
    push('改写已应用，原文已保留在版本历史中。', {
      tone: 'success',
      duration: 3600,
    });
  }

  function handleRestoreVersion(version) {
    if (!currentChapter) return;
    updateProject(project.id, (current) => {
      if (!current) return current;
      const chapter = current.chapters.find((item) => item.id === currentChapter.id);
      if (!chapter) return current;
      const restored = {
        ...chapter,
        versions: [
          ...(chapter.versions || []),
          {
            id: uid('ver'),
            content: chapter.content,
            label: '恢复前版本',
            createdAt: nowIso(),
          },
        ],
        content: version.content,
        summary: summarizeChapter({ ...chapter, content: version.content }, current),
        status: 'draft',
        updatedAt: nowIso(),
      };
      const updates = extractStoryUpdates({ chapter: restored, project: current });
      return {
        ...current,
        chapters: current.chapters.map((item) =>
          item.id === restored.id ? restored : item,
        ),
        storyState: mergeChapterMemory(current.storyState, restored, updates),
        assistantMessages: [
          ...current.assistantMessages,
          {
            id: uid('msg'),
            role: 'assistant',
            content: '已把正文恢复到你选择的历史版本；恢复前的正文也保留在版本历史里了。',
            createdAt: nowIso(),
          },
        ],
      };
    });
    setHistoryOpen(false);
    push('已恢复历史版本，当前正文也保存了一份。', { tone: 'success' });
  }

  async function handleGenerateSummary({ fromChat = false } = {}) {
    if (!currentChapter) return;
    if (!currentChapter.content.trim()) {
      push('这一章还没有正文，先写一点内容再整理摘要。', { tone: 'info' });
      return;
    }
    if (summarizing || isGenerating) return;
    setSummarizing(true);
    try {
      const summary = await generateChapterSummary({
        chapter: currentChapter,
        project,
      });
      updateProject(project.id, (current) => {
        if (!current) return current;
        const chapter = current.chapters.find((item) => item.id === currentChapter.id);
        if (!chapter) return current;
        const updated = { ...chapter, summary, updatedAt: nowIso() };
        const updates = extractStoryUpdates({ chapter: updated, project: current });
        return {
          ...current,
          chapters: current.chapters.map((item) =>
            item.id === updated.id ? updated : item,
          ),
          storyState: mergeChapterMemory(current.storyState, updated, updates),
          assistantMessages: fromChat
            ? [
                ...current.assistantMessages,
                {
                  id: uid('msg'),
                  role: 'assistant',
                  content:
                    '本章摘要已更新，并写入了故事状态。下一章生成时会读取它。之后的正文改动不会自动改写摘要，你可以随时让我重新整理。',
                  createdAt: nowIso(),
                },
              ]
            : current.assistantMessages,
        };
      });
      if (!fromChat) push('本章摘要已更新。', { tone: 'success' });
    } catch (error) {
      console.warn('生成摘要失败。', error);
      push('整理摘要失败，正文没有被改动。', { tone: 'error' });
    } finally {
      setSummarizing(false);
    }
  }

  async function runGeneration(instruction = '', { fromChat = false } = {}) {
    if (!currentChapter || generatingRef.current) return;
    generatingRef.current = true;
    abortRef.current = null;
    setStreamError('');
    setIsGenerating(true);
    setGenerationPhase('writing');

    const chapterId = currentChapter.id;
    const baseContent = currentChapter.content || '';
    const separator = baseContent.trim() ? '\n\n' : '';
    const continuing = Boolean(baseContent.trim());
    const oldTitle = currentChapter.title || '';
    const defaultTitle = !oldTitle.trim() || /^第\s*\d+\s*章$/.test(oldTitle.trim());
    const nextTitle = defaultTitle ? suggestedChapterTitle(project, currentChapter) : oldTitle;
    if (defaultTitle && nextTitle !== oldTitle) {
      updateChapter(chapterId, (chapter) => ({ ...chapter, title: nextTitle }));
    }

    const controller = new AbortController();
    abortRef.current = controller;
    let added = '';

    try {
      const chapterForContext = { ...currentChapter, content: baseContent };
      for await (const chunk of streamChapterText({
        project,
        chapter: chapterForContext,
        instruction,
        signal: controller.signal,
      })) {
        added += chunk;
        updateChapter(chapterId, (chapter) => ({
          ...chapter,
          content: baseContent + separator + added,
          updatedAt: nowIso(),
        }));
      }

      if (controller.signal.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }

      abortRef.current = null;
      setGenerationPhase('memory');
      const finalContent = baseContent + separator + added;
      let summary = '';
      let summaryFailed = false;
      try {
        summary = await generateChapterSummary({
          chapter: { ...currentChapter, content: finalContent },
          project,
        });
      } catch (summaryError) {
        console.warn('自动整理摘要失败，保留正文并使用本地摘要兜底。', summaryError);
        summaryFailed = true;
        summary = summarizeChapter({ ...currentChapter, content: finalContent }, project);
      }
      const previousMemories = project.chapters.filter(
        (chapter) => chapter.id !== chapterId && chapter.number < currentChapter.number,
      ).length;

      updateProject(project.id, (current) => {
        if (!current) return current;
        const chapter = current.chapters.find((item) => item.id === chapterId);
        if (!chapter) return current;
        const updated = {
          ...chapter,
          title: defaultTitle ? nextTitle : chapter.title,
          content: finalContent,
          summary,
          status: 'complete',
          updatedAt: nowIso(),
        };
        const updates = extractStoryUpdates({ chapter: updated, project: current });
        const memoryText = previousMemories
          ? `写作时参考了前 ${previousMemories} 章的摘要与当前故事资料。`
          : '写作时使用了当前故事资料。';
        return {
          ...current,
          chapters: current.chapters.map((item) =>
            item.id === updated.id ? updated : item,
          ),
          storyState: mergeChapterMemory(current.storyState, updated, updates),
          assistantMessages: [
            ...current.assistantMessages,
            {
              id: uid('msg'),
              role: 'assistant',
              content: `${continuing ? '我接着写了一段。' : '我根据当前故事设定写出了这一章的初稿。'}${memoryText}${
                summaryFailed
                  ? '正文已经保存，但这次自动摘要没有完成，先用本地摘要兜底；稍后可以再点“重新整理”。'
                  : '本章摘要已经重新整理。'
              }已写下的内容都可以直接修改；如果不满意，可以让我改写。`,
              createdAt: nowIso(),
            },
          ],
        };
      });
      setGenerationPhase('idle');
      push(
        summaryFailed
          ? '正文已保存，自动摘要暂未完成。'
          : continuing
            ? '续写已保存，本章摘要已更新。'
            : '章节已生成并保存。',
        {
          tone: summaryFailed ? 'info' : 'success',
          duration: 3600,
        },
      );
    } catch (error) {
      if (error?.name === 'AbortError') {
        setStreamError('');
        addAssistantMessage(
          '已停止生成，已经写下的内容都保留在当前章节里。你可以接着改，也可以让我重新续写。',
        );
        push('已停止生成，已生成的内容已保留。', { tone: 'info' });
      } else {
        console.warn('生成章节失败。', error);
        setStreamError('本次生成没有完成，已生成的内容仍然保留。可以再次发起续写，原文不会丢失。');
        addAssistantMessage(
          '这次生成没有完成。已经写下的内容仍在章节里，你可以直接编辑，或者再让我继续写。',
        );
        push('生成失败，已有正文未受影响。', { tone: 'error' });
      }
    } finally {
      generatingRef.current = false;
      abortRef.current = null;
      setIsGenerating(false);
      setGenerationPhase('idle');
    }
  }

  function handleStopGeneration() {
    if (abortRef.current) {
      abortRef.current.abort();
      push('正在停止生成…', { tone: 'info', duration: 1500 });
    }
  }

  async function sendAssistantInstruction(text) {
    const instruction = text.trim();
    if (!instruction || !currentChapter) return;
    if (isGenerating || summarizing) return;
    addAssistantMessage(instruction, 'user');
    setAssistantInput('');
    setMobilePanel(null);

    if (/摘要|总结/.test(instruction)) {
      if (!currentChapter.content.trim()) {
        addAssistantMessage('这一章还没有正文。先写一点内容，或者让我写下一段，再整理摘要。');
        return;
      }
      await handleGenerateSummary({ fromChat: true });
      return;
    }

    if (
      /改写|重写|润色|调整语气|压缩|扩写|精简/.test(instruction) &&
      currentChapter.content.trim()
    ) {
      addAssistantMessage('我先准备一份改写预览，不会直接覆盖原文。');
      openRewrite(instruction);
      return;
    }

    await runGeneration(instruction, { fromChat: true });
  }

  function handleAssistantSubmit(event) {
    event.preventDefault();
    if (busy) return;
    sendAssistantInstruction(assistantInput);
  }

  function handleAssistantKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!busy) sendAssistantInstruction(assistantInput);
    }
  }

  const primaryGenerateLabel = currentChapter?.content?.trim()
    ? 'AI 续写'
    : currentChapter?.number === 1
      ? 'AI 生成第一章'
      : 'AI 生成这一章';
  const quickActions = [
    currentChapter?.content?.trim()
      ? '写下一段'
      : currentChapter?.number === 1
        ? '生成第一章'
        : '生成这一章',
    '让节奏更舒缓',
    '整理本章摘要',
    '改写这一章',
  ];

  return (
    <div className="workspace">
      <header className="workspace-header">
        <div className="workspace-header-left">
          <button
            type="button"
            className="icon-button workspace-panel-toggle"
            onClick={() => setMobilePanel('story')}
            aria-label="打开故事资料"
          >
            <Menu size={19} />
          </button>
          <Brand compact />
          <span className="workspace-title-divider" aria-hidden="true" />
          <div className="workspace-title">
            <strong>{project.title}</strong>
            <span>
              {currentChapter
                ? `第 ${currentChapter.number} 章 · ${currentChapter.title || '未命名章节'}`
                : '还没有章节'}
            </span>
          </div>
        </div>

        <div className="workspace-header-right">
          <span className="workspace-save">
            <SaveIndicator label="已保存" />
          </span>
          <button
            type="button"
            className="workspace-tool-button workspace-story-button"
            onClick={() => setMobilePanel('story')}
          >
            <BookOpenText size={15} aria-hidden="true" />
            故事资料
          </button>
          <button
            type="button"
            className="workspace-tool-button workspace-assistant-button"
            onClick={() => setMobilePanel('assistant')}
          >
            <MessageSquareText size={15} aria-hidden="true" />
            AI 助手
          </button>
          <Link to="/works" className="workspace-tool-button">
            <LibraryBig size={15} aria-hidden="true" />
            作品
          </Link>
        </div>
      </header>

      <div className="workspace-body">
        <button
          type="button"
          className={`drawer-backdrop ${mobilePanel ? 'show' : ''}`}
          aria-label="关闭侧栏"
          onClick={() => setMobilePanel(null)}
        />

        <aside
          className={`story-sidebar ${mobilePanel === 'story' ? 'mobile-open' : ''}`}
        >
          <StorySidebar
            project={project}
            currentChapterId={currentChapter?.id}
            onSelectChapter={handleSelectChapter}
            onAddChapter={handleAddChapter}
            onOpenWorksheet={() => navigate(`/story/${project.id}/setup`)}
            onOpenWorksheetSection={(sectionId) =>
              navigate(`/story/${project.id}/setup`, { state: { section: sectionId } })
            }
            onClose={() => setMobilePanel(null)}
            disabled={isGenerating}
          />
        </aside>

        <section className="editor-panel">
          {currentChapter ? (
            <>
              <header className="editor-head">
                <div className="editor-title-block">
                  <span className="editor-kicker">
                    第 {currentChapter.number} 章
                    <span className={`chapter-status ${currentChapter.status === 'complete' ? 'complete' : ''}`}>
                      {currentChapter.status === 'complete' ? '已完稿' : '草稿'}
                    </span>
                  </span>
                  <label htmlFor="chapter-title" className="sr-only">
                    章节标题
                  </label>
                  <input
                    id="chapter-title"
                    className="chapter-title-input"
                    value={currentChapter.title}
                    onChange={(event) => handleTitleChange(event.target.value)}
                    placeholder={`第 ${currentChapter.number} 章`}
                    disabled={isGenerating}
                    maxLength={80}
                  />
                </div>
                <div className="editor-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() => openRewrite('')}
                    disabled={busy || !currentChapter.content.trim()}
                  >
                    <WandSparkles size={15} aria-hidden="true" />
                    改写
                  </button>
                  <button
                    type="button"
                    className={`btn btn-small ${currentChapter.content.trim() ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => runGeneration('')}
                    disabled={busy}
                  >
                    {currentChapter.content.trim() ? (
                      <PenLine size={15} aria-hidden="true" />
                    ) : (
                      <Sparkles size={15} aria-hidden="true" />
                    )}
                    {primaryGenerateLabel}
                  </button>
                  <button
                    type="button"
                    className="icon-button bordered"
                    onClick={() => setHistoryOpen(true)}
                    aria-label="查看历史版本"
                    title="历史版本"
                  >
                    <History size={17} />
                  </button>
                </div>
              </header>

              <div className="editor-status-row">
                <span>{wordCount.toLocaleString('zh-CN')} 字</span>
                <span className="editor-status-sep" aria-hidden="true">
                  ·
                </span>
                <span>
                  <Circle size={6} fill="currentColor" aria-hidden="true" /> 本地自动保存
                </span>
                {currentChapter.summary ? (
                  <span className="editor-memory-ready">
                    <Check size={12} aria-hidden="true" />
                    摘要已就绪
                  </span>
                ) : (
                  <span className="editor-memory-pending">摘要待整理</span>
                )}
              </div>

              <div className="editor-scroll" ref={editorScrollRef}>
                <div className="editor-paper">
                  {streamError && (
                    <div className="stream-error" role="alert">
                      <AlertTriangle size={16} aria-hidden="true" />
                      <p>{streamError}</p>
                      <button type="button" className="inline-link small" onClick={() => setStreamError('')}>
                        收起
                      </button>
                    </div>
                  )}

                  {!currentChapter.content.trim() && !isGenerating && (
                    <div className="empty-chapter-hint">
                      <Sparkles size={17} aria-hidden="true" />
                      <p>
                        这一章还空着。写下一句话，或者点右上角“AI 生成这一章”，
                        让故事从这个念头开始长出来。
                      </p>
                    </div>
                  )}

                  <label htmlFor="chapter-content" className="sr-only">
                    章节正文
                  </label>
                  <textarea
                    id="chapter-content"
                    ref={textareaRef}
                    className="chapter-textarea"
                    value={currentChapter.content}
                    onChange={(event) => handleContentChange(event.target.value)}
                    placeholder="从这里开始写第一句……"
                    disabled={isGenerating}
                    spellCheck="false"
                  />

                  <div className="editor-end-mark" aria-hidden="true">
                    <span />
                    <i>叙</i>
                    <span />
                  </div>

                  <section className="chapter-memory-card">
                    <header>
                      <div>
                        <span className="eyebrow">CHAPTER MEMORY</span>
                        <h3>本章摘要</h3>
                      </div>
                      <button
                        type="button"
                        className="inline-link small"
                        onClick={() => handleGenerateSummary()}
                        disabled={busy || !currentChapter.content.trim()}
                      >
                        {summarizing ? (
                          <LoaderCircle size={14} className="spin" aria-hidden="true" />
                        ) : (
                          <RefreshCw size={14} aria-hidden="true" />
                        )}
                        {summarizing
                          ? '正在整理…'
                          : currentChapter.summary
                            ? '重新整理'
                            : '生成摘要'}
                      </button>
                    </header>
                    <p className={currentChapter.summary ? '' : 'is-empty'}>
                      {currentChapter.summary ||
                        (currentChapter.content.trim()
                          ? '还没有摘要。整理后，后续章节会把它作为记忆使用。'
                          : '正文生成后，会自动在这里留下摘要、出场人物与关键事件。')}
                    </p>
                    <footer>
                      <Clock3 size={13} aria-hidden="true" />
                      摘要会写入故事状态，并在后续章节生成时按需读取；改动正文后请记得重新整理。
                    </footer>
                  </section>
                </div>
              </div>

              {isGenerating && (
                <div className="stream-banner" role="status">
                  <span className="stream-banner-copy">
                    <LoaderCircle size={15} className="spin" aria-hidden="true" />
                    {generationPhase === 'memory'
                      ? 'AI 正在整理本章摘要与连续性线索…'
                      : 'AI 正在续写本章…'}
                  </span>
                  {generationPhase === 'writing' && (
                    <button type="button" className="btn btn-secondary btn-small" onClick={handleStopGeneration}>
                      <Square size={13} aria-hidden="true" />
                      停止生成
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="editor-empty">
              <span className="empty-state-icon" aria-hidden="true">
                <PenLine size={24} />
              </span>
              <h2>故事资料已经准备好了。</h2>
              <p>先创建第一章，再开始写下第一句话。</p>
              <button type="button" className="btn btn-primary" onClick={handleAddChapter}>
                新建第一章
              </button>
            </div>
          )}
        </section>

        <aside
          className={`assistant-panel ${mobilePanel === 'assistant' ? 'mobile-open' : ''}`}
        >
          <header className="assistant-head">
            <div>
              <span className="eyebrow">WRITING PARTNER</span>
              <h2>创作助手</h2>
            </div>
            <span className={`demo-mode-badge${isRemoteAI ? ' live' : ''}`}>
              <Bot size={13} aria-hidden="true" />
              {isRemoteAI ? 'Kimi 实时' : '演示模式'}
            </span>
            <button
              type="button"
              className="icon-button assistant-close"
              onClick={() => setMobilePanel(null)}
              aria-label="关闭 AI 助手"
            >
              <X size={18} />
            </button>
          </header>

          {currentChapter && (
            <div className="assistant-context">
              <span>正在协作</span>
              <strong>
                第 {currentChapter.number} 章 · {currentChapter.title || '未命名章节'}
              </strong>
            </div>
          )}

          <div className="assistant-scroll" ref={assistantScrollRef}>
            {(!project.assistantMessages || project.assistantMessages.length === 0) && (
              <MessageBubble>
                我先看了一遍故事资料。
                可以让我写下一段、改写这一章，或者整理本章摘要。
                你也可以直接告诉我：接下来想看到什么。
              </MessageBubble>
            )}
            {(project.assistantMessages || []).map((message) => (
              <MessageBubble
                key={message.id}
                role={message.role}
                label={message.role === 'user' ? '你' : '叙芽'}
              >
                {message.content}
              </MessageBubble>
            ))}
            {busy && (
              <div className="assistant-working" role="status">
                <LoaderCircle size={14} className="spin" aria-hidden="true" />
                {isGenerating
                  ? generationPhase === 'memory'
                    ? '整理摘要中…'
                    : '正在续写正文…'
                  : '整理摘要中…'}
              </div>
            )}
          </div>

          <div className="assistant-composer">
            <div className="assistant-quick-actions">
              {quickActions.map((action) => (
                <button
                  type="button"
                  key={action}
                  className="reply-chip"
                  onClick={() => sendAssistantInstruction(action)}
                  disabled={busy || !currentChapter}
                >
                  {action}
                </button>
              ))}
            </div>
            <form className="composer-form" onSubmit={handleAssistantSubmit}>
              <label htmlFor="assistant-input" className="sr-only">
                告诉 AI 你想怎么写
              </label>
              <AutoTextarea
                id="assistant-input"
                value={assistantInput}
                onChange={(event) => setAssistantInput(event.target.value)}
                onKeyDown={handleAssistantKeyDown}
                maxLength={500}
                minHeight={46}
                maxHeight={140}
                placeholder={
                  busy ? 'AI 正在处理，稍等一下…' : '告诉 AI 你想怎么写，或者让它改写、整理摘要…'
                }
                disabled={busy}
              />
              <button
                type="submit"
                className="btn btn-primary composer-send"
                disabled={busy || !assistantInput.trim()}
                aria-label="发送创作指令"
              >
                {busy ? (
                  <LoaderCircle size={17} className="spin" aria-hidden="true" />
                ) : (
                  <Sparkles size={17} aria-hidden="true" />
                )}
              </button>
            </form>
            <div className="composer-footer">
              <span>Enter 发送 · Shift + Enter 换行</span>
              <span>
                {isRemoteAI ? '已连接后端 · Kimi 实时生成' : '本地演示，不调用真实模型'}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {historyOpen && currentChapter && (
        <HistoryModal
          chapter={currentChapter}
          onClose={() => setHistoryOpen(false)}
          onRestore={handleRestoreVersion}
        />
      )}
      {rewriteOpen && currentChapter && (
        <RewriteModal
          instruction={rewriteInstruction}
          onInstructionChange={handleRewriteInstructionChange}
          preview={rewritePreview}
          loading={rewriteLoading}
          error={rewriteError}
          onRequestPreview={handleRequestRewrite}
          onApply={handleApplyRewrite}
          onClose={closeRewrite}
          sourceContent={currentChapter.content}
        />
      )}
    </div>
  );
}
