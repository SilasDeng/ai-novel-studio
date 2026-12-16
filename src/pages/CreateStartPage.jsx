import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Feather, Layers3, ListChecks, PenLine } from 'lucide-react';
import AppHeader from '../components/AppHeader';
import { useProjects } from '../contexts/ProjectContext';
import { useToast } from '../contexts/ToastContext';
import { FRAMEWORK_SECTIONS } from '../lib/framework';

export default function CreateStartPage() {
  const navigate = useNavigate();
  const { createProject, ensureSampleProject } = useProjects();
  const { push } = useToast();

  function openWorksheet() {
    const project = createProject();
    navigate(`/story/${project.id}/setup`);
  }

  function openSample() {
    const sample = ensureSampleProject();
    push('示例作品已准备好，正在打开工作台。', { tone: 'success' });
    navigate(`/story/${sample.id}/write`);
  }

  return (
    <div className="result-page create-start-page">
      <AppHeader />
      <main className="container create-start-shell">
        <div className="create-start-copy">
          <span className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            SIX-GRID WORKSHEET
          </span>
          <h1>
            先搭骨架，
            <br />
            再写故事。
          </h1>
          <p className="create-start-lead">
            不急着把整个故事写成一句漂亮的话。叙芽把小说拆成六格与三条线，
            每格给出问题，答案由你亲手写。AI 只做复述、追问和检查，不替你决定故事。
          </p>

          <div className="create-start-actions">
            <button type="button" className="btn btn-primary" onClick={openWorksheet}>
              <Feather size={16} aria-hidden="true" />
              打开空白工作纸
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-secondary" onClick={openSample}>
              看看示例作品
            </button>
          </div>

          <ul className="create-start-points">
            <li>
              <Check size={14} aria-hidden="true" />
              每格都有问题，不需要面对空白页
            </li>
            <li>
              <Check size={14} aria-hidden="true" />
              可以跳着写，六格不做线性锁死
            </li>
            <li>
              <Check size={14} aria-hidden="true" />
              自动保存，之后还能回来修改
            </li>
          </ul>
        </div>

        <div className="worksheet-map-card">
          <header>
            <div>
              <span className="eyebrow">WORKSHEET MAP</span>
              <h2>这张工作纸包含什么</h2>
            </div>
            <span className="panel-status pending">10 个区块</span>
          </header>
          <div className="worksheet-map-groups">
            <div>
              <span className="worksheet-map-group-label">作品名片</span>
              <div className="worksheet-map-items">
                {FRAMEWORK_SECTIONS.filter((section) => section.id === 'card').map((section) => (
                  <span key={section.id} className="worksheet-map-chip">
                    {section.navLabel}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span className="worksheet-map-group-label">六要素</span>
              <div className="worksheet-map-items">
                {FRAMEWORK_SECTIONS.filter((section) => section.group === '六要素').map((section) => (
                  <span key={section.id} className="worksheet-map-chip">
                    <em>{section.number}</em>
                    {section.navLabel}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span className="worksheet-map-group-label">三条贯穿线</span>
              <div className="worksheet-map-items">
                {FRAMEWORK_SECTIONS.filter((section) => section.group === '三条贯穿线').map((section) => (
                  <span key={section.id} className="worksheet-map-chip line">
                    <em>{section.number}</em>
                    {section.navLabel}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="worksheet-map-note">
            <Layers3 size={16} aria-hidden="true" />
            <p>
              六格不是事件清单。每填下一格，右侧的 AI 会追问一处缺口，帮你把因果关系想完整。
            </p>
          </div>
          <div className="worksheet-map-steps">
            <div>
              <ListChecks size={17} aria-hidden="true" />
              <span>填写</span>
            </div>
            <i aria-hidden="true" />
            <div>
              <PenLine size={17} aria-hidden="true" />
              <span>检查</span>
            </div>
            <i aria-hidden="true" />
            <div>
              <Feather size={17} aria-hidden="true" />
              <span>开始写正文</span>
            </div>
          </div>
        </div>
      </main>
      <footer className="create-start-footer container">
        <Link to="/works" className="inline-link">
          返回我的作品
        </Link>
      </footer>
    </div>
  );
}
