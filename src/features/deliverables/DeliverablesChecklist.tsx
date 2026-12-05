import { useState } from 'react';
import { Check, Copy, Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import type { DeliverableItem, DeliverableLabel } from '../../types/scope';
import { copyToClipboard } from '../../utils/clipboard';

interface DeliverablesChecklistProps {
  deliverables: DeliverableItem[];
  onChange: (updated: DeliverableItem[]) => void;
}

const LABEL_STYLES: Record<DeliverableLabel, string> = {
  'Supported by client request': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'To be confirmed': 'bg-amber-50 text-amber-800 border-amber-200',
  Suggested: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export function DeliverablesChecklist({
  deliverables,
  onChange,
}: DeliverablesChecklistProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newLabel, setNewLabel] = useState<DeliverableLabel>('To be confirmed');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [copied, setCopied] = useState(false);

  const toggleComplete = (id: string) => {
    onChange(
      deliverables.map((d) =>
        d.id === id ? { ...d, completed: !d.completed } : d
      )
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onChange([
      ...deliverables,
      {
        id: `del_${Date.now().toString(36)}`,
        title: newTitle.trim(),
        label: newLabel,
        completed: false,
      },
    ]);
    setNewTitle('');
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim()) return;
    onChange(
      deliverables.map((d) =>
        d.id === id ? { ...d, title: editTitle.trim() } : d
      )
    );
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    onChange(deliverables.filter((d) => d.id !== id));
  };

  const handleCopy = async () => {
    const text = deliverables
      .map((d) => `- [${d.completed ? 'x' : ' '}] ${d.title} (${d.label})`)
      .join('\n');
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Deliverables Checklist
          </h2>
          <p className="text-xs text-slate-600">
            Unconfirmed deliverables are labeled "To be confirmed" or "Suggested" so they are never treated as agreed work without approval.
          </p>
        </div>

        {deliverables.length > 0 && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied Checklist!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Checklist
              </>
            )}
          </button>
        )}
      </div>

      <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a deliverable item (e.g. Order confirmation email)..."
          className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <select
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value as DeliverableLabel)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="Supported by client request">Supported by client request</option>
          <option value="To be confirmed">To be confirmed</option>
          <option value="Suggested">Suggested</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
        {deliverables.map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex flex-1 items-center gap-3">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => toggleComplete(item.id)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />

                {isEditing ? (
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 rounded-md border border-slate-300 px-2.5 py-1 text-sm"
                  />
                ) : (
                  <span
                    className={`text-sm font-medium ${
                      item.completed ? 'text-slate-400 line-through' : 'text-slate-800'
                    }`}
                  >
                    {item.title}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                    LABEL_STYLES[item.label]
                  }`}
                >
                  {item.label}
                </span>

                {isEditing ? (
                  <>
                    <button
                      type="button"
                      onClick={() => saveEdit(item.id)}
                      className="rounded-md bg-indigo-600 p-1 text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-md border border-slate-200 p-1 text-slate-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditTitle(item.title);
                      }}
                      title="Edit item"
                      className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      title="Delete item"
                      className="rounded-md border border-slate-200 p-1 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
