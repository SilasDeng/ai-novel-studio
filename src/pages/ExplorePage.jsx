import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CornerDownRight,
  Info,
  LoaderCircle,
  RefreshCw,
  SendHorizontal,
  Sparkles,
  Sprout,
  WandSparkles,
} from 'lucide-react';
import AutoTextarea from '../components/AutoTextarea';
import EmptyState from '../components/EmptyState';
import FlowHeader from '../components/FlowHeader';
import MessageBubble from '../components/MessageBubble';
import { useProjects } from '../contexts/ProjectContext';
import { useToast } from '../contexts/ToastContext';
import { IDEA_PROMPTS } from '../data/ideaPrompts';
import {
  createProposal,
  draftStoryBible,
  requestExploreReply,
} from '../lib/aiDemo';
import { nowIso, truncate, uid } from '../lib/project';

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function TypingIndicator({ label = 'AI 正在想' }) {
  return (
    <div className="message-row message-row-ai" aria-live="polite">
      <span className="message-avatar" aria-hidden="true">
        <Sparkles size={15} />
      </span>
      <div className="typing-bubble">
        <span>{label}</span>
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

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

function NoProjectGuide() {
  return (
    <div className="story-panel-inner">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">WHAT HAPPENS NEXT</span>
          <h2>故事会怎样长出来</h2>
        </div>
      </div>
      <div className="guide-intro">
        <span className="guide-seed" aria-hidden="true">
          <Sprout size={22} />
        </span>
        <p>
          你不需要准备好一个完整的故事。只要给出一个画面，剩下的问题，我们一轮一轮慢慢聊。
        </p>
      </div>
      <ol className="guide-steps">
        <li>
          <span>01</span>
          <div>
            <strong>你说一个念头</strong>
            <p>可以是一句话、一个人物、一个场景，或者一个还没想明白的“如果”。</p>
          </div>
        </li>
        <li>
          <span>02</span>
          <div>
            <strong>AI 一次只问一个问题</strong>
            <p>先复述它听见的东西，再问最有价值的那一个，而不是丢给你一份问卷。</p>
          </div>
        </li>
        <li>
          <span>03</span>
          <div>
            <strong>你决定要不要采纳</strong>
            <p>AI 会给出一个初步方向。你可以接受、修改，或者直接推翻。</p>
          </div>
        </li>
        <li>
          <span>04</span>
          <div>
            <strong>确认后，故事资料才生效</strong>
            <p>被拒绝的提议不会被写进正式设定，后续章节也不会使用它。</p>
          </div>
        </li>
      </ol>
      <div className="guide-quote">
        <span aria-hidden="true">“</span>
        <p>不必先知道故事要去哪里。先知道你此刻最想写下的那个画面。</p>
      </div>
      <div className="guide-footnote">
        <Info size={14} aria-hidden="true" />
        当前是前端预览：AI 回应由浏览器本地演示生成，尚未调用真实模型。
      </div>
    </div>
  );
}

function ProposalPanel({
  project,
  pending,
  drafting,
  rejecting,
  onAccept,
  onReject,
  onEnterSetup,
  onDraft,
}) {
  const proposal = project.proposedBible;
  const accepted = Boolean(project.proposalAccepted);
  const rejectedDirections = project.seed?.rejectedDirections || [];
  const requirements = proposal?.requirements || [];

  if (!proposal) {
    return (
      <div className="story-panel-inner">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">YOUR STORY SPROUT</span>
            <h2>故事雏形</h2>
          </div>
          <span className="panel-status muted">尚未生成</span>
        </div>
        {pending ? (
          <div className="proposal-skeleton" aria-label="AI 正在整理故事雏形">
            <div className="skeleton-line short" />
            <div className="skeleton-title" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-block" />
          </div>
        ) : (
          <div className="panel-empty">
            <span className="panel-empty-icon" aria-hidden="true">
              <Sprout size={22} />
            </span>
            <p>等你多说几句，我会先整理一个可修改的初步方向放在这里。</p>
          </div>
        )}
        {rejectedDirections.length > 0 && (
          <details className="rejected-block">
            <summary>已排除 {rejectedDirections.length} 个方向</summary>
            <ul>
              {rejectedDirections.map((direction, index) => (
                <li key={`${direction.title}-${index}`}>
                  <strong>{direction.title}</strong>
                  <span>{truncate(direction.logline || '', 54)}</span>
                </li>
              ))}
            </ul>
            <p>这些提议不会进入正式故事资料。</p>
          </details>
        )}
      </div>
    );
  }

  return (
    <div className="story-panel-inner">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">YOUR STORY SPROUT</span>
          <h2>故事雏形</h2>
        </div>
        <span className={`panel-status ${accepted ? 'accepted' : 'pending'}`}>
          {accepted ? '已采纳为草稿' : 'AI 提案 · 未确认'}
        </span>
      </div>

      <div className="proposal-card">
        <span className="proposal-genre">{proposal.genre}</span>
        <h3>{proposal.title}</h3>
        <p className="proposal-logline">{proposal.logline}</p>

        <div className="proposal-fact">
          <span className="proposal-fact-label">核心冲突</span>
          <p>{proposal.coreConflict}</p>
        </div>

        <div className="proposal-fact">
          <span className="proposal-fact-label">主要人物</span>
          <div className="proposal-characters">
            {(proposal.characters || []).slice(0, 3).map((character) => (
              <div key={character.id}>
                <span className="mini-avatar" aria-hidden="true">
                  {character.name?.slice(0, 1) || '？'}
                </span>
                <span>
                  <strong>{character.name}</strong>
                  <small>{character.role}</small>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="proposal-fact">
          <span className="proposal-fact-label">第一章会从哪里开始</span>
          <p>{(proposal.outline?.chapters || [])[0]?.summary || '还没有章节规划。'}</p>
        </div>
      </div>

      <div className="proposal-note">
        <Info size={15} aria-hidden="true" />
        <p>
          这只是 AI 的初步提议，还不是正式设定。
          {accepted
            ? ' 它会在你确认设定后才用于后续创作。'
            : ' 同时只会保留一份方向，拒绝的提议不会写入正式资料。'}
        </p>
      </div>

      {requirements.length > 0 && (
        <details className="requirements-details">
          <summary>对话里记下的要求（{requirements.length}）</summary>
          <ul>
            {requirements.map((requirement, index) => (
              <li key={`${requirement}-${index}`}>{truncate(requirement, 100)}</li>
            ))}
          </ul>
        </details>
      )}

      <div className="proposal-actions">
        {accepted ? (
          <button type="button" className="btn btn-primary" onClick={onEnterSetup}>
            进入故事设定
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onAccept}>
            <Check size={16} aria-hidden="true" />
            采纳为草稿
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onReject}
          disabled={rejecting || drafting || pending}
        >
          {rejecting ? (
            <LoaderCircle size={15} className="spin" aria-hidden="true" />
          ) : (
            <RefreshCw size={15} aria-hidden="true" />
          )}
          换一个方向
        </button>
      </div>

      <button
        type="button"
        className="inline-link panel-draft-link"
        onClick={onDraft}
        disabled={drafting || pending}
      >
        {drafting ? (
          <LoaderCircle size={14} className="spin" aria-hidden="true" />
        ) : (
          <WandSparkles size={14} aria-hidden="true" />
        )}
        {drafting ? '正在整理完整初稿…' : '让 AI 根据对话再整理一次'}
      </button>

      {rejectedDirections.length > 0 && (
        <details className="rejected-block">
          <summary>已排除 {rejectedDirections.length} 个方向</summary>
          <ul>
            {rejectedDirections.map((direction, index) => (
              <li key={`${direction.title}-${index}`}>
                <strong>{direction.title}</strong>
                <span>{truncate(direction.logline || '', 54)}</span>
              </li>
            ))}
          </ul>
          <p>这些提议不会进入正式故事资料。</p>
        </details>
      )}
    </div>
  );
}

function NewStoryPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { createProject, ensureSampleProject } = useProjects();
  const { push } = useToast();
  const [idea, setIdea] = useState(location.state?.idea || '');
  const [error, setError] = useState('');

  function submitIdea() {
    const value = idea.trim();
    if (value.length < 2) {
      setError('再多说一点点吧，哪怕只是一个画面或一个名字。');
      return;
    }
    if (value.length > 500) {
      setError('一次先写 500 字以内，太多内容会让 AI 抓不住重点。');
      return;
    }
    const project = createProject(value, { startExploring: true });
    navigate(`/story/${project.id}/explore`);
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitIdea();
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitIdea();
    }
  }

  function usePrompt(prompt) {
    setIdea(prompt.text);
    setError('');
    push('已填入一个故事种子，你可以继续改。', { tone: 'info', duration: 2000 });
  }

  return (
    <div className="explore-page result-page">
      <FlowHeader stage={1} title="新的故事" />
      <main className="container">
        <div className="explore-shell is-new">
          <section className="chat-panel new-chat-panel">
            <div className="chat-panel-heading new-heading">
              <span className="eyebrow">START WITH A SEED</span>
              <h1>
                先不着急写大纲。
                <br />
                说说你脑海里的那个画面。
              </h1>
              <p>
                一句话、一个人、一段气氛都可以。叙芽会先听，再问，然后和你一起把它慢慢搭起来。
              </p>
            </div>

            <div className="new-chat-body">
              <MessageBubble>
                你好，我是叙芽里的 AI 创作伙伴。我们不赶进度，先聊你的故事——
                你最想写下的那个画面，是什么样子的？
              </MessageBubble>

              <div className="prompt-shelf">
                <div className="prompt-shelf-label">
                  <span>不知道从哪儿开始？借一个种子</span>
                  <span className="prompt-shelf-hint">点击填入，再改成你自己的版本</span>
                </div>
                <div className="prompt-grid">
                  {IDEA_PROMPTS.map((prompt) => (
                    <button
                      type="button"
                      className="prompt-card"
                      key={prompt.label}
                      onClick={() => usePrompt(prompt)}
                    >
                      <span>{prompt.label}</span>
                      <p>{prompt.text}</p>
                      <CornerDownRight size={15} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>

              <form className="new-story-form" onSubmit={handleSubmit}>
                <label htmlFor="new-story-idea" className="sr-only">
                  描述你的故事念头
                </label>
                <AutoTextarea
                  id="new-story-idea"
                  value={idea}
                  onChange={(event) => {
                    setIdea(event.target.value);
                    if (error) setError('');
                  }}
                  onKeyDown={handleKeyDown}
                  maxLength={500}
                  minHeight={92}
                  maxHeight={240}
                  placeholder="比如：一座每逢满月就会忘记一个人的海边小镇……"
                  className="new-story-textarea"
                />
                <div className="new-story-form-footer">
                  <div>
                    <span className={error ? 'form-error' : 'form-hint'}>
                      {error || '不完整也没关系，想到哪儿说到哪儿。'}
                    </span>
                    <span className="char-count">{idea.length}/500</span>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={!idea.trim()}>
                    <Sparkles size={16} aria-hidden="true" />
                    开始探索
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </form>
              <p className="new-story-note">
                你也可以
                <button
                  type="button"
                  className="inline-link"
                  onClick={() => {
                    const sample = ensureSampleProject();
                    push('示例作品已准备好，正在打开工作台。', { tone: 'success' });
                    navigate(`/story/${sample.id}/write`);
                  }}
                >
                  先看看示例工作台
                </button>
                ，感受完整的故事资料和章节编辑。
              </p>
            </div>
          </section>

          <aside className="story-panel">
            <NoProjectGuide />
          </aside>
        </div>
      </main>
    </div>
  );
}

function ExploreSession({ projectId }) {
  const navigate = useNavigate();
  const { getProject, updateProject } = useProjects();
  const { push } = useToast();
  const project = getProject(projectId);
  const [draft, setDraft] = useState('');
  const [inputError, setInputError] = useState('');
  const [aiError, setAiError] = useState('');
  const [drafting, setDrafting] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const processingRef = useRef(new Set());
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const messages = project?.exploreMessages || [];
  const pending = Boolean(project?.explorePending);
  const busy = pending || drafting || rejecting;
  const displayTitle =
    project?.bible?.title || project?.proposedBible?.title || project?.title || '故事探索';

  const lastAssistant = useMemo(
    () => [...messages].reverse().find((message) => message.role === 'assistant'),
    [messages],
  );

  useEffect(() => {
    if (project?.bible?.status === 'confirmed') {
      navigate(`/story/${project.id}/write`, { replace: true });
    }
  }, [project, navigate]);

  useEffect(() => {
    if (!project || !project.explorePending) return;
    const id = project.id;
    if (processingRef.current.has(id)) return;
    processingRef.current.add(id);

    (async () => {
      try {
        const response = await requestExploreReply({
          idea: project.seed.idea,
          messages: project.exploreMessages,
        });
        updateProject(id, (current) => {
          if (!current || !current.explorePending) return current;
          const last = current.exploreMessages[current.exploreMessages.length - 1];
          if (!last || last.role !== 'user') {
            return { ...current, explorePending: false };
          }
          const nextMessages = [
            ...current.exploreMessages,
            {
              id: uid('msg'),
              role: 'assistant',
              content: response.content,
              suggestions: response.suggestions || [],
              createdAt: nowIso(),
            },
          ];
          let proposedBible = current.proposedBible;
          if (!proposedBible) {
            proposedBible = createProposal(current.seed.idea, nextMessages, {
              variant: current.seed.rejectedDirections.length,
            });
          }
          return {
            ...current,
            exploreMessages: nextMessages,
            explorePending: false,
            proposedBible,
          };
        });
        setAiError('');
      } catch (error) {
        if (error?.name === 'AbortError') return;
        console.warn('AI 回应失败。', error);
        setAiError('AI 没有回应成功。你的想法已经保留，可以重试。');
        push('AI 回应失败，请稍后重试。', { tone: 'error' });
        updateProject(id, (current) =>
          current ? { ...current, explorePending: false } : current,
        );
      } finally {
        processingRef.current.delete(id);
      }
    })();
  }, [project, updateProject, push]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }, [messages.length, pending, drafting, rejecting, aiError]);

  if (!project) return <MissingProject />;
  if (project.bible?.status === 'confirmed') {
    return <Navigate to={`/story/${project.id}/write`} replace />;
  }

  function sendMessage(text) {
    const content = text.trim();
    if (!content) {
      setInputError('先写一点点想法，再发给 AI。');
      return;
    }
    if (busy) return;
    const nextDraft = '';
    updateProject(project.id, (current) =>
      current
        ? {
            ...current,
            exploreMessages: [
              ...current.exploreMessages,
              { id: uid('msg'), role: 'user', content, createdAt: nowIso() },
            ],
            explorePending: true,
          }
        : current,
    );
    setDraft(nextDraft);
    setInputError('');
    setAiError('');
    inputRef.current?.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(draft);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!busy) sendMessage(draft);
    }
  }

  function handleSuggestion(suggestion) {
    if (suggestion.includes('给出一个初稿')) {
      handleGenerateDraft();
    } else {
      sendMessage(suggestion);
    }
  }

  async function handleGenerateDraft() {
    if (!project || busy) return;
    setDrafting(true);
    setAiError('');
    try {
      const bible = await draftStoryBible({
        idea: project.seed.idea,
        messages: project.exploreMessages,
        variant: project.seed.rejectedDirections.length,
      });
      updateProject(project.id, (current) =>
        current
          ? {
              ...current,
              proposedBible: bible,
              proposalAccepted: true,
              explorePending: false,
              exploreMessages: [
                ...current.exploreMessages,
                {
                  id: uid('msg'),
                  role: 'assistant',
                  content:
                    '我把我们刚才聊到的内容整理成了一份故事初稿，放在右侧了。它还不是正式设定——你可以先逐项修改、换掉一个方向，或者直接确认。',
                  createdAt: nowIso(),
                },
              ],
            }
          : current,
      );
      push('初稿已整理好，接下来可以逐项修改或确认。', { tone: 'success' });
      navigate(`/story/${project.id}/setup`);
    } catch (error) {
      console.warn('整理初稿失败。', error);
      setAiError('初稿没有整理成功。你的对话还在，可以再试一次。');
      push('整理初稿失败，请稍后重试。', { tone: 'error' });
    } finally {
      setDrafting(false);
    }
  }

  function handleAcceptProposal() {
    if (!project.proposedBible) return;
    updateProject(project.id, (current) =>
      current
        ? {
            ...current,
            proposalAccepted: true,
          }
        : current,
    );
    push('已采纳为草稿。确认设定前，它不会被用于正文生成。', {
      tone: 'success',
      duration: 3600,
    });
  }

  async function handleRejectProposal() {
    if (!project?.proposedBible || busy) return;
    const rejected = {
      title: project.proposedBible.title,
      logline: project.proposedBible.logline,
      rejectedAt: nowIso(),
    };
    setRejecting(true);
    try {
      await wait(420);
      const nextVariant = (project.seed.rejectedDirections?.length || 0) + 1;
      const alternative = createProposal(project.seed.idea, project.exploreMessages, {
        variant: nextVariant,
      });
      updateProject(project.id, (current) => {
        if (!current?.proposedBible) return current;
        if (current.proposedBible.title !== rejected.title) return current;
        return {
          ...current,
          seed: {
            ...current.seed,
            rejectedDirections: [
              ...(current.seed.rejectedDirections || []),
              rejected,
            ],
          },
          proposedBible: alternative,
          proposalAccepted: false,
          exploreMessages: [
            ...current.exploreMessages,
            {
              id: uid('msg'),
              role: 'assistant',
              content:
                '好，这个方向先放下。我把它记进了“已排除的方向”，不会写进故事资料。右侧是我换的一个新角度，仍然可以继续改或推翻。',
              createdAt: nowIso(),
            },
          ],
        };
      });
      push('已排除这个方向，它不会写入正式故事资料。', { tone: 'info' });
    } catch (error) {
      console.warn('更换方向失败。', error);
      push('换方向没有成功，请稍后再试。', { tone: 'error' });
    } finally {
      setRejecting(false);
    }
  }

  function retryAI() {
    if (!project || pending) return;
    setAiError('');
    updateProject(project.id, (current) =>
      current ? { ...current, explorePending: true } : current,
    );
  }

  return (
    <div className="explore-page result-page">
      <FlowHeader stage={1} title={displayTitle} />
      <main className="container">
        <div className="explore-shell">
          <section className="chat-panel">
            <div className="chat-panel-heading">
              <div>
                <span className="eyebrow">EXPLORATION</span>
                <h1>把念头聊成一棵故事的芽。</h1>
                <p>一次只问一个问题。你可以随时否定、重来，或者跳过追问，直接看一份完整初稿。</p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-small draft-skip"
                onClick={handleGenerateDraft}
                disabled={busy || messages.length < 1}
              >
                {drafting ? (
                  <LoaderCircle size={15} className="spin" aria-hidden="true" />
                ) : (
                  <WandSparkles size={15} aria-hidden="true" />
                )}
                {drafting ? '正在整理…' : '跳过追问，整理成初稿'}
              </button>
            </div>

            <div className="chat-scroll" ref={scrollRef}>
              <div className="chat-inner">
                <MessageBubble>
                  我们不着急写大纲。先像聊天一样——你脑海里最想留住的画面、人物或“如果”，是什么？
                </MessageBubble>
                {messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    role={message.role}
                    label={message.role === 'user' ? '你' : '叙芽'}
                  >
                    {message.content}
                  </MessageBubble>
                ))}
                {pending && <TypingIndicator />}
                {drafting && <TypingIndicator label="正在把对话整理成故事初稿" />}
                {aiError && (
                  <div className="ai-error-card" role="alert">
                    <Info size={16} aria-hidden="true" />
                    <p>{aiError}</p>
                    <button type="button" className="btn btn-secondary btn-small" onClick={retryAI}>
                      <RefreshCw size={14} aria-hidden="true" />
                      重试
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="chat-composer">
              {!pending && lastAssistant?.suggestions?.length > 0 && (
                <div className="reply-chips" aria-label="快捷回复建议">
                  {lastAssistant.suggestions.map((suggestion) => (
                    <button
                      type="button"
                      className="reply-chip"
                      key={suggestion}
                      onClick={() => handleSuggestion(suggestion)}
                      disabled={busy}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
              <form className="composer-form" onSubmit={handleSubmit}>
                <label htmlFor="explore-input" className="sr-only">
                  输入你的想法
                </label>
                <AutoTextarea
                  id="explore-input"
                  ref={inputRef}
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    if (inputError) setInputError('');
                  }}
                  onKeyDown={handleKeyDown}
                  maxLength={600}
                  minHeight={46}
                  maxHeight={150}
                  placeholder={pending ? 'AI 正在回应，稍等一下…' : '补充一个细节、回答这个问题，或者说“我想换个方向”…'}
                  disabled={busy}
                />
                <button
                  type="submit"
                  className="btn btn-primary composer-send"
                  disabled={busy || !draft.trim()}
                  aria-label="发送想法"
                >
                  {busy ? (
                    <LoaderCircle size={17} className="spin" aria-hidden="true" />
                  ) : (
                    <SendHorizontal size={17} aria-hidden="true" />
                  )}
                </button>
              </form>
              <div className="composer-footer">
                <span className={inputError ? 'form-error' : ''}>
                  {inputError || 'Enter 发送 · Shift + Enter 换行'}
                </span>
                <span>{draft.length}/600</span>
              </div>
            </div>
          </section>

          <aside className="story-panel">
            <ProposalPanel
              project={project}
              pending={pending}
              drafting={drafting}
              rejecting={rejecting}
              onAccept={handleAcceptProposal}
              onReject={handleRejectProposal}
              onEnterSetup={() => navigate(`/story/${project.id}/setup`)}
              onDraft={handleGenerateDraft}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function ExplorePage() {
  const { projectId } = useParams();
  if (projectId) return <ExploreSession projectId={projectId} />;
  return <NewStoryPage />;
}
