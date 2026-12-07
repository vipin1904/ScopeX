import { Check } from 'lucide-react';
import type { ScopeDraft } from '../types/scope';

interface WorkflowProgressProps {
  draft: ScopeDraft;
  activeTab: string;
}

export function WorkflowProgress({ draft, activeTab }: WorkflowProgressProps) {
  const hasReviewedEvidence = draft.requirements.some(
    (r) => r.humanEdited || r.approvalStatus !== 'PENDING'
  );
  const visitedQuestions = activeTab === 'questions' || draft.questions.length === 0;
  const visitedBrief = activeTab === 'brief' || Boolean(draft.customBriefMarkdown);

  const steps = [
    { label: '1. Request received', done: true },
    { label: '2. Requirements identified', done: draft.requirements.length > 0 },
    { label: '3. Evidence reviewed', done: hasReviewedEvidence },
    { label: '4. Questions checked', done: visitedQuestions },
    { label: '5. Brief ready', done: visitedBrief },
  ];

  return (
    <section className="no-print rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {steps.map((step, idx) => (
            <div key={step.label} className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  step.done
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {step.done && <Check className="h-3 w-3" />}
                {step.label}
              </span>
              {idx < steps.length - 1 && (
                <span className="text-slate-300" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          ))}
        </div>
        <span className="text-[11px] text-slate-500">
          Workflow progress only — does not mean all requirements are approved.
        </span>
      </div>
    </section>
  );
}

export function StatusLegend() {
  const items = [
    {
      name: 'STATED',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      desc: 'The client clearly mentioned this.',
    },
    {
      name: 'UNCLEAR',
      color: 'bg-amber-50 text-amber-800 border-amber-200',
      desc: 'Mentioned, but more information is required.',
    },
    {
      name: 'MISSING',
      color: 'bg-rose-50 text-rose-700 border-rose-200',
      desc: 'The client did not mention this important decision.',
    },
    {
      name: 'SUGGESTED',
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      desc: 'ScopeX recommends considering this (not requested).',
    },
    {
      name: 'APPROVED',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      desc: 'A human reviewed and accepted this item.',
    },
  ];

  return (
    <div className="no-print flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
      <span className="font-semibold text-slate-700">Status Guide:</span>
      {items.map((item) => (
        <span key={item.name} className="inline-flex items-center gap-1.5">
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${item.color}`}
          >
            {item.name}
          </span>
          <span>{item.desc}</span>
        </span>
      ))}
    </div>
  );
}
