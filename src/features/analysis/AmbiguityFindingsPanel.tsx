import { AlertTriangle, HelpCircle, Search } from 'lucide-react';
import type { AmbiguityFinding, AmbiguityKind } from '../../types/scope';

interface AmbiguityFindingsPanelProps {
  findings: AmbiguityFinding[];
  onSelectPhrase: (finding: AmbiguityFinding) => void;
}

const KIND_LABELS: Record<AmbiguityKind, { label: string; style: string }> = {
  vague_word: {
    label: 'Vague Word',
    style: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  ambiguous_requirement: {
    label: 'Ambiguous Requirement',
    style: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  possible_conflict: {
    label: 'Possible Conflict (Human Review)',
    style: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  relative_date: {
    label: 'Relative Date',
    style: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  incomplete_spec: {
    label: 'Incomplete Tech Spec',
    style: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export function AmbiguityFindingsPanel({
  findings,
  onSelectPhrase,
}: AmbiguityFindingsPanelProps) {
  if (findings.length === 0) return null;

  return (
    <section className="no-print rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Ambiguity &amp; Possible Conflict Findings ({findings.length})
          </h2>
        </div>
        <span className="text-xs text-slate-500">
          Click any finding to highlight the exact phrase in the original message
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {findings.map((finding) => {
          const badge = KIND_LABELS[finding.kind];
          return (
            <button
              key={finding.id}
              type="button"
              onClick={() => onSelectPhrase(finding)}
              className="group rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/30"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.style}`}
                >
                  {badge.label}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  {finding.priority} Priority
                </span>
              </div>

              <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <Search className="h-3.5 w-3.5 text-indigo-600" />
                <span>Phrase: "{finding.phrase}"</span>
              </div>

              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {finding.explanation}
              </p>

              <p className="mt-2 flex items-start gap-1.5 text-xs text-indigo-800">
                <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                <span>{finding.suggestedQuestion}</span>
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
