import { FlaskConical } from 'lucide-react';
import { isRemoteAI } from '../lib/aiClient';

export default function PreviewBadge({ compact = false }) {
  return (
    <span
      className={`preview-badge ${compact ? 'preview-badge-compact' : ''}`}
      title={
        isRemoteAI
          ? '当前页面已连接后端：AI 检查与正文生成通过 Kimi 实时完成，未配置时退回本地演示。'
          : '当前为前端预览：AI 追问、检查与正文生成均由浏览器本地演示服务提供，尚未调用真实模型。'
      }
    >
      <FlaskConical size={13} aria-hidden="true" />
      <span>
        {isRemoteAI
          ? compact
            ? 'Kimi 实时'
            : 'Kimi 实时 · 真实 AI'
          : compact
            ? '前端预览'
            : '前端预览 · 演示 AI'}
      </span>
    </span>
  );
}
