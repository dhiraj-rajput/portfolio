import { Outlet } from 'react-router-dom';
import type { RouteRecord } from 'vite-react-ssg';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { ScrollRestorer } from './components/ScrollRestorer';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ResearchDetailPage } from './pages/ResearchDetailPage';
import { projects } from './data/projects';
import { researchEntries } from './data/research';

export const routes: RouteRecord[] = [
  {
    path: '/',
    element: (
      <ErrorBoundary>
        <ScrollRestorer />
        <Outlet />
      </ErrorBoundary>
    ),
    children: [
      {
        index: true,
        element: <App />,
      },
      {
        path: 'projects/:slug',
        element: <ProjectDetailPage />,
        getStaticPaths: () => projects.map((p) => `projects/${p.id}`),
      },
      {
        path: 'research/:slug',
        element: <ResearchDetailPage />,
        getStaticPaths: () => researchEntries.map((r) => `research/${r.id}`),
      },
      {
        path: '*',
        element: <App />,
      },
    ],
  },
];
