import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Sparkles, Trash2 } from 'lucide-react';
import {
  coverTone,
  countCharacters,
  formatRelativeTime,
  getProjectPath,
  projectGenre,
  projectStatus,
  truncate,
} from '../lib/project';
import { compileBlueprint, getProtagonist } from '../lib/framework';

export default function ProjectCard({ project, onDelete }) {
  const status = projectStatus(project);
  const tone = coverTone(project);
  const totalWords = project.chapters.reduce(
    (total, chapter) => total + countCharacters(chapter.content),
    0,
  );
  const compiled = compileBlueprint(project.bible);
  const protagonist = getProtagonist(project.bible);
  const title = compiled.title || project.title || '未命名故事';
  const logline =
    compiled.logline ||
    compiled.cause?.trigger ||
    compiled.synopsis ||
    (protagonist?.name
      ? `${protagonist.name}的故事还在骨架里，下一格留给你来写。`
      : '一张还没有填完的六格工作纸。');
  const confirmed = project.bible?.status === 'confirmed';
  const actionLabel = confirmed ? '继续创作' : '继续拆解';

  return (
    <article className={`project-card tone-${tone}`}>
      <Link to={getProjectPath(project)} className="project-cover" aria-label={`打开作品《${title}》`}>
        <span className={`status-pill status-${status.tone}`}>{status.label}</span>
        <span className="cover-index" aria-hidden="true">
          {project.isSample ? 'SAMPLE' : 'XUYA'}
        </span>
        <div className="cover-copy">
          <span className="cover-genre">{projectGenre(project)}</span>
          <h3>{title}</h3>
          <span className="cover-line" aria-hidden="true" />
        </div>
        <span className="cover-leaf" aria-hidden="true" />
      </Link>
      <div className="project-card-body">
        <p className="project-logline">{truncate(logline, 84)}</p>
        <div className="project-meta">
          <span>
            <BookOpen size={14} aria-hidden="true" />
            {confirmed
              ? `${project.chapters.length} 章 · ${totalWords.toLocaleString('zh-CN')} 字`
              : '六格骨架拆解中'}
          </span>
          <span>更新于 {formatRelativeTime(project.updatedAt)}</span>
        </div>
        <div className="project-card-actions">
          <Link to={getProjectPath(project)} className="text-link">
            {confirmed ? <Sparkles size={14} aria-hidden="true" /> : null}
            {actionLabel}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
          {onDelete && (
            <button
              type="button"
              className="icon-button subtle"
              aria-label={`删除《${title}》`}
              onClick={() => onDelete(project)}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
