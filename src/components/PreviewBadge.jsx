import { FlaskConical } from 'lucide-react';

export default function PreviewBadge({ compact = false }) {
  return (
    <span
      className={`preview-badge ${compact ? 'preview-badge-compact' : ''}`}
      title="当前为前端预览：AI 对话、设定与正文由浏览器本地演示生成，尚未调用真实模型。"
    >
      <FlaskConical size={13} aria-hidden="true" />
      <span>{compact ? '前端预览' : '前端预览 · 演示 AI'}</span>
    </span>
  );
}
