import { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from 'lucide-react';

const GUIDE_DISMISSED_KEY = 'scopex_guide_dismissed_v1';

const GUIDE_STEPS = [
  {
    title: 'Review extracted requirements',
    description:
      'Check each requirement card against the original client message on the left.',
    tab: 'ledger' as const,
  },
  {
    title: 'Inspect quotes & potential issues',
    description:
      'Click any requirement to highlight the client’s exact words in the original message.',
    tab: 'ledger' as const,
  },
  {
    title: 'Approve or reject items',
    description:
      'Only items you approve (or clearly stated items) enter your confirmed project scope.',
    tab: 'ledger' as const,
  },
  {
    title: 'Review client questions',
    description:
      'Copy prioritized plain-English questions to clarify unclear or missing details.',
    tab: 'questions' as const,
  },
  {
    title: 'Prepare brief & share for approval',
    description:
      'Review the Project Brief, download the PDF, or share a private Client Approval link.',
    tab: 'brief' as const,
  },
];

interface GuidedTourBarProps {
  onSelectTab?: (tab: 'ledger' | 'questions' | 'brief') => void;
}

export function GuidedTourBar({ onSelectTab }: GuidedTourBarProps) {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(GUIDE_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [collapsed, setCollapsed] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  if (dismissed) return null;

  const current = GUIDE_STEPS[stepIndex];
  const isLast = stepIndex === GUIDE_STEPS.length - 1;

  const dismissForever = () => {
    try {
      localStorage.setItem(GUIDE_DISMISSED_KEY, 'true');
    } catch {
      // ignore
    }
    setDismissed(true);
  };

  const goTo = (nextIdx: number) => {
    setStepIndex(nextIdx);
    const tab = GUIDE_STEPS[nextIdx]?.tab;
    if (tab && onSelectTab) onSelectTab(tab);
  };

  return (
    <div
      aria-label="Quick guide"
      className="no-print rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-2.5 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-indigo-700">
            Step {stepIndex + 1} of {GUIDE_STEPS.length} — {current.title}
          </span>
          {!collapsed && (
            <span className="text-slate-600">{current.description}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {!collapsed && (
            <>
              <button
                type="button"
                onClick={() => stepIndex > 0 && goTo(stepIndex - 1)}
                disabled={stepIndex === 0}
                className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3 w-3" />
                Back
              </button>
              <button
                type="button"
                onClick={() => (isLast ? dismissForever() : goTo(stepIndex + 1))}
                className="inline-flex items-center gap-0.5 rounded-md bg-indigo-600 px-2.5 py-1 font-semibold text-white hover:bg-indigo-700"
              >
                {isLast ? 'Done' : 'Next'}
                {!isLast && <ChevronRight className="h-3 w-3" />}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((p) => !p)}
            aria-label={collapsed ? 'Expand guide' : 'Collapse guide'}
            className="rounded-md p-1 text-slate-500 hover:bg-white"
          >
            {collapsed ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={dismissForever}
            className="inline-flex items-center gap-0.5 rounded-md px-2 py-1 font-medium text-slate-500 hover:bg-white hover:text-slate-800"
          >
            <X className="h-3 w-3" />
            Skip Guide
          </button>
        </div>
      </div>
    </div>
  );
}
