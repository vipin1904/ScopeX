import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FileCheck2,
  FolderOpen,
  HelpCircle,
  Menu,
  PlusCircle,
  X,
} from 'lucide-react';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = (path: string) => {
    const active = location.pathname === path;
    return `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;
  };

  const handleStartFree = () => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      document
        .getElementById('analyze-input')
        ?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#analyze-input');
    }
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <FileCheck2 className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            ScopeX
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Main navigation"
        >
          <Link to="/" className={linkClass('/')}>
            <PlusCircle className="h-4 w-4" />
            <span>New Analysis</span>
          </Link>
          <Link to="/drafts" className={linkClass('/drafts')}>
            <FolderOpen className="h-4 w-4" />
            <span>My Drafts</span>
          </Link>
          <Link to="/how-it-works" className={linkClass('/how-it-works')}>
            <HelpCircle className="h-4 w-4" />
            <span>How It Works</span>
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="text-xs text-slate-500">No sign-up required</span>
          <button
            type="button"
            onClick={handleStartFree}
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            Start Free
          </button>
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
              to="/"
              onClick={() => setMobileOpen(false)}
              className={linkClass('/')}
            >
              <PlusCircle className="h-4 w-4" />
              <span>New Analysis</span>
            </Link>
            <Link
              to="/drafts"
              onClick={() => setMobileOpen(false)}
              className={linkClass('/drafts')}
            >
              <FolderOpen className="h-4 w-4" />
              <span>My Drafts</span>
            </Link>
            <Link
              to="/how-it-works"
              onClick={() => setMobileOpen(false)}
              className={linkClass('/how-it-works')}
            >
              <HelpCircle className="h-4 w-4" />
              <span>How It Works</span>
            </Link>
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xs text-slate-500">No sign-up required</span>
            <button
              type="button"
              onClick={handleStartFree}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Start Free
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
