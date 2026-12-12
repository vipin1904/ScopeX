import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  PlusCircle,
  XCircle,
} from 'lucide-react';
import { copyToClipboard } from '../../utils/clipboard';
import type { MissingDecisionItem } from '../../types/scope';

interface MissingDecisionsListProps {
  items: MissingDecisionItem[];
  onChange: (updated: MissingDecisionItem[]) => void;
  onAddToLedger: (decision: MissingDecisionItem) => void;
}

export function MissingDecisionsList({
  items,
  onChange,
  onAddToLedger,
}: MissingDecisionsListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editReason, setEditReason] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyQuestion = async (item: MissingDecisionItem) => {
    const q = `Regarding ${item.title}: What are your expectations? (${item.whyItMatters})`;
    const ok = await copyToClipboard(q);
    if (ok) {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const startEdit = (item: MissingDecisionItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditReason(item.whyItMatters);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim()) return;
    onChange(
      items.map((item) =>
        item.id === id
          ? { ...item, title: editTitle.trim(), whyItMatters: editReason.trim() }
          : item
      )
    );
    setEditingId(null);
  };

  const toggleDismiss = (id: string) => {
    onChange(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'DISMISSED' ? 'MISSING' : 'DISMISSED',
            }
          : item
      )
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Decisions to discuss with your client
        </h2>
        <p className="text-sm text-slate-600">
          Important decisions not mentioned in the client's message. These are never presented as client requests.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          No missing decisions detected for this project type.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => {
            const isEditing = editingId === item.id;
            const isDismissed = item.status === 'DISMISSED';
            const isAddressed = item.status === 'ADDRESSED';

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 transition ${
                  isDismissed
                    ? 'border-slate-200 bg-slate-50 opacity-60'
                    : isAddressed
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-200 bg-white shadow-sm'
                }`}
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-medium"
                    />
                    <textarea
                      rows={2}
                      value={editReason}
                      onChange={(e) => setEditReason(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-md px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                          {isAddressed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-rose-500" />
                          )}
                          {item.title}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        <strong className="font-medium text-slate-700">Why it matters:</strong>{' '}
                        {item.whyItMatters}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-wide ${
                          isAddressed
                            ? 'text-emerald-700'
                            : isDismissed
                              ? 'text-slate-500'
                              : 'text-rose-600'
                        }`}
                      >
                        {item.status}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyQuestion(item)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {copiedId === item.id ? (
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
                        {item.status === 'MISSING' && (
                          <button
                            type="button"
                            onClick={() => onAddToLedger(item)}
                            className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                          >
                            <PlusCircle className="h-3.5 w-3.5" />
                            Add to Ledger
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          title="Edit"
                          className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleDismiss(item.id)}
                          title={isDismissed ? 'Restore' : 'Dismiss'}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          {isDismissed ? 'Restore' : 'Dismiss'}
                        </button>
                      </div>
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
