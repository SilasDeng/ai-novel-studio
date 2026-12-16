import { Link } from 'react-router-dom';
import { LibraryBig } from 'lucide-react';
import Brand from './Brand';
import SaveIndicator from './SaveIndicator';

const STEPS = [
  { id: 1, label: '灵感' },
  { id: 2, label: '设定' },
  { id: 3, label: '正文' },
];

export default function FlowHeader({ stage = 1, title = '', backTo = '/works', backLabel = '作品' }) {
  return (
    <header className="flow-header">
      <div className="flow-header-inner">
        <Brand compact />
        {title && (
          <span className="flow-project-title" title={title}>
            {title}
          </span>
        )}
        <ol className="flow-steps" aria-label="创作流程">
          {STEPS.map((step) => (
            <li
              key={step.id}
              className={
                step.id === stage ? 'active' : step.id < stage ? 'done' : 'upcoming'
              }
              aria-current={step.id === stage ? 'step' : undefined}
            >
              <span>0{step.id}</span>
              {step.label}
            </li>
          ))}
        </ol>
        <div className="flow-header-actions">
          <span className="flow-save">
            <SaveIndicator label="草稿已保存" />
          </span>
          <Link to={backTo} className="flow-back-link">
            <LibraryBig size={15} aria-hidden="true" />
            {backLabel}
          </Link>
        </div>
      </div>
    </header>
  );
}
