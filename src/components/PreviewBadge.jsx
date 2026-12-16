import { FlaskConical } from 'lucide-react';

export default function PreviewBadge({ compact = false }) {
  return (
    <span
      className={`preview-badge ${compact ? 'preview-badge-compact' : ''}`}
      title="当前为前端预览：AI 追问、检查与正文生成均由浏览器本地演示服务提供，尚未调用真实模型。"
    >
      <FlaskConical size={13} aria-hidden="true" />
      <span>{compact ? '前端预览' : '前端预览 · 演示 AI'}</span>
    </span>
  );
}
