import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Feather, Plus, Trash2 } from 'lucide-react';
import AppHeader from '../components/AppHeader';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import ProjectCard from '../components/ProjectCard';
import { useProjects } from '../contexts/ProjectContext';
import { useToast } from '../contexts/ToastContext';

const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'active', label: '创作中' },
  { key: 'pending', label: '设定待确认' },
  { key: 'seed', label: '灵感探索' },
];

export default function WorksPage() {
  const { projects, deleteProject, ensureSampleProject } = useProjects();
  const { push } = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [pendingDelete, setPendingDelete] = useState(null);

  const sortedProjects = useMemo(
    () => [...projects].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    if (filter === 'all') return sortedProjects;
    if (filter === 'active') {
      return sortedProjects.filter(
        (project) => project.bible?.status === 'confirmed' && !project.isSample,
      );
    }
    if (filter === 'pending') {
      return sortedProjects.filter(
        (project) =>
          project.bible?.status !== 'confirmed' &&
          Boolean(project.proposedBible) &&
          !project.isSample,
      );
    }
    return sortedProjects.filter(
      (project) =>
        project.bible?.status !== 'confirmed' &&
        !project.proposedBible &&
        !project.isSample,
    );
  }, [filter, sortedProjects]);

  function confirmDelete() {
    if (!pendingDelete) return;
    const title =
      pendingDelete.bible?.title || pendingDelete.proposedBible?.title || pendingDelete.title;
    deleteProject(pendingDelete.id);
    setPendingDelete(null);
    push(`已删除《${title}》。`, { tone: 'success' });
  }

  function openSample() {
    const sample = ensureSampleProject();
    push('示例作品已准备好，正在打开工作台。', { tone: 'success' });
    navigate(`/story/${sample.id}/write`);
  }

  const hasAny = projects.length > 0;

  return (
    <div className="result-page">
      <AppHeader />
      <main className="container page-shell">
        <header className="page-heading">
          <div>
            <span className="eyebrow">YOUR LIBRARY</span>
            <h1>我的作品</h1>
            <p>
              每一部作品都保存在当前浏览器里。
              {hasAny ? ` 共 ${projects.length} 部，随时可以回来继续。` : ' 从第一颗种子开始吧。'}
            </p>
          </div>
          <Link to="/create" className="btn btn-primary">
            <Plus size={17} aria-hidden="true" />
            新建故事
          </Link>
        </header>

        {hasAny ? (
          <>
            <div className="library-toolbar">
              <div className="filter-tabs" role="tablist" aria-label="按状态筛选作品">
                {FILTERS.map((item) => {
                  const count =
                    item.key === 'all'
                      ? sortedProjects.length
                      : sortedProjects.filter((project) => {
                          if (item.key === 'active') {
                            return project.bible?.status === 'confirmed' && !project.isSample;
                          }
                          if (item.key === 'pending') {
                            return (
                              project.bible?.status !== 'confirmed' &&
                              Boolean(project.proposedBible) &&
                              !project.isSample
                            );
                          }
                          return (
                            project.bible?.status !== 'confirmed' &&
                            !project.proposedBible &&
                            !project.isSample
                          );
                        }).length;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      aria-selected={filter === item.key}
                      className={`filter-tab ${filter === item.key ? 'active' : ''}`}
                      onClick={() => setFilter(item.key)}
                    >
                      {item.label}
                      <span>{count}</span>
                    </button>
                  );
                })}
              </div>
              <button type="button" className="inline-link" onClick={openSample}>
                <Feather size={15} aria-hidden="true" />
                打开示例工作台
              </button>
            </div>

            {filteredProjects.length ? (
              <div className="project-grid">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onDelete={() => setPendingDelete(project)}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title={filter === 'seed' ? '没有停在灵感阶段的作品' : '这个分类里还没有作品'}
                description="换个筛选看看，或者开一个新故事。每一个新的开始，都可以从一个不完整的念头起笔。"
                action={
                  <Link to="/create" className="btn btn-primary">
                    开始新故事
                  </Link>
                }
              />
            )}
          </>
        ) : (
          <EmptyState
            title="还没有作品"
            description="你可以从一个念头开始，也可以先打开示例工作台，看看完整的故事资料和章节编辑体验。"
            action={
              <div className="empty-actions">
                <Link to="/create" className="btn btn-primary">
                  <Plus size={16} aria-hidden="true" />
                  开始第一个故事
                </Link>
                <button type="button" className="btn btn-secondary" onClick={openSample}>
                  查看示例工作台
                </button>
              </div>
            }
          />
        )}

        <aside className="library-note">
          <Feather size={18} aria-hidden="true" />
          <p>
            <strong>关于本地保存：</strong>
            作品数据只写入当前浏览器的 LocalStorage，不会上传到服务器。
            清除浏览器数据或更换设备后不会自动同步；这是当前前端预览阶段的已知限制。
          </p>
        </aside>
      </main>

      {pendingDelete && (
        <Modal
          title="删除这部作品？"
          onClose={() => setPendingDelete(null)}
          size="sm"
          footer={
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPendingDelete(null)}
              >
                保留作品
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>
                <Trash2 size={15} aria-hidden="true" />
                确认删除
              </button>
            </>
          }
        >
          <p className="modal-copy">
            《
            {pendingDelete.bible?.title ||
              pendingDelete.proposedBible?.title ||
              pendingDelete.title}
            》的所有设定、对话和正文都会从当前浏览器中移除，且无法撤销。
          </p>
        </Modal>
      )}
    </div>
  );
}
