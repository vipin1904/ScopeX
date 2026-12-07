import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { ScopeDraft } from '../types/scope';

interface OpenDecisionsSummaryProps {
  draft: ScopeDraft;
}

export function OpenDecisionsSummary({ draft }: OpenDecisionsSummaryProps) {
  const activeReqs = draft.requirements.filter((r) => r.approvalStatus !== 'REJECTED');
  const totalReqs = activeReqs.length;
  const verifiedQuotes = activeReqs.filter((r) => r.evidence.verified).length;
  const unverifiedQuotes = totalReqs - verifiedQuotes;
  const statedCount = activeReqs.filter((r) => r.status === 'STATED').length;
  const unclearCount = activeReqs.filter((r) => r.status === 'UNCLEAR').length;
  const missingCount = draft.missingDecisions.filter((m) => m.status === 'MISSING').length;
  const suggestedCount = activeReqs.filter((r) => r.status === 'SUGGESTED').length;
  const approvedCount = activeReqs.filter((r) => r.approvalStatus === 'APPROVED').length;
  const pendingApprovalCount = activeReqs.filter((r) => r.approvalStatus === 'PENDING').length;
  const criticalQuestions = draft.questions.filter((q) => q.priority === 'High').length;

  const openDecisions = unclearCount + missingCount;

  const unresolvedTopics = [
    ...activeReqs.filter((r) => r.status === 'UNCLEAR').map((r) => r.title.toLowerCase()),
    ...draft.missingDecisions
      .filter((m) => m.status === 'MISSING')
      .slice(0, 3)
      .map((m) => m.title.toLowerCase()),
  ].slice(0, 4);

  let readinessMessage = '';
  if (openDecisions > 3 || criticalQuestions > 0) {
    readinessMessage = `Several important decisions are still open (${openDecisions} open decisions, ${criticalQuestions} high-priority questions). Confirm ${
      unresolvedTopics.length > 0 ? unresolvedTopics.join(', ') : 'unresolved details'
    } before estimating development effort.`;
  } else if (openDecisions > 0 || pendingApprovalCount > 0) {
    readinessMessage = `Your request is relatively clear, but ${
      openDecisions > 0
        ? `${openDecisions} open ${openDecisions === 1 ? 'decision' : 'decisions'} (${unresolvedTopics.join(', ')})`
        : `${pendingApprovalCount} pending human approvals`
    } still need confirmation before work begins.`;
  } else {
    readinessMessage =
      'All identified decisions are resolved and requirements have been reviewed. Verify the Project Brief before sharing.';
  }

  return (
    <section className="no-print rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          {openDecisions > 0 || criticalQuestions > 0 ? (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          )}
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Scope Completeness Summary
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">{readinessMessage}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
          <StatPill label="Total Reqs" value={totalReqs} />
          <StatPill label="Verified Quotes" value={verifiedQuotes} tone="emerald" />
          <StatPill label="No Quote" value={unverifiedQuotes} />
          <StatPill label="Stated" value={statedCount} tone="emerald" />
          <StatPill label="Unclear" value={unclearCount} tone="amber" />
          <StatPill label="Missing" value={missingCount} tone="rose" />
          <StatPill label="Suggested" value={suggestedCount} tone="indigo" />
          <StatPill label="Approved" value={approvedCount} tone="indigo" />
          <StatPill label="Pending" value={pendingApprovalCount} />
          <StatPill label="Critical Qs" value={criticalQuestions} tone="rose" />
        </div>
      </div>
    </section>
  );
}

function StatPill({
  label,
  value,
  tone = 'slate',
}: {
  label: string;
  value: number;
  tone?: 'slate' | 'emerald' | 'amber' | 'rose' | 'indigo';
}) {
  const toneClasses: Record<string, string> = {
    slate: 'bg-slate-50 border-slate-200 text-slate-700',
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    amber: 'bg-amber-50 border-amber-200 text-amber-800',
    rose: 'bg-rose-50 border-rose-200 text-rose-800',
    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-800',
  };

  return (
    <div
      className={`rounded-lg border px-2 py-1.5 text-center ${toneClasses[tone]}`}
    >
      <div className="text-base font-bold leading-tight">{value}</div>
      <div className="text-[11px] font-medium opacity-80">{label}</div>
    </div>
  );
}
