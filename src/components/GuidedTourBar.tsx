import { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';

const GUIDE_DISMISSED_KEY = 'scopex_guide_dismissed_v1';

interface GuideStep {
  title: string;
  description: string;
  suggestedTab?: 'ledger' | 'questions' | 'brief';
}

const GUIDE_STEPS: GuideStep[] = [
  {
    title: 'Start with a sample client request.',
    description:
      'ScopeX analyzed the pasted client message and kept the exact original text visible on the left for verification.',
    suggestedTab: 'ledger',
  },
  {
    title: 'See how requirements are identified.',
    description:
      'Each item is classified as STATED, UNCLEAR, MISSING, or SUGGESTED so nothing is hidden.',
    suggestedTab: 'ledger',
  },
  {
    title: 'Click a requirement to inspect its evidence.',
    description:
      'Selecting any row highlights the exact quote in the original message and separates Verified Quote, Interpretation, and Human Approval.',
    suggestedTab: 'ledger',
  },
  {
    title: 'Approve or reject a requirement.',
    description:
      'Use Approve or Reject in the Scope Ledger. Only human-approved or stated items enter confirmed scope.',
    suggestedTab: 'ledger',
  },
  {
    title: 'Review unanswered client questions.',
    description:
      'Open Client Questions to see prioritized, plain-English questions ready to copy and send to your client.',
    suggestedTab: 'questions',
  },
  {
    title: 'Generate a project scope.',
    description:
      'Review Definition of Done, share a Client Approval link, or download the final Project Scope & Approval Document PDF.',
    suggestedTab: 'brief',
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
  const [stepIndex, setStepIndex] = useState(0);
  const [completed, setCompleted] = useState(false);

  if (dismissed) return null;

  const current = GUIDE_STEPS[stepIndex];
  const isLast = stepIndex === GUIDE_STEPS.length - 1;

  const dismissForever = () => {
    try {
      localStorage.setItem(GUIDE_DISMISSED_KEY, 'true');
    } catch {
      // ignore storage errors
    }
    setDismissed(true);
  };

  const handleNext = () => {
    if (isLast) {
      setCompleted(true);
      try {
        localStorage.setItem(GUIDE_DISMISSED_KEY, 'true');
      } catch {
        // ignore
      }
      return;
    }
    const nextIdx = stepIndex + 1;
    setStepIndex(nextIdx);
    const tab = GUIDE_STEPS[nextIdx].suggestedTab;
    if (tab && onSelectTab) onSelectTab(tab);
  };

  const handleBack = () => {
    if (stepIndex === 0) return;
    const prevIdx = stepIndex - 1;
    setStepIndex(prevIdx);
    const tab = GUIDE_STEPS[prevIdx].suggestedTab;
    if (tab && onSelectTab) onSelectTab(tab);
  };

  if (completed) {
    return (
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            <strong>Walkthrough complete!</strong> You are ready to review, approve, and share this project scope.
          </span>
        </div>
        <button
          type="button"
          onClick={dismissForever}
          className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Guided first-time walkthrough"
      className="no-print rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 shadow-sm"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-indigo-600" />
            <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              Quick Guide • Step {stepIndex + 1} of {GUIDE_STEPS.length}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            {current.title}
          </h3>
          <p className="text-xs text-slate-600">{current.description}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleBack}
            disabled={stepIndex === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {isLast ? 'Finish' : 'Next'}
            {!isLast && <ChevronRight className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={dismissForever}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-white hover:text-slate-800"
          >
            <X className="h-3.5 w-3.5" />
            Skip
          </button>
        </div>
      </div>

      {/* Progress dots */}
      <div className="mt-3 flex gap-1.5" aria-hidden="true">
        {GUIDE_STEPS.map((_, idx) => (
          <div
            key={idx}
            className={`h-1 flex-1 rounded-full transition-colors ${
              idx <= stepIndex ? 'bg-indigo-600' : 'bg-indigo-200'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
