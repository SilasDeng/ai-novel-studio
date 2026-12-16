import { useMemo, useState } from 'react';
import { Clock3, RotateCcw } from 'lucide-react';
import Modal from './Modal';
import { countCharacters, formatDateTime } from '../lib/project';

export default function HistoryModal({ chapter, onClose, onRestore }) {
  const versions = useMemo(
    () => [...(chapter.versions || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [chapter.versions],
  );
  const [selectedId, setSelectedId] = useState(versions[0]?.id || null);
  const selected = versions.find((version) => version.id === selectedId) || null;

  return (
    <Modal
      title="版本历史"
      description="AI 改写和恢复操作前的正文会保存在这里。你可以先预览，再决定是否回退。"
      size="xl"
      onClose={onClose}
      className="history-modal"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            返回编辑
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!selected}
            onClick={() => selected && onRestore(selected)}
          >
            <RotateCcw size={15} aria-hidden="true" />
            恢复此版本
          </button>
        </>
      }
    >
      {versions.length ? (
        <div className="history-layout">
          <div className="history-list">
            {versions.map((version) => (
              <button
                type="button"
                key={version.id}
                className={`history-item ${version.id === selectedId ? 'active' : ''}`}
                onClick={() => setSelectedId(version.id)}
              >
                <span className="history-item-icon">
                  <Clock3 size={15} aria-hidden="true" />
                </span>
                <span>
                  <strong>{version.label || '历史版本'}</strong>
                  <small>
                    {formatDateTime(version.createdAt)} · {countCharacters(version.content)} 字
                  </small>
                </span>
              </button>
            ))}
          </div>
          <div className="history-preview">
            <header>
              <span>{selected?.label || '选择一个版本'}</span>
              <small>{selected ? formatDateTime(selected.createdAt) : ''}</small>
            </header>
            {selected ? (
              <div className="history-content">{selected.content || '（这个版本没有正文）'}</div>
            ) : (
              <div className="history-empty">从左边选择一个版本查看正文。</div>
            )}
          </div>
        </div>
      ) : (
        <div className="history-empty history-empty-large">
          <Clock3 size={24} aria-hidden="true" />
          <h3>还没有历史版本</h3>
          <p>当你使用 AI 改写或恢复版本时，改写前的正文会自动保存在这里。</p>
        </div>
      )}
    </Modal>
  );
}
