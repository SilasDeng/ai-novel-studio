import {
  BookOpenText,
  Clock3,
  Crosshair,
  Flag,
  Globe2,
  ListTree,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { countCharacters, truncate } from '../lib/project';

const MATERIALS = [
  { key: 'time', label: '时间', icon: Clock3 },
  { key: 'place', label: '地点', icon: Globe2 },
  { key: 'characters', label: '人物', icon: Users },
  { key: 'cause', label: '起因', icon: Crosshair },
  { key: 'process', label: '经过', icon: ListTree },
  { key: 'result', label: '结果', icon: Flag },
];

export default function StorySidebar({
  project,
  currentChapterId,
  onSelectChapter,
  onAddChapter,
  onOpenWorksheet,
  onOpenWorksheetSection,
  onClose,
  disabled = false,
}) {
  const bible = project.bible;
  const chapters = project.chapters || [];
  const current = chapters.find((chapter) => chapter.id === currentChapterId);

  return (
    <div className="story-sidebar-inner">
      <header className="sidebar-head">
        <div>
          <span className="eyebrow">STORY BIBLE</span>
          <h2>{bible.title}</h2>
          <p>
            {bible.genre}
            {bible.style ? ` · ${truncate(bible.style, 26)}` : ''}
          </p>
        </div>
        {onClose && (
          <button type="button" className="icon-button sidebar-close" onClick={onClose} aria-label="关闭故事资料栏">
            <X size={18} />
          </button>
        )}
      </header>

      <section className="sidebar-section">
        <div className="sidebar-section-head">
          <span>故事资料</span>
          <button type="button" className="inline-link small" onClick={onOpenWorksheet}>
            <BookOpenText size={13} aria-hidden="true" />
            完整拆解
          </button>
        </div>
        <nav className="material-nav" aria-label="故事六要素">
          {MATERIALS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                type="button"
                key={item.key}
                className="material-link"
                onClick={() => onOpenWorksheetSection?.(item.key)}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-lines-links">
          <span>贯穿线</span>
          <button type="button" onClick={() => onOpenWorksheetSection?.('theme')}>
            主题
          </button>
          <button type="button" onClick={() => onOpenWorksheetSection?.('narrative')}>
            叙事
          </button>
          <button type="button" onClick={() => onOpenWorksheetSection?.('language')}>
            语言
          </button>
        </div>

        {bible.characters?.length > 0 && (
          <div className="sidebar-characters">
            <div className="sidebar-subhead">
              <span>主要人物</span>
              <small>{bible.characters.length} 位</small>
            </div>
            <ul>
              {bible.characters.slice(0, 4).map((character) => (
                <li key={character.id}>
                  <span className="mini-avatar" aria-hidden="true">
                    {character.name?.slice(0, 1) || '？'}
                  </span>
                  <span className="sidebar-character-copy">
                    <strong>{character.name || '未命名人物'}</strong>
                    <small>{character.role || '人物'}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="sidebar-section chapters-section">
        <div className="sidebar-section-head">
          <span>章节</span>
          <button
            type="button"
            className="inline-link small"
            onClick={onAddChapter}
            disabled={disabled}
          >
            <Plus size={14} aria-hidden="true" />
            新建
          </button>
        </div>
        {chapters.length ? (
          <div className="chapter-nav" role="list">
            {chapters.map((chapter) => {
              const active = chapter.id === currentChapterId;
              const words = countCharacters(chapter.content);
              return (
                <button
                  type="button"
                  role="listitem"
                  key={chapter.id}
                  className={`chapter-nav-item ${active ? 'active' : ''}`}
                  onClick={() => onSelectChapter(chapter.id)}
                  disabled={disabled}
                  aria-current={active ? 'true' : undefined}
                >
                  <span className="chapter-nav-number">
                    {String(chapter.number).padStart(2, '0')}
                  </span>
                  <span className="chapter-nav-copy">
                    <strong>{chapter.title || `第 ${chapter.number} 章`}</strong>
                    <small>
                      {words.toLocaleString('zh-CN')} 字
                      {chapter.summary ? ' · 有摘要' : ' · 未整理摘要'}
                    </small>
                  </span>
                  {active && <span className="chapter-nav-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="sidebar-empty">
            <BookOpenText size={18} aria-hidden="true" />
            <p>还没有章节。</p>
            <button type="button" className="btn btn-secondary btn-small" onClick={onAddChapter}>
              新建第一章
            </button>
          </div>
        )}
      </section>

      <footer className="sidebar-footer">
        <span className="sidebar-footer-note">
          <BookOpenText size={13} aria-hidden="true" />
          当前章节：{current ? current.title : '未选择'}
        </span>
      </footer>
    </div>
  );
}
