import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Feather,
  Layers3,
  MessageCircle,
  PenLine,
  Quote,
  Sparkles,
  Sprout,
} from 'lucide-react';
import AppHeader from '../components/AppHeader';
import ProjectCard from '../components/ProjectCard';
import { useProjects } from '../contexts/ProjectContext';
import { useToast } from '../contexts/ToastContext';
import { SAMPLE_EXCERPT } from '../data/sampleProject';

const SEED_PROMPTS = [
  '一座每逢满月就会忘记一个人的海边小镇',
  '末班地铁上，有人每天给一个不存在的站名发消息',
  '一个能听见旧物记忆的修表匠',
];

const PRINCIPLES = [
  {
    icon: MessageCircle,
    index: '01',
    title: '从一句话开始',
    text: '不必先有完整大纲。你只要说出脑海里那个画面，剩下的，我们一句一句聊。',
  },
  {
    icon: PenLine,
    index: '02',
    title: '决定权始终在你',
    text: 'AI 会提议，但不会替你做主。设定是你的，人物是你的，故事的走向也是你的。',
  },
  {
    icon: Layers3,
    index: '03',
    title: '世界会跟着你改变',
    text: '人设、伏笔和章节记忆会一起更新。你改过的设定，下一章真的会记得。',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { projects, ensureSampleProject, createProject } = useProjects();
  const { push } = useToast();
  const [idea, setIdea] = useState('');

  const recentProjects = useMemo(
    () =>
      [...projects]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 3),
    [projects],
  );

  function goCreate() {
    const value = idea.trim();
    if (!value) {
      navigate('/create');
      return;
    }
    const project = createProject(value, { startExploring: true });
    navigate(`/story/${project.id}/explore`);
  }

  function handleSeedSubmit(event) {
    event.preventDefault();
    goCreate();
  }

  function handleSeedKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      goCreate();
    }
  }

  function openSample() {
    const sample = ensureSampleProject();
    push('示例作品已准备好，正在打开工作台。', { tone: 'success' });
    navigate(`/story/${sample.id}/write`);
  }

  return (
    <div className="home-page">
      <AppHeader className="home-header" />

      <main>
        <section className="hero">
          <div className="hero-halo" aria-hidden="true" />
          <div className="hero-dots" aria-hidden="true" />
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                AI NOVEL CO-CREATION
              </span>
              <h1>
                把一句话，
                <br />
                <span className="accent-ink">养成一部小说。</span>
              </h1>
              <p className="hero-lead">
                从一个模糊的念头开始，和 AI 一起追问、搭世界、写正文。
                故事往哪里去，始终由你决定。
              </p>

              <form className="seed-form" onSubmit={handleSeedSubmit}>
                <label htmlFor="home-seed" className="seed-form-label">
                  此刻，你脑海里有什么画面？
                </label>
                <textarea
                  id="home-seed"
                  value={idea}
                  onChange={(event) => setIdea(event.target.value)}
                  onKeyDown={handleSeedKeyDown}
                  maxLength={300}
                  rows={2}
                  placeholder="比如：一座每逢满月就会忘记一个人的海边小镇……"
                />
                <div className="seed-form-footer">
                  <span className="seed-form-hint">不完整也没关系，想到哪儿说到哪儿</span>
                  <button type="submit" className="btn btn-primary seed-submit">
                    带它去生长
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </form>

              <div className="seed-prompt-row">
                <span>或者，借一个开场：</span>
                {SEED_PROMPTS.map((prompt) => (
                  <button
                    type="button"
                    className="seed-prompt-chip"
                    key={prompt}
                    onClick={() => setIdea(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <div className="hero-links">
                <Link to="/create" className="text-link large">
                  <Feather size={16} aria-hidden="true" />
                  从空白开始
                </Link>
                <button type="button" className="inline-link" onClick={openSample}>
                  没有灵感？看看示例工作台
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>

              <ul className="hero-assurances">
                <li>
                  <Check size={14} aria-hidden="true" />
                  不用先写大纲
                </li>
                <li>
                  <Check size={14} aria-hidden="true" />
                  设定随时可改
                </li>
                <li>
                  <Check size={14} aria-hidden="true" />
                  自动保存到本地
                </li>
              </ul>
            </div>

            <div className="hero-art" aria-label="叙芽创作界面预览">
              <div className="hero-stage">
                <div className="hero-ring hero-ring-one" aria-hidden="true" />
                <div className="hero-ring hero-ring-two" aria-hidden="true" />

                <article className="seed-card">
                  <span className="floating-label">
                    <Sprout size={13} aria-hidden="true" />
                    故事种子
                  </span>
                  <p>“如果海潮每七年会带走一个人的名字呢？”</p>
                  <div className="seed-card-tags">
                    <span>海边小镇</span>
                    <span>记忆</span>
                  </div>
                </article>

                <article className="manuscript-card">
                  <header>
                    <span>CHAPTER 01</span>
                    <span className="manuscript-status">
                      <i aria-hidden="true" />
                      草稿
                    </span>
                  </header>
                  <h3>{SAMPLE_EXCERPT.title}</h3>
                  <p className="manuscript-excerpt">
                    潮水是在半夜退走的。林见夏醒来时，窗台上留着一层细白的盐。她伸手摸了一下，指腹沾起一粒亮晶晶的东西，像谁把一小块月亮碾碎了，又忘在这里。
                  </p>
                  <p className="manuscript-excerpt fade">
                    她习惯了这种早晨。每七年，岛上的海会涨得比别处慢，退得比别处久。老人们管那叫“回潮”。
                  </p>
                  <footer>
                    <span>{SAMPLE_EXCERPT.genre}</span>
                    <span>1,024 字</span>
                  </footer>
                  <span className="manuscript-seal" aria-hidden="true">
                    叙
                  </span>
                </article>

                <article className="ai-preview-card">
                  <div className="ai-preview-head">
                    <span className="ai-preview-avatar">
                      <Sparkles size={14} aria-hidden="true" />
                    </span>
                    <span>AI 创作伙伴</span>
                    <span className="ai-preview-now">正在思考</span>
                  </div>
                  <p>“先只问一个问题：如果名字被潮水带走了，记忆还属于谁？”</p>
                  <div className="ai-preview-question">
                    <span>你的决定</span>
                    <div>
                      <button type="button" tabIndex={-1}>
                        接受
                      </button>
                      <button type="button" tabIndex={-1}>
                        换一个
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="principles-section">
          <div className="container">
            <div className="section-heading split">
              <div>
                <span className="eyebrow">NOT A STORY MACHINE</span>
                <h2>不是替你写完，而是陪你想清楚。</h2>
              </div>
              <p>
                好的创作工具不会用“一键生成”盖住你的想法。
                它应该让你更敢往下写，也更清楚自己为什么这样写。
              </p>
            </div>
            <div className="principles-grid">
              {PRINCIPLES.map((principle) => {
                const Icon = principle.icon;
                return (
                  <article className="principle-card" key={principle.index}>
                    <div className="principle-card-top">
                      <span className="principle-icon" aria-hidden="true">
                        <Icon size={21} />
                      </span>
                      <span className="principle-index">{principle.index}</span>
                    </div>
                    <h3>{principle.title}</h3>
                    <p>{principle.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="recent-section">
          <div className="container">
            <div className="section-heading row">
              <div>
                <span className="eyebrow">YOUR STORIES</span>
                <h2>{recentProjects.length ? '最近在写的故事' : '这里会是你故事开始的地方'}</h2>
              </div>
              {projects.length > 0 && (
                <Link to="/works" className="text-link">
                  全部作品
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
            </div>

            {recentProjects.length ? (
              <div className="project-grid">
                {recentProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <div className="recent-empty">
                <span className="recent-empty-art" aria-hidden="true">
                  <BookOpen size={28} />
                </span>
                <div>
                  <h3>还没有作品，先种下一颗种子吧。</h3>
                  <p>它现在还只是一个念头，但这正是所有故事最开始的样子。</p>
                </div>
                <div className="recent-empty-actions">
                  <Link to="/create" className="btn btn-primary">
                    开始创作
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                  <button type="button" className="btn btn-secondary" onClick={openSample}>
                    查看示例工作台
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="manifesto-section">
          <div className="container">
            <div className="manifesto-card">
              <div className="manifesto-art" aria-hidden="true">
                <Quote size={28} />
                <span className="manifesto-line" />
                <span className="manifesto-seal">叙芽</span>
              </div>
              <div className="manifesto-copy">
                <span className="eyebrow light">A CALM PLACE TO WRITE</span>
                <blockquote>
                  “AI 不应该替你把故事写完。
                  <br />
                  它应该让你更敢往下写。”
                </blockquote>
                <p>
                  叙芽把每一步都拆成你可以理解和修改的小决定：一次只问一个问题，
                  每个设定都可以推翻，每一章正文都保留你的编辑权。
                </p>
                <Link to="/create" className="btn btn-light">
                  <Feather size={16} aria-hidden="true" />
                  写下你的第一个念头
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container site-footer-inner">
          <div className="footer-brand">
            <span className="footer-brand-name">叙芽</span>
            <p>从一句话，长出一部小说。</p>
          </div>
          <div className="footer-meta">
            <span>前端预览版</span>
            <span className="footer-dot" aria-hidden="true" />
            <span>数据保存在当前浏览器</span>
            <span className="footer-dot" aria-hidden="true" />
            <span>真实模型将在后端接入</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
