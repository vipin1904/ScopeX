interface WorkflowProgressProps {
  activeTab: string;
}

const STAGES = [
  { key: 'analyze', label: '1. Analyze Request' },
  { key: 'review', label: '2. Review Requirements' },
  { key: 'prepare', label: '3. Prepare Scope' },
  { key: 'approval', label: '4. Client Approval' },
  { key: 'final', label: '5. Final Document' },
];

export function WorkflowProgress({ activeTab }: WorkflowProgressProps) {
  let currentIdx = 1; // Default: 2. Review
  if (activeTab === 'brief') currentIdx = 2;
  if (activeTab === 'approval') currentIdx = 3;
  if (activeTab === 'dod' || activeTab === 'impact') currentIdx = 2;

  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {STAGES.map((stage, idx) => {
          const isCurrent = idx === currentIdx;
          const isPast = idx < currentIdx;
          return (
            <div key={stage.key} className="flex items-center gap-1.5">
              <span
                className={`rounded-md px-2 py-0.5 font-medium ${
                  isCurrent
                    ? 'bg-indigo-600 text-white'
                    : isPast
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-500'
                }`}
              >
                {stage.label}
              </span>
              {idx < STAGES.length - 1 && (
                <span className="text-slate-300" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>
      <span className="text-[11px] text-slate-400">
        Workflow progress only — human approval required
      </span>
    </div>
  );
}

export function StatusLegend() {
  return (
    <div className="no-print flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
      <span>
        <strong className="text-emerald-700">STATED</strong> Clear in message
      </span>
      <span>
        <strong className="text-amber-700">UNCLEAR</strong> Needs details
      </span>
      <span>
        <strong className="text-rose-700">MISSING</strong> Not mentioned
      </span>
      <span>
        <strong className="text-indigo-700">SUGGESTED</strong> Recommended
      </span>
      <span>
        <strong className="text-emerald-800">APPROVED</strong> Human accepted
      </span>
      <span>
        <strong className="text-rose-700">UNSUPPORTED</strong> Unverified quote
      </span>
    </div>
  );
}
