import { useState } from 'react';
import { Check, Copy, Edit3, Save, Trash2, X } from 'lucide-react';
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuestion, setEditQuestion] = useState('');
  const [editWhy, setEditWhy] = useState('');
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

  const startEdit = (q: ClientQuestionItem) => {
    setEditingId(q.id);
    setEditQuestion(q.question);
    setEditWhy(q.whyItMatters);
  };

  const saveEdit = (id: string) => {
    if (!editQuestion.trim()) return;
    onChange(
      questions.map((q) =>
        q.id === id
          ? { ...q, question: editQuestion.trim(), whyItMatters: editWhy.trim() }
          : q
      )
    );
    setEditingId(null);
  };

  const removeQuestion = (id: string) => {
    onChange(questions.filter((q) => q.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Client Clarification Questions
          </h2>
          <p className="text-xs text-slate-600">
            Prioritized, plain-English questions ready to send to your client before quoting or coding.
          </p>
        </div>

        {questions.length > 0 && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
          No open clarification questions.
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q, index) => {
            const isEditing = editingId === q.id;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <textarea
                      rows={2}
                      value={editQuestion}
                      onChange={(e) => setEditQuestion(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={editWhy}
                      onChange={(e) => setEditWhy(e.target.value)}
                      placeholder="Why it matters"
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-md px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100"
                      >
                        <X className="inline h-3.5 w-3.5" /> Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(q.id)}
                        className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Save className="inline h-3.5 w-3.5" /> Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400">
                          Q{index + 1}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                            PRIORITY_STYLES[q.priority]
                          }`}
                        >
                          {q.priority} Priority
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                          {q.relatedRequirement}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-900">
                        {q.question}
                      </p>
                      <p className="text-xs text-slate-600">
                        <strong className="font-medium text-slate-700">
                          Why it matters:
                        </strong>{' '}
                        {q.whyItMatters}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyOne(q)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {copiedId === q.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(q)}
                        title="Edit question"
                        className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeQuestion(q.id)}
                        title="Remove question"
                        className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
