import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FileCheck2,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Moon,
  PlusCircle,
  Sun,
  X,
} from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';
import { loadAllDrafts } from '../services/draftStorage';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const latestDraft = loadAllDrafts()[0];
  const workspacePath = latestDraft ? `/workspace/${latestDraft.id}` : '/';

  const linkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <FileCheck2 className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900">
            SCOPEX
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Main navigation"
        >
          <Link
            to={workspacePath}
            className={linkClass(location.pathname.startsWith('/workspace'))}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Workspace</span>
          </Link>
          <Link
            to="/drafts"
            className={linkClass(location.pathname === '/drafts')}
          >
            <FolderOpen className="h-4 w-4" />
            <span>My Projects</span>
          </Link>
          <Link
            to="/how-it-works"
            className={linkClass(location.pathname === '/how-it-works')}
          >
            <HelpCircle className="h-4 w-4" />
            <span>How It Works</span>
          </Link>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'White theme' : 'Dark theme'}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-slate-600" />
            )}
          </button>
          <Link
            to="/#analyze-input"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            New Analysis
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <Link
              to={workspacePath}
              onClick={() => setMobileOpen(false)}
              className={linkClass(location.pathname.startsWith('/workspace'))}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Workspace</span>
            </Link>
            <Link
              to="/drafts"
              onClick={() => setMobileOpen(false)}
              className={linkClass(location.pathname === '/drafts')}
            >
              <FolderOpen className="h-4 w-4" />
              <span>My Projects</span>
            </Link>
            <Link
              to="/how-it-works"
              onClick={() => setMobileOpen(false)}
              className={linkClass(location.pathname === '/how-it-works')}
            >
              <HelpCircle className="h-4 w-4" />
              <span>How It Works</span>
            </Link>
          </nav>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>White Theme</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-600" />
                  <span>Dark Theme</span>
                </>
              )}
            </button>
            <Link
              to="/#analyze-input"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              New Analysis
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
