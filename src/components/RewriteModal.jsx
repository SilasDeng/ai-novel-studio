import {
  AlertCircle,
  Check,
  LoaderCircle,
  Sparkles,
  WandSparkles,
} from 'lucide-react';
import AutoTextarea from './AutoTextarea';
import Modal from './Modal';
import { countCharacters } from '../lib/project';

const PRESETS = [
  '更克制、更简洁',
  '扩写这个场景',
  '让节奏更紧凑',
  '加强结尾的悬念',
];

export default function RewriteModal({
  instruction,
  onInstructionChange,
  preview,
  loading,
  error,
  onRequestPreview,
  onApply,
  onClose,
  sourceContent,
}) {
  return (
    <Modal
      title="AI 改写这一章"
      description="先生成预览，再决定是否应用。应用前会保留原文到版本历史。"
      size="xl"
      onClose={onClose}
      className="rewrite-modal"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            保留原文
          </button>
          {preview ? (
            <button type="button" className="btn btn-primary" onClick={onApply}>
              <Check size={16} aria-hidden="true" />
              应用改写
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onRequestPreview}
              disabled={loading || !sourceContent.trim()}
            >
              {loading ? (
                <LoaderCircle size={16} className="spin" aria-hidden="true" />
              ) : (
                <Sparkles size={16} aria-hidden="true" />
              )}
              {loading ? '正在生成预览…' : '生成改写预览'}
            </button>
          )}
        </>
      }
    >
      <div className="rewrite-control">
        <label htmlFor="rewrite-instruction" className="field">
          <span className="field-label">
            你想怎么改？
            <small>空着也可以，AI 会按当前设定整体重写一版。</small>
          </span>
          <AutoTextarea
            id="rewrite-instruction"
            value={instruction}
            onChange={(event) => onInstructionChange(event.target.value)}
            maxLength={300}
            minHeight={58}
            maxHeight={140}
            placeholder="例如：语气更克制一些，把主角的犹豫写得具体一点，结尾留一个反转。"
          />
        </label>
        <div className="rewrite-presets">
          {PRESETS.map((preset) => (
            <button
              type="button"
              key={preset}
              className={`reply-chip ${instruction === preset ? 'active' : ''}`}
              onClick={() => onInstructionChange(preset)}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="ai-error-card" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      <div className="rewrite-compare">
        <section className="rewrite-pane">
          <header>
            <span>当前版本</span>
            <small>{countCharacters(sourceContent)} 字</small>
          </header>
          <div className="rewrite-content">{sourceContent}</div>
        </section>
        <section className="rewrite-pane rewrite-pane-preview">
          <header>
            <span>
              <WandSparkles size={14} aria-hidden="true" />
              AI 改写预览
            </span>
            <small>{preview ? `${countCharacters(preview)} 字` : loading ? '生成中…' : '等待生成'}</small>
          </header>
          {loading ? (
            <div className="rewrite-placeholder">
              <LoaderCircle size={20} className="spin" aria-hidden="true" />
              <p>AI 正在重新组织这一章，不会直接改动你的正文。</p>
            </div>
          ) : preview ? (
            <div className="rewrite-content">{preview}</div>
          ) : (
            <div className="rewrite-placeholder">
              <WandSparkles size={20} aria-hidden="true" />
              <p>写清修改要求后，点击右下角“生成改写预览”。</p>
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
}
