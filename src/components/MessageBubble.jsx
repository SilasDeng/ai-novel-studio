import { Sparkles } from 'lucide-react';

export default function MessageBubble({ role = 'assistant', children, label, className = '' }) {
  const isUser = role === 'user';
  return (
    <div className={`message-row ${isUser ? 'message-row-user' : 'message-row-ai'} ${className}`}>
      {!isUser && (
        <span className="message-avatar" aria-hidden="true">
          <Sparkles size={15} />
        </span>
      )}
      <div className="message-content-wrap">
        {label && <span className="message-label">{label}</span>}
        <div className="message-bubble">{children}</div>
      </div>
    </div>
  );
}
