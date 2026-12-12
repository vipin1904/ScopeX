import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ScopeDraft } from '../types/scope';

interface OpenDecisionsSummaryProps {
  draft: ScopeDraft;
}

export function OpenDecisionsSummary({ draft }: OpenDecisionsSummaryProps) {
  const [showDetails, setShowDetails] = useState(false);

  const activeReqs = draft.requirements.filter((r) => r.approvalStatus !== 'REJECTED');
  const totalReqs = activeReqs.length;
  const approvedCount = activeReqs.filter((r) => r.approvalStatus === 'APPROVED').length;
  const unclearCount = activeReqs.filter((r) => r.status === 'UNCLEAR').length;
  const missingCount = draft.missingDecisions.filter((m) => m.status === 'MISSING').length;

  const verifiedQuotes = activeReqs.filter((r) => r.evidence.verified).length;
  const unverifiedQuotes = totalReqs - verifiedQuotes;
  const statedCount = activeReqs.filter((r) => r.status === 'STATED').length;
  const suggestedCount = activeReqs.filter((r) => r.status === 'SUGGESTED').length;
  const pendingCount = activeReqs.filter((r) => r.approvalStatus === 'PENDING').length;
  const criticalQuestions = draft.questions.filter((q) => q.priority === 'High').length;

  return (
    <section className="no-print rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
          <span className="font-semibold text-slate-900">
            {totalReqs} Requirements
          </span>
          <span className="text-slate-300" aria-hidden="true">|</span>
          <span className="font-medium text-emerald-700">
            {approvedCount} Approved
          </span>
          <span className="text-slate-300" aria-hidden="true">|</span>
          <span className="font-medium text-amber-700">
            {unclearCount} Need Clarification
          </span>
          <span className="text-slate-300" aria-hidden="true">|</span>
          <span className="font-medium text-rose-700">
            {missingCount} Missing Decisions
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          {showDetails ? (
            <>
              Hide Details <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              View Details <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {showDetails && (
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
          <span>Verified Quotes: <strong>{verifiedQuotes}</strong></span>
          <span>No Quote: <strong>{unverifiedQuotes}</strong></span>
          <span>Stated: <strong>{statedCount}</strong></span>
          <span>Suggested: <strong>{suggestedCount}</strong></span>
          <span>Pending Approval: <strong>{pendingCount}</strong></span>
          <span>High-Priority Questions: <strong>{criticalQuestions}</strong></span>
        </div>
      )}
    </section>
  );
}
