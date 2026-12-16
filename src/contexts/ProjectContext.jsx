import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createProject as buildProject, normalizeProject, nowIso, uid } from '../lib/project';
import { createSampleProject } from '../data/sampleProject';

const STORAGE_KEY = 'xuya.projects.v1';
const ProjectContext = createContext(null);

function loadProjects() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeProject);
  } catch (error) {
    console.warn('读取本地作品失败，将使用空列表。', error);
    return [];
  }
}

export function ProjectProvider({ children }) {
  const [projects, setProjects] = useState(loadProjects);
  const [saveState, setSaveState] = useState({ status: 'saved', at: Date.now() });
  const projectsRef = useRef(projects);
  const saveTimerRef = useRef(null);

  projectsRef.current = projects;

  const writeStorage = useCallback((nextProjects) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProjects));
      setSaveState({ status: 'saved', at: Date.now() });
      return true;
    } catch (error) {
      console.warn('保存本地作品失败。', error);
      setSaveState({ status: 'error', at: Date.now() });
      return false;
    }
  }, []);

  useEffect(() => {
    setSaveState((current) => ({ ...current, status: 'saving' }));
    window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      writeStorage(projectsRef.current);
    }, 320);
    return () => window.clearTimeout(saveTimerRef.current);
  }, [projects, writeStorage]);

  useEffect(() => {
    function flush() {
      window.clearTimeout(saveTimerRef.current);
      writeStorage(projectsRef.current);
    }
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, [writeStorage]);

  const createProject = useCallback((idea, { startExploring = false } = {}) => {
    const project = buildProject(idea);
    if (startExploring) {
      project.exploreMessages = [
        {
          id: uid('msg'),
          role: 'user',
          content: idea.trim(),
          createdAt: nowIso(),
        },
      ];
      project.explorePending = true;
    }
    setProjects((current) => [project, ...current]);
    return project;
  }, []);

  const updateProject = useCallback((projectId, updater) => {
    setProjects((current) =>
      current.map((project) => {
        if (project.id !== projectId) return project;
        const next = typeof updater === 'function' ? updater(project) : updater;
        if (!next) return project;
        return { ...next, updatedAt: new Date().toISOString() };
      }),
    );
  }, []);

  const deleteProject = useCallback((projectId) => {
    setProjects((current) => current.filter((project) => project.id !== projectId));
  }, []);

  const ensureSampleProject = useCallback(() => {
    const existing = projectsRef.current.find((project) => project.isSample);
    if (existing) return existing;
    const sample = createSampleProject();
    setProjects((current) => [sample, ...current]);
    return sample;
  }, []);

  const saveNow = useCallback(() => {
    window.clearTimeout(saveTimerRef.current);
    return writeStorage(projectsRef.current);
  }, [writeStorage]);

  const getProject = useCallback(
    (projectId) => projects.find((project) => project.id === projectId) || null,
    [projects],
  );

  const value = useMemo(
    () => ({
      projects,
      saveState,
      createProject,
      updateProject,
      deleteProject,
      ensureSampleProject,
      getProject,
      saveNow,
    }),
    [
      projects,
      saveState,
      createProject,
      updateProject,
      deleteProject,
      ensureSampleProject,
      getProject,
      saveNow,
    ],
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProjects() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error('useProjects must be used within ProjectProvider');
  return context;
}
