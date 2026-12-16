import { Check, CircleAlert, LoaderCircle } from 'lucide-react';
import { useProjects } from '../contexts/ProjectContext';

export default function SaveIndicator({ label = '已自动保存' }) {
  const { saveState } = useProjects();

  if (saveState.status === 'saving') {
    return (
      <span className="save-indicator is-saving" aria-live="polite">
        <LoaderCircle size={13} className="spin" aria-hidden="true" />
        保存中…
      </span>
    );
  }

  if (saveState.status === 'error') {
    return (
      <span className="save-indicator is-error" role="alert">
        <CircleAlert size={13} aria-hidden="true" />
        本地保存失败
      </span>
    );
  }

  const time = new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(saveState.at));

  return (
    <span className="save-indicator is-saved" aria-live="polite">
      <Check size={13} aria-hidden="true" />
      {label} · {time}
    </span>
  );
}
