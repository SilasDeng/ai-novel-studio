import { Link } from 'react-router-dom';

export function BrandMark({ size = 38 }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="叙芽标志"
    >
      <rect width="40" height="40" rx="12" fill="currentColor" />
      <path
        d="M20 30.5V16.5"
        stroke="#F7F1E5"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M20 18.5C20.4 12.2 25.4 9.2 31.4 9.4C31 15.5 27 20 20 20.2V18.5Z"
        fill="#D77E5C"
      />
      <path
        d="M20 23C19.7 17.7 15.6 14.8 9.8 15C10.2 20.2 14.2 24 20 24.2V23Z"
        fill="#F7F1E5"
      />
      <path
        d="M20 31.2C23.2 28.7 27 27.8 31.4 28.4"
        stroke="#F7F1E5"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Brand({ className = '', compact = false }) {
  return (
    <Link to="/" className={`brand ${className}`} aria-label="叙芽 · 返回首页">
      <BrandMark size={compact ? 32 : 38} />
      <span className="brand-text">
        <span className="brand-name">叙芽</span>
        {!compact && <span className="brand-sub">XUYA</span>}
      </span>
    </Link>
  );
}

export default Brand;
