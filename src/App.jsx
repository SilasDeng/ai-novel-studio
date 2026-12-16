import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import AppHeader from './components/AppHeader';
import EmptyState from './components/EmptyState';
import { useProjects } from './contexts/ProjectContext';
import CreateStartPage from './pages/CreateStartPage';
import HomePage from './pages/HomePage';
import SetupPage from './pages/SetupPage';
import WorkspacePage from './pages/WorkspacePage';
import WorksPage from './pages/WorksPage';
import { getProjectPath } from './lib/project';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function StoryEntry() {
  const { projectId } = useParams();
  const { getProject } = useProjects();
  const project = getProject(projectId);
  if (!project) return <NotFoundPage />;
  return <Navigate to={getProjectPath(project)} replace />;
}

function NotFoundPage() {
  return (
    <div className="result-page">
      <AppHeader />
      <main className="container page-shell">
        <EmptyState
          title="这一页没有找到"
          description="它可能已经搬走了，或者你输入的地址不完整。"
          action={
            <Link to="/" className="btn btn-primary">
              回到首页
            </Link>
          }
        />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/works" element={<WorksPage />} />
        <Route path="/create" element={<CreateStartPage />} />
        <Route path="/story/:projectId" element={<StoryEntry />} />
        <Route path="/story/:projectId/explore" element={<StoryEntry />} />
        <Route path="/story/:projectId/setup" element={<SetupPage />} />
        <Route path="/story/:projectId/write" element={<WorkspacePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
