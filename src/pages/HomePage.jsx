import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Feather,
  MessageCircle,
  PenLine,
  Quote,
  Sparkles,
} from 'lucide-react';
import AppHeader from '../components/AppHeader';
import ProjectCard from '../components/ProjectCard';
import { useProjects } from '../contexts/ProjectContext';
import { useToast } from '../contexts/ToastContext';
import { FRAMEWORK_SECTIONS } from '../lib/framework';
import { isRemoteAI } from '../lib/aiClient';

const SIX_ELEMENTS = FRAMEWORK_SECTIONS.filter((section) => section.group === '六要素');

const SHEET_ROWS = {
  time: '回潮后的第七天，离满月只剩七天',
  place: '屿澜岛 · 旧邮局、灯塔与码头',
  characters: '林见夏 / 想找回母亲的名字',
  cause: '无声唱片里传来一句关于名字的留言',
  process: '三次尝试，失去的比得到的更多',
  result: '她选择记住，也选择承担代价',
};

const PRINCIPLES = [
  {
    icon: MessageCircle,
    index: '01',
    title: '先把问题问对',
    text: '六格工作纸把“你想写什么”拆成能回答的问题。AI 负责追问和检查，不抛给你一组 A / B / C。',
  },
  {
    icon: PenLine,
    index: '02',
    title: '答案由你亲手写',
    text: '每一格都由你的想法填满。你写下什么，故事才拥有什么，不会因为 AI 的偏好而偏离。',
  },
  {
    icon: Feather,
    index: '03',
    title: '再让骨架长成正文',
    text: '确认故事骨架后，工作台会带着人物、经过和语言线进入章节创作；你的修改，下一章会记得。',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { projects, ensureSampleProject } = useProjects();
  const { push } = useToast();

  const recentProjects = useMemo(
    () =>
      [...projects]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 3),
    [projects],
  );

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
                SIX-GRID WORKSHEET
              </span>
              <h1>
                把故事拆开，
                <br />
                <span className="accent-ink">一格一格写下去。</span>
              </h1>
              <p className="hero-lead">
                不急着写一句空泛的灵感。先回答时间、地点、人物、起因、经过、结果六个问题，
                再让 AI 陪你查漏、追问、整理——每个答案都由你亲手写下。
              </p>

              <div className="hero-cta-row">
                <Link to="/create" className="btn btn-primary">
                  <Feather size={16} aria-hidden="true" />
                  打开六格工作纸
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <button type="button" className="btn btn-secondary" onClick={openSample}>
                  看看示例拆解
                </button>
              </div>

              <ul className="hero-assurances">
                <li>
                  <Check size={14} aria-hidden="true" />
                  AI 不预填答案
                </li>
                <li>
                  <Check size={14} aria-hidden="true" />
                  六格可以跳着写
                </li>
                <li>
                  <Check size={14} aria-hidden="true" />
                  自动保存在本地
                </li>
              </ul>
            </div>

            <div className="hero-art" aria-label="六格工作纸预览">
              <div className="hero-stage worksheet-hero-stage">
                <div className="hero-ring hero-ring-one" aria-hidden="true" />
                <div className="hero-ring hero-ring-two" aria-hidden="true" />

                <article className="story-sheet-card">
                  <header>
                    <span>STORY WORKSHEET</span>
                    <span className="sheet-status">
                      <i aria-hidden="true" />
                      填写中
                    </span>
                  </header>
                  <h3>故事骨架 · 工作纸</h3>
                  <p className="sheet-meta">《潮汐失语者》· 六格拆解</p>
                  <ul className="sheet-preview-list">
                    {SIX_ELEMENTS.map((section) => (
                      <li key={section.id}>
                        <span className="sheet-preview-number">{section.number}</span>
                        <div>
                          <strong>{section.navLabel}</strong>
                          <small>{SHEET_ROWS[section.id]}</small>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <footer>
                    <span>贯穿线</span>
                    <span>主题 · 叙事 · 语言</span>
                  </footer>
                </article>

                <article className="seed-card ai-question-card">
                  <span className="floating-label">
                    <Sparkles size={13} aria-hidden="true" />
                    AI 只问
                  </span>
                  <p>“如果主角什么都不做，会失去什么？”</p>
                  <div className="seed-card-tags">
                    <span>不提供选项</span>
                    <span>不替写答案</span>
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
                <span className="eyebrow">YOU WRITE, AI ASKS</span>
                <h2>不是替你写故事，<br />而是让你把故事想清楚。</h2>
              </div>
              <p>
                好的创作框架不会把问题变成一个“一键生成”按钮。
                它把空白页拆成可以回答的问题，让你在写第一句正文之前，先知道自己的故事为什么这样发生。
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

        <section className="framework-overview-section">
          <div className="container">
            <div className="section-heading split">
              <div>
                <span className="eyebrow">THE SIX GRID</span>
                <h2>六格，不是六个空输入框。</h2>
              </div>
              <p>
                每一格都有一个核心问题，再往下一层才是细节。你可以先回答最想问自己的那一格，
                系统不会把创作流程锁成一条必须从头走到尾的线。
              </p>
            </div>
            <div className="framework-overview-grid">
              {SIX_ELEMENTS.map((section) => (
                <article key={section.id} className="framework-overview-card">
                  <span>{section.number}</span>
                  <h3>{section.navLabel}</h3>
                  <p>{section.coreQuestion}</p>
                </article>
              ))}
            </div>
            <div className="framework-lines-row">
              <span>三条贯穿线</span>
              {FRAMEWORK_SECTIONS.filter((section) => section.group === '三条贯穿线').map(
                (section) => (
                  <div key={section.id}>
                    <strong>{section.number}</strong>
                    {section.navLabel}
                  </div>
                ),
              )}
              <small>它们不替你决定主题，只帮助你把已经写下的东西连起来。</small>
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
                  <h3>还没有作品，先打开一张空白工作纸吧。</h3>
                  <p>它现在还只是一个骨架，但这正是故事开始生长的样子。</p>
                </div>
                <div className="recent-empty-actions">
                  <Link to="/create" className="btn btn-primary">
                    开始拆解
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                  <button type="button" className="btn btn-secondary" onClick={openSample}>
                    查看示例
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
                <span className="eyebrow light">A FRAME FOR YOUR THINKING</span>
                <blockquote>
                  “AI 不应该替你决定故事。
                  <br />
                  它应该让你更敢写下自己的答案。”
                </blockquote>
                <p>
                  六个问题、三条线、一格一格填。叙芽不把创作变成选择题，
                  而是把那些你原本可能跳过的问题，安静地放到你面前。
                </p>
                <Link to="/create" className="btn btn-light">
                  <Feather size={16} aria-hidden="true" />
                  写下你的第一格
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
            <p>先搭骨架，再写故事。</p>
          </div>
          <div className="footer-meta">
            <span>{isRemoteAI ? 'Kimi 后端联通版' : '前端预览版'}</span>
            <span className="footer-dot" aria-hidden="true" />
            <span>数据保存在当前浏览器</span>
            <span className="footer-dot" aria-hidden="true" />
            <span>{isRemoteAI ? 'AI 检查由 Kimi 实时完成' : 'AI 检查为本地演示'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
