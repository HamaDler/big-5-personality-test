import { lazy, Suspense } from 'react';
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { TestProvider } from './context/TestContext';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import TestPage from './pages/TestPage';

const ResultsPage = lazy(() => import('./pages/ResultsPage'));
const InsightsPage = lazy(() => import('./pages/InsightsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));

// Vite replaces import.meta.env.DEV with false in production builds, which
// drops the import below and everything under src/dev from the bundle.
const DevTools = import.meta.env.DEV
  ? lazy(() => import('./dev/DevTools'))
  : null;

function App() {
  return (
    <TestProvider>
      <Router>
        <ScrollToTop />
        <Layout>
          <Suspense fallback={<div className="min-h-screen" />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/test" element={<TestPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Layout>
        {DevTools && (
          <Suspense fallback={null}>
            <DevTools />
          </Suspense>
        )}
        <Analytics />
      </Router>
    </TestProvider>
  );
}

export default App;
