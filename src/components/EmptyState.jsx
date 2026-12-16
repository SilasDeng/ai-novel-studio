import { Sprout } from 'lucide-react';

export default function EmptyState({ title, description, action, compact = false }) {
  return (
    <div className={`empty-state ${compact ? 'empty-state-compact' : ''}`}>
      <span className="empty-state-icon" aria-hidden="true">
        <Sprout size={24} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
