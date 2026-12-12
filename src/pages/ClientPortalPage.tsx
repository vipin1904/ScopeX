import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  Loader2,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import {
  fetchClientApprovalViewAPI,
  submitClientApprovalDecisionAPI,
  type ClientPortalView,
} from '../services/api';

export function ClientPortalPage() {
  const { token } = useParams<{ token: string }>();
  const [view, setView] = useState<ClientPortalView | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [clientName, setClientName] = useState('');
  const [clientComment, setClientComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoadError('Missing approval token.');
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchClientApprovalViewAPI(token)
      .then((data) => {
        setView(data);
        setLoadError(null);
      })
      .catch((err) => {
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load scope link.'
        );
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleSubmit = async (decision: 'APPROVED' | 'CHANGES_REQUESTED') => {
    if (!token) return;
    if (clientName.trim().length < 2) {
      setSubmitError('Please enter your full name before submitting.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const updated = await submitClientApprovalDecisionAPI(token, {
        decision,
        clientName: clientName.trim(),
        clientComment: clientComment.trim() || undefined,
      });
      setView(updated);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not submit your response.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />
        <p className="mt-3 text-sm text-slate-600">Loading project scope...</p>
      </main>
    );
  }

  if (loadError || !view) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">
          Approval Link Unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {loadError ?? 'This approval link is invalid or no longer available.'}
        </p>
      </main>
    );
  }

  const { snapshot } = view;
  const isBlocked = view.revoked || view.expired;
  const alreadyResponded = view.decision !== 'PENDING';

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {snapshot.projectTitle}
              </h1>
              <p className="text-xs text-slate-500">
                ScopeX Client Scope Review • Version v{snapshot.scopeVersion} •
                Expires {new Date(view.expiresAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {view.decision === 'APPROVED' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              Approved {view.outdated ? '(Outdated)' : ''}
            </span>
          )}
          {view.decision === 'CHANGES_REQUESTED' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              <AlertTriangle className="h-4 w-4" />
              Changes Requested
            </span>
          )}
        </div>

        <p className="mt-4 text-sm text-slate-700">{snapshot.overview}</p>
      </div>

      {view.revoked && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <span>
            This approval link has been <strong>revoked</strong> by the developer and can no longer accept responses.
          </span>
        </div>
      )}

      {view.expired && !view.revoked && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>
            This approval link has <strong>expired</strong>. Please ask the developer for a fresh link.
          </span>
        </div>
      )}

      {view.outdated && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>
            <strong>Outdated Approval Notice:</strong> The developer updated the project scope to v{view.latestScopeVersion} after v{view.approvedVersion} was approved. A fresh approval link is required for the updated scope.
          </span>
        </div>
      )}

      {/* Original Request */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">
          Original Client Request
        </h2>
        <p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          {snapshot.originalRequest}
        </p>
      </section>

      {/* Confirmed Requirements */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">
          Confirmed Requirements ({snapshot.confirmedRequirements.length})
        </h2>
        {snapshot.confirmedRequirements.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">No confirmed requirements yet.</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {snapshot.confirmedRequirements.map((r) => (
              <li
                key={r.id}
                className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 text-sm"
              >
                <div className="font-semibold text-slate-900">{r.title}</div>
                <p className="mt-0.5 text-xs text-slate-700">{r.interpretation}</p>
                {r.exactQuote && (
                  <p className="mt-1 text-[11px] italic text-slate-500">
                    Evidence: "{r.exactQuote}"
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Unresolved Requirements & Open Questions */}
      {(snapshot.unresolvedRequirements.length > 0 ||
        snapshot.openQuestions.length > 0) && (
        <section className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Unresolved Items &amp; Open Questions (Not Yet Confirmed)
          </h2>
          {snapshot.unresolvedRequirements.map((u) => (
            <div key={u.id} className="text-xs text-slate-700">
              • <strong>{u.title}</strong> [{u.status}]: {u.interpretation}
            </div>
          ))}
          {snapshot.openQuestions.length > 0 && (
            <div className="border-t border-amber-200/70 pt-2">
              <div className="text-xs font-semibold text-slate-800">
                Questions for You:
              </div>
              <ol className="mt-1 list-decimal space-y-1 pl-4 text-xs text-slate-700">
                {snapshot.openQuestions.map((q) => (
                  <li key={q.id}>
                    <strong>[{q.priority}]</strong> {q.question}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {/* Deliverables & Definition of Done */}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Deliverables ({snapshot.deliverables.length})
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
            {snapshot.deliverables.map((d) => (
              <li key={d.id}>
                • {d.title} <span className="text-slate-500">({d.label})</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Definition of Done ({snapshot.definitionOfDone.length})
          </h2>
          {snapshot.definitionOfDone.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              No Definition of Done criteria attached yet.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
              {snapshot.definitionOfDone.map((d) => (
                <li key={d.id}>
                  • <strong>[{d.approvalStatus}]</strong> {d.criterion}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Assumptions & Exclusions */}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Assumptions
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {snapshot.assumptions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Exclusions
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {snapshot.exclusions.map((ex, i) => (
              <li key={i}>{ex}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* Client Response Box */}
      <section className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
        {alreadyResponded ? (
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">
              Response Recorded: {view.decision}
            </h2>
            <p className="text-sm text-slate-600">
              Submitted by <strong>{view.clientName}</strong> on{' '}
              {view.respondedAt
                ? new Date(view.respondedAt).toLocaleString()
                : 'recently'}
              .
            </p>
            {view.clientComment && (
              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                "{view.clientComment}"
              </p>
            )}
          </div>
        ) : isBlocked ? (
          <p className="text-sm text-slate-600">
            Submissions are disabled because this link is expired or revoked.
          </p>
        ) : (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Submit Your Scope Decision
            </h2>
            <div>
              <label
                htmlFor="client-name"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Your Full Name *
              </label>
              <input
                id="client-name"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="client-comment"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Comments or Requested Changes (optional)
              </label>
              <textarea
                id="client-comment"
                rows={3}
                value={clientComment}
                onChange={(e) => setClientComment(e.target.value)}
                placeholder="Answer open questions or note any adjustments needed..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
              >
                {submitError}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmit('APPROVED')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve Scope (v{snapshot.scopeVersion})
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmit('CHANGES_REQUESTED')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-5 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
              >
                <AlertTriangle className="h-4 w-4" />
                Request Changes
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Note: This is a project scope alignment record, not a legally binding contract.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
