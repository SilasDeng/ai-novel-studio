import { NavLink, Link } from 'react-router-dom';
import { ArrowUpRight, Feather } from 'lucide-react';
import Brand from './Brand';
import PreviewBadge from './PreviewBadge';

export default function AppHeader({ className = '' }) {
  return (
    <header className={`site-header ${className}`}>
      <div className="container site-header-inner">
        <Brand />
        <nav className="site-nav" aria-label="主导航">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            首页
          </NavLink>
          <NavLink to="/works" className={({ isActive }) => (isActive ? 'active' : '')}>
            我的作品
          </NavLink>
        </nav>
        <div className="site-header-actions">
          <PreviewBadge compact />
          <Link to="/create" className="btn btn-primary btn-small header-cta">
            <Feather size={15} aria-hidden="true" />
            开始创作
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
