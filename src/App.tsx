import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { useTheme } from './hooks/useTheme';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { DraftsPage } from './pages/DraftsPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { WorkspacePage } from './pages/WorkspacePage';

export function App() {
  const { theme, setTheme, toggleTheme } = useTheme();

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar theme={theme} onToggleTheme={toggleTheme} />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/workspace/:id" element={<WorkspacePage />} />
          <Route path="/approve/:token" element={<ClientPortalPage />} />
          <Route path="/drafts" element={<DraftsPage />} />
          <Route
            path="/how-it-works"
            element={<HowItWorksPage theme={theme} onSelectTheme={setTheme} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
