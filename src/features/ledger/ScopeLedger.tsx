import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  Plus,
  Save,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  ApprovalStatusBadge,
  EvidenceBadge,
  RequirementStatusBadge,
} from '../../components/StatusBadge';
import type {
  ApprovalStatus,
  RequirementItem,
  RequirementStatus,
} from '../../types/scope';

interface ScopeLedgerProps {
  requirements: RequirementItem[];
  selectedId?: string | null;
  onSelect?: (req: RequirementItem) => void;
  onChange: (updated: RequirementItem[]) => void;
}

export function ScopeLedger({
  requirements,
  selectedId,
  onSelect,
  onChange,
}: ScopeLedgerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editInterpretation, setEditInterpretation] = useState('');
  const [editStatus, setEditStatus] = useState<RequirementStatus>('UNCLEAR');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newInterpretation, setNewInterpretation] = useState('');
  const [newQuote, setNewQuote] = useState('');
  const [pendingDelete, setPendingDelete] = useState<RequirementItem | null>(null);

  const toggleDetails = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const startEdit = (req: RequirementItem) => {
    setEditingId(req.id);
    setEditTitle(req.title);
    setEditInterpretation(req.interpretation);
    setEditStatus(req.status);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim() || !editInterpretation.trim()) return;
    onChange(
      requirements.map((r) =>
        r.id === id
          ? {
              ...r,
              title: editTitle.trim(),
              interpretation: editInterpretation.trim(),
              status: editStatus,
              humanEdited: true,
            }
          : r
      )
    );
    setEditingId(null);
  };

  const setApproval = (id: string, approvalStatus: ApprovalStatus) => {
    onChange(
      requirements.map((r) => (r.id === id ? { ...r, approvalStatus } : r))
    );
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newInterpretation.trim()) return;

    const quote = newQuote.trim();
    const newItem: RequirementItem = {
      id: `req_${Date.now().toString(36)}`,
      title: newTitle.trim(),
      exactQuote: quote,
      interpretation: newInterpretation.trim(),
      status: quote ? 'STATED' : 'SUGGESTED',
      approvalStatus: 'PENDING',
      humanEdited: true,
      evidence: {
        verified: false,
        matchType: 'none',
        reason: quote
          ? 'Manually entered by user.'
          : 'No direct evidence — added manually without a client quotation.',
      },
      category: 'Manual',
    };

    onChange([...requirements, newItem]);
    setNewTitle('');
    setNewInterpretation('');
    setNewQuote('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Review Requirements
          </h2>
          <p className="text-xs text-slate-600">
            Check each requirement against the client's original message. Click a card to highlight its quote.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Requirement
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddManual}
          className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Requirement title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Order confirmation emails"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Client's words (optional)
              </label>
              <input
                type="text"
                value={newQuote}
                onChange={(e) => setNewQuote(e.target.value)}
                placeholder="Leave blank if not in client message"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Interpretation
            </label>
            <input
              type="text"
              required
              value={newInterpretation}
              onChange={(e) => setNewInterpretation(e.target.value)}
              placeholder="Clear description of what needs to be built"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Add Requirement
            </button>
          </div>
        </form>
      )}

      {requirements.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No requirements yet. Click "Add Requirement" to add one manually.
        </div>
      ) : (
        <div className="space-y-3">
          {requirements.map((req) => {
            const isEditing = editingId === req.id;
            const isRejected = req.approvalStatus === 'REJECTED';
            const isSelected = selectedId === req.id;
            const isExpanded = expandedIds.has(req.id);

            return (
              <article
                key={req.id}
                onClick={() => onSelect?.(req)}
                className={`cursor-pointer rounded-xl border bg-white p-4 transition sm:p-5 ${
                  isSelected
                    ? 'border-indigo-300 ring-1 ring-indigo-200'
                    : isRejected
                      ? 'border-slate-200 bg-slate-50/70 opacity-65'
                      : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Top row: Title + Status + Approval */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editTitle}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold"
                      />
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                          {req.title}
                        </h3>
                        {req.humanEdited && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600">
                            <UserCheck className="h-3 w-3" /> Edited
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {isEditing ? (
                      <select
                        value={editStatus}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          setEditStatus(e.target.value as RequirementStatus)
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                      >
                        <option value="STATED">STATED</option>
                        <option value="UNCLEAR">UNCLEAR</option>
                        <option value="MISSING">MISSING</option>
                        <option value="SUGGESTED">SUGGESTED</option>
                      </select>
                    ) : (
                      <RequirementStatusBadge status={req.status} />
                    )}
                    <EvidenceBadge evidence={req.evidence} />
                    <ApprovalStatusBadge status={req.approvalStatus} />
                  </div>
                </div>

                {/* Body: Client's words & Interpretation */}
                <div className="mt-3 space-y-2 text-sm">
                  <div>
                    <span className="text-xs font-medium text-slate-500">
                      Client's words:{' '}
                    </span>
                    {req.exactQuote ? (
                      <span className="italic text-slate-800">
                        "{req.exactQuote}"
                      </span>
                    ) : (
                      <span className="italic text-slate-400">
                        No direct evidence
                      </span>
                    )}
                  </div>

                  {isEditing ? (
                    <textarea
                      rows={2}
                      value={editInterpretation}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setEditInterpretation(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  ) : (
                    <p className="text-sm leading-relaxed text-slate-700">
                      <span className="text-xs font-medium text-slate-500">
                        Interpretation:{' '}
                      </span>
                      {req.interpretation}
                    </p>
                  )}
                </div>

                {/* Expandable Details (Progressive Disclosure) */}
                {isExpanded && !isEditing && (
                  <div className="mt-3 space-y-1.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
                    <div>
                      <strong>Evidence verification:</strong>{' '}
                      {req.evidence.verified
                        ? `Verified (${req.evidence.matchType} match${
                            typeof req.evidence.startIndex === 'number'
                              ? `, chars ${req.evidence.startIndex}–${req.evidence.endIndex}`
                              : ''
                          })`
                        : req.evidence.reason ?? 'No matching quote found.'}
                    </div>
                    {req.ambiguityReason && (
                      <div className="text-amber-800">
                        <strong>Why clarification is needed:</strong>{' '}
                        {req.ambiguityReason}
                      </div>
                    )}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDelete(req);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove requirement
                      </button>
                    </div>
                  </div>
                )}

                {/* Action Row */}
                <div
                  className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(req.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Save className="h-3.5 w-3.5" />
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setApproval(
                              req.id,
                              req.approvalStatus === 'APPROVED'
                                ? 'PENDING'
                                : 'APPROVED'
                            )
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                            req.approvalStatus === 'APPROVED'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          {req.approvalStatus === 'APPROVED'
                            ? 'Approved'
                            : 'Approve'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setApproval(
                              req.id,
                              req.approvalStatus === 'REJECTED'
                                ? 'PENDING'
                                : 'REJECTED'
                            )
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                            req.approvalStatus === 'REJECTED'
                              ? 'border-rose-300 bg-rose-50 text-rose-700'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700'
                          }`}
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>

                        <button
                          type="button"
                          onClick={() => startEdit(req)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleDetails(req.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                      >
                        {isExpanded ? (
                          <>
                            Hide Details <ChevronUp className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            Details <ChevronDown className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete requirement?"
        description={`Remove "${pendingDelete?.title ?? ''}" from the Scope Ledger?`}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onChange(requirements.filter((r) => r.id !== pendingDelete.id));
          }
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
