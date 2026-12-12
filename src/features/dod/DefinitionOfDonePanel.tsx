import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import type { DefinitionOfDoneItem, RequirementItem } from '../../types/scope';

interface DefinitionOfDonePanelProps {
  requirements: RequirementItem[];
  criteria: DefinitionOfDoneItem[];
  onGenerate: () => Promise<void>;
  isGenerating: boolean;
  onChange: (updated: DefinitionOfDoneItem[]) => void;
}

export function DefinitionOfDonePanel({
  requirements,
  criteria,
  onGenerate,
  isGenerating,
  onChange,
}: DefinitionOfDonePanelProps) {
  const approvedReqs = requirements.filter((r) => r.approvalStatus === 'APPROVED');
  const [newCriterion, setNewCriterion] = useState('');
  const [selectedReqId, setSelectedReqId] = useState(approvedReqs[0]?.id ?? '');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [pendingDelete, setPendingDelete] = useState<DefinitionOfDoneItem | null>(
    null
  );

  const grouped = useMemo(() => {
    const map = new Map<string, DefinitionOfDoneItem[]>();
    for (const item of criteria) {
      const key = item.requirementTitle || 'General Project';
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [criteria]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCriterion.trim()) return;
    const targetReq =
      approvedReqs.find((r) => r.id === selectedReqId) ??
      approvedReqs[0] ??
      requirements[0];

    onChange([
      ...criteria,
      {
        id: `dod_${Date.now().toString(36)}`,
        requirementId: targetReq?.id ?? 'general',
        requirementTitle: targetReq?.title ?? 'General Project',
        criterion: newCriterion.trim(),
        status: 'pending',
        approvalStatus: 'SUGGESTED',
        humanEdited: true,
      },
    ]);
    setNewCriterion('');
  };

  const toggleStatus = (id: string) => {
    onChange(
      criteria.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'completed' ? 'pending' : 'completed' }
          : c
      )
    );
  };

  const toggleApproval = (id: string) => {
    onChange(
      criteria.map((c) =>
        c.id === id
          ? {
              ...c,
              approvalStatus:
                c.approvalStatus === 'APPROVED' ? 'SUGGESTED' : 'APPROVED',
            }
          : c
      )
    );
  };

  const saveEdit = (id: string) => {
    if (!editText.trim()) return;
    onChange(
      criteria.map((c) =>
        c.id === id
          ? { ...c, criterion: editText.trim(), humanEdited: true }
          : c
      )
    );
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            When is the project complete?
          </h2>
          <p className="text-sm text-slate-600">
            These conditions help you and your client agree on what successful completion means. Generated items are labeled{' '}
            <strong>SUGGESTED</strong> until approved.
          </p>
        </div>

        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating || approvedReqs.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Generate Criteria ({approvedReqs.length} Approved)
            </>
          )}
        </button>
      </div>

      {approvedReqs.length === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Approve at least one requirement in the <strong>Scope Ledger</strong> first, then click <strong>Generate Criteria</strong>.
        </div>
      )}

      <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
        {requirements.length > 0 && (
          <select
            value={selectedReqId || requirements[0]?.id}
            onChange={(e) => setSelectedReqId(e.target.value)}
            aria-label="Linked requirement"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            {requirements.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        )}
        <input
          type="text"
          value={newCriterion}
          onChange={(e) => setNewCriterion(e.target.value)}
          placeholder="Add a custom completion criterion..."
          className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" />
          Add Criterion
        </button>
      </form>

      {grouped.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No Definition of Done criteria yet. Approve requirements in the Scope Ledger and click "Generate Criteria".
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([reqTitle, items]) => (
            <div
              key={reqTitle}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800">
                {reqTitle}{' '}
                <span className="ml-1 font-normal text-slate-500">
                  ({items.length} {items.length === 1 ? 'criterion' : 'criteria'})
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {items.map((item) => {
                  const isEditing = editingId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="flex flex-1 items-start gap-3">
                        <input
                          type="checkbox"
                          checked={item.status === 'completed'}
                          onChange={() => toggleStatus(item.id)}
                          aria-label={`Mark "${item.criterion}" complete`}
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600"
                        />
                        <div className="flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                item.approvalStatus === 'APPROVED'
                                  ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                                  : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                              }`}
                            >
                              {item.approvalStatus}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {item.status === 'completed' ? 'Completed' : 'Pending'}
                            </span>
                          </div>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              className="w-full rounded-md border border-slate-300 px-2.5 py-1 text-sm"
                            />
                          ) : (
                            <p
                              className={`text-sm ${
                                item.status === 'completed'
                                  ? 'text-slate-400 line-through'
                                  : 'text-slate-800'
                              }`}
                            >
                              {item.criterion}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => saveEdit(item.id)}
                              className="rounded-md bg-indigo-600 p-1.5 text-white"
                            >
                              <Save className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="rounded-md border border-slate-200 p-1.5 text-slate-600"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => toggleApproval(item.id)}
                              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                                item.approvalStatus === 'APPROVED'
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {item.approvalStatus === 'APPROVED' ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                                </>
                              ) : (
                                <>
                                  <Check className="h-3.5 w-3.5" /> Approve
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(item.id);
                                setEditText(item.criterion);
                              }}
                              aria-label="Edit criterion"
                              className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(item)}
                              aria-label="Delete criterion"
                              className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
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
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete completion criterion?"
        description={`Remove "${pendingDelete?.criterion ?? ''}" from Definition of Done?`}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onChange(criteria.filter((c) => c.id !== pendingDelete.id));
          }
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
