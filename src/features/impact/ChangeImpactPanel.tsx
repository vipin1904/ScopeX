import {
  AlertTriangle,
  Check,
  Clock,
  GitCompare,
  Search,
  X,
} from 'lucide-react';
import type {
  ImpactDecision,
  ImpactSeverity,
  RequirementChangeRecord,
} from '../../types/scope';

interface ChangeImpactPanelProps {
  changeHistory: RequirementChangeRecord[];
  onUpdateImpactDecision: (
    changeId: string,
    impactId: string,
    decision: ImpactDecision
  ) => void;
}

const SEVERITY_BADGE: Record<ImpactSeverity, string> = {
  'Direct impact': 'bg-rose-50 text-rose-700 border-rose-200',
  'Possible impact — review required':
    'bg-amber-50 text-amber-800 border-amber-200',
  'No identified impact': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function ChangeImpactPanel({
  changeHistory,
  onUpdateImpactDecision,
}: ChangeImpactPanelProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Change-Impact Analysis &amp; History
        </h2>
        <p className="text-xs text-slate-600">
          Whenever an approved requirement is edited in the Scope Ledger, ScopeX runs rule-based dependency checks and records the change here without silently modifying other approved items.
        </p>
      </div>

      {changeHistory.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <GitCompare className="mx-auto h-8 w-8 text-slate-300" />
          <h3 className="mt-2 text-sm font-semibold text-slate-800">
            No approved-requirement changes yet
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Approve a requirement in the Scope Ledger, then edit it (for example, add "refunds and recurring subscriptions") to see its impact report here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {changeHistory.map((record) => (
            <div
              key={record.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-semibold text-slate-900">
                    Edited Approved Requirement: {record.requirementTitle}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(record.changedAt).toLocaleString()}
                </span>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="font-semibold text-slate-500">Previous Version</div>
                  <div className="mt-1 font-medium text-slate-800">
                    {record.previousTitle}
                  </div>
                  <p className="mt-1 text-slate-600">
                    {record.previousInterpretation}
                  </p>
                </div>
                <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3 text-xs">
                  <div className="font-semibold text-indigo-700">Updated Version</div>
                  <div className="mt-1 font-medium text-slate-900">
                    {record.newTitle}
                  </div>
                  <p className="mt-1 text-slate-700">{record.newInterpretation}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Identified Downstream Impacts ({record.impacts.length})
                </div>
                {record.impacts.map((imp) => (
                  <div
                    key={imp.id}
                    className={`flex flex-col justify-between gap-3 rounded-lg border p-3 sm:flex-row sm:items-center ${
                      imp.decision === 'dismissed'
                        ? 'border-slate-200 bg-slate-50 opacity-60'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                            SEVERITY_BADGE[imp.severity]
                          }`}
                        >
                          {imp.severity}
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                          {imp.category}
                        </span>
                        <span className="text-xs font-semibold text-slate-900">
                          {imp.targetTitle}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{imp.reason}</p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateImpactDecision(record.id, imp.id, 'accepted')
                        }
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                          imp.decision === 'accepted'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateImpactDecision(record.id, imp.id, 'investigating')
                        }
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                          imp.decision === 'investigating'
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Search className="h-3.5 w-3.5" />
                        Investigate
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateImpactDecision(record.id, imp.id, 'dismissed')
                        }
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                          imp.decision === 'dismissed'
                            ? 'border-slate-300 bg-slate-100 text-slate-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <X className="h-3.5 w-3.5" />
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
