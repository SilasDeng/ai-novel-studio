import { useState } from 'react';
import { Check, Info } from 'lucide-react';
import Modal from './Modal';
import {
  CharacterFields,
  CoreFields,
  NotesFields,
  OutlineFields,
  RelationshipFields,
  WorldFields,
} from './BibleSections';

const TABS = [
  { key: 'core', label: '核心设定' },
  { key: 'world', label: '世界规则' },
  { key: 'characters', label: '人物' },
  { key: 'relationships', label: '人物关系' },
  { key: 'outline', label: '故事大纲' },
  { key: 'notes', label: '要求与问题' },
];

export default function StoryBibleModal({ bible, initialTab = 'core', onChange, onClose }) {
  const [tab, setTab] = useState(initialTab);

  return (
    <Modal
      title="故事资料"
      description="这些是后续创作会使用的正式设定。修改会自动保存，并从下一段生成开始生效。"
      size="xl"
      onClose={onClose}
      className="bible-modal"
      footer={
        <div className="bible-modal-footer">
          <span className="modal-save-note">
            <Check size={14} aria-hidden="true" />
            修改会自动保存到本地
          </span>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            完成编辑
          </button>
        </div>
      }
    >
      <div className="bible-modal-layout">
        <nav className="bible-tabs" aria-label="故事资料分类">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={tab === item.key ? 'active' : ''}
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="bible-tab-content">
          <div className="bible-edit-banner">
            <Info size={15} aria-hidden="true" />
            <p>
              修改会立即写入正式故事资料。后续生成会读取更新后的内容；
              已经写好的正文不会被自动改动。
            </p>
          </div>

          {tab === 'core' && <CoreFields value={bible} onChange={onChange} />}
          {tab === 'world' && <WorldFields value={bible} onChange={onChange} />}
          {tab === 'characters' && <CharacterFields value={bible} onChange={onChange} />}
          {tab === 'relationships' && (
            <RelationshipFields value={bible} onChange={onChange} />
          )}
          {tab === 'outline' && <OutlineFields value={bible} onChange={onChange} />}
          {tab === 'notes' && <NotesFields value={bible} onChange={onChange} />}
        </div>
      </div>
    </Modal>
  );
}
