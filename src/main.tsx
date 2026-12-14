import { ViteReactSSG } from 'vite-react-ssg';
import './fonts.css';
import './index.css';
import { routes } from './routes';

// Pre-rendered at build time (vite-react-ssg) into static routes so crawlers
// and AI bots receive dedicated HTML for the home page, projects, and research.
export const createRoot = ViteReactSSG({ routes });
