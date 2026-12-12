import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FolderOpen, PlusCircle, Trash2 } from 'lucide-react';
import { deleteDraft, loadAllDrafts } from '../services/draftStorage';
import { PROJECT_TYPE_OPTIONS, type ScopeDraft } from '../types/scope';

export function DraftsPage() {
  const [drafts, setDrafts] = useState<ScopeDraft[]>(() => loadAllDrafts());

  const handleDelete = (id: string) => {
    deleteDraft(id);
    setDrafts(loadAllDrafts());
  };

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Projects</h1>
          <p className="text-sm text-slate-600">
            Your project scopes are saved locally in your browser. No account required.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <PlusCircle className="h-4 w-4" />
          New Analysis
        </Link>
      </div>

      {drafts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FolderOpen className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            No saved drafts yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Analyze a client request or try the sample request to create your first scope draft.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Start New Analysis
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {drafts.map((draft) => {
            const typeLabel =
              PROJECT_TYPE_OPTIONS.find((o) => o.value === draft.projectType)
                ?.label ?? draft.projectType;
            const openCount =
              draft.requirements.filter(
                (r) => r.status === 'UNCLEAR' && r.approvalStatus !== 'REJECTED'
              ).length +
              draft.missingDecisions.filter((m) => m.status === 'MISSING').length;

            return (
              <div
                key={draft.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-base font-semibold text-slate-900">
                      {draft.title}
                    </h2>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      {typeLabel}
                    </span>
                  </div>
                  <p className="line-clamp-1 text-xs text-slate-500">
                    {draft.originalRequest}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>{openCount} open decisions</span>
                    <span>•</span>
                    <span>
                      Updated {new Date(draft.updatedAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to={`/workspace/${draft.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    Open
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(draft.id)}
                    title="Delete draft"
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
