import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { AmbiguityFinding, AmbiguityKind } from '../../types/scope';

interface AmbiguityFindingsPanelProps {
  findings: AmbiguityFinding[];
  onSelectPhrase: (finding: AmbiguityFinding) => void;
}

const KIND_LABELS: Record<AmbiguityKind, { label: string; tone: string }> = {
  vague_word: {
    label: 'Vague wording',
    tone: 'text-amber-800 bg-amber-50 border-amber-200',
  },
  ambiguous_requirement: {
    label: 'Unclear requirement',
    tone: 'text-amber-800 bg-amber-50 border-amber-200',
  },
  possible_conflict: {
    label: 'Possible conflict',
    tone: 'text-rose-700 bg-rose-50 border-rose-200',
  },
  relative_date: {
    label: 'Relative date',
    tone: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
  incomplete_spec: {
    label: 'Incomplete spec',
    tone: 'text-slate-700 bg-slate-100 border-slate-200',
  },
};

export function AmbiguityFindingsPanel({
  findings,
  onSelectPhrase,
}: AmbiguityFindingsPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (findings.length === 0) return null;

  return (
    <section className="no-print rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Potential Issues ({findings.length})
        </h2>
        <span className="text-[11px] text-slate-400">Click to inspect</span>
      </div>

      <div className="divide-y divide-slate-100">
        {findings.map((finding) => {
          const badge = KIND_LABELS[finding.kind];
          const isOpen = expandedId === finding.id;

          return (
            <div key={finding.id} className="py-2 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => {
                  setExpandedId(isOpen ? null : finding.id);
                  onSelectPhrase(finding);
                }}
                className="flex w-full items-center justify-between gap-2 py-1 text-left"
              >
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-slate-900">
                    {badge.label} — "{finding.phrase}"
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.tone}`}
                  >
                    {finding.priority}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="mt-1.5 space-y-1 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                  <p>
                    <strong className="text-slate-700">Why it matters:</strong>{' '}
                    {finding.explanation}
                  </p>
                  <p className="text-indigo-700">
                    <strong>Ask the client:</strong> {finding.suggestedQuestion}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
