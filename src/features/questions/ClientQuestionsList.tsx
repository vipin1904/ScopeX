import { useState } from 'react';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import type { ClientQuestionItem, QuestionPriority } from '../../types/scope';
import { copyToClipboard } from '../../utils/clipboard';

interface ClientQuestionsListProps {
  questions: ClientQuestionItem[];
  onChange: (updated: ClientQuestionItem[]) => void;
}

const PRIORITY_STYLES: Record<QuestionPriority, string> = {
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  Low: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function ClientQuestionsList({
  questions,
  onChange,
}: ClientQuestionsListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyOne = async (q: ClientQuestionItem) => {
    const ok = await copyToClipboard(q.question);
    if (ok) {
      setCopiedId(q.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const handleCopyAll = async () => {
    const text = questions
      .map(
        (q, i) =>
          `${i + 1}. [${q.priority}] ${q.question}\n   Why it matters: ${q.whyItMatters}`
      )
      .join('\n\n');
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    }
  };

  const markResolved = (id: string) => {
    onChange(questions.filter((q) => q.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Client Questions
          </h2>
          <p className="text-xs text-slate-600">
            Clear questions to send to your client before quoting or building.
          </p>
        </div>

        {questions.length > 0 && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copiedAll ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied All!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy All Questions
              </>
            )}
          </button>
        )}
      </div>

      {questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          All client questions are resolved.
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                    PRIORITY_STYLES[q.priority]
                  }`}
                >
                  {q.priority} Priority
                </span>
              </div>

              <p className="mt-2.5 text-sm font-semibold text-slate-900">
                {q.question}
              </p>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                <strong className="font-medium text-slate-700">
                  Why it matters:
                </strong>{' '}
                {q.whyItMatters}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => handleCopyOne(q)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {copiedId === q.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Question
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => markResolved(q.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 hover:border-emerald-200 hover:bg-emerald-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark as Resolved
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
