import { AlertCircle, Check, Sparkles } from 'lucide-react';
import Modal from './Modal';

export default function BlueprintSummaryModal({
  overview,
  confirmed,
  onClose,
  onConfirm,
}) {
  const missing = overview.missing || [];
  return (
    <Modal
      title="故事纲要"
      description="以下内容由你填写的六格与三条线按顺序整理，系统没有替你添加新的设定。"
      size="xl"
      onClose={onClose}
      className="summary-modal"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            返回修改
          </button>
          {!confirmed && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onConfirm}
              disabled={missing.length > 0}
              title={missing.length ? '请先补齐缺少的核心内容' : undefined}
            >
              <Check size={16} aria-hidden="true" />
              确认拆解，进入创作
            </button>
          )}
        </>
      }
    >
      {missing.length > 0 && (
        <div className="summary-missing" role="status">
          <AlertCircle size={16} aria-hidden="true" />
          <div>
            <strong>还有 {missing.length} 项核心内容未写</strong>
            <p>{missing.map((item) => item.label).join('、')}</p>
          </div>
        </div>
      )}

      {overview.logline && (
        <section className="summary-lead">
          <span className="eyebrow">ONE-LINE SPINE</span>
          <p>{overview.logline}</p>
        </section>
      )}
      {overview.synopsis && (
        <section className="summary-synopsis">
          <span className="eyebrow">SYNOPSIS</span>
          <p>{overview.synopsis}</p>
        </section>
      )}

      <div className="summary-sections">
        {overview.sections.map((section) => (
          <section key={section.id} className="summary-section">
            <h3>{section.title}</h3>
            <dl>
              {section.entries.map((entry) => (
                <div key={`${section.id}-${entry.label}`}>
                  <dt>{entry.label}</dt>
                  <dd>{entry.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      {missing.length === 0 && (
        <p className="summary-complete">
          <Sparkles size={15} aria-hidden="true" />
          六格的核心信息已经齐全。还有细节想补，随时可以回来改。
        </p>
      )}
    </Modal>
  );
}
