import { Link, useLocation } from 'react-router-dom';
import { FileCheck2, FolderOpen, HelpCircle, PlusCircle } from 'lucide-react';

export function Navbar() {
  const location = useLocation();

  const linkClass = (path: string) => {
    const active = location.pathname === path;
    return `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              ScopeX
            </span>
            <p className="hidden text-xs text-slate-500 sm:block">
              Make project requirements clear before development begins.
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main navigation">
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
      </div>
    </header>
  );
}
