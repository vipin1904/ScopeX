import { useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  ApprovalStatusBadge,
  EvidenceBadge,
  RequirementStatusBadge,
} from '../../components/StatusBadge';
import { ConfirmDialog } from '../../components/ConfirmDialog';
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

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newInterpretation, setNewInterpretation] = useState('');
  const [newQuote, setNewQuote] = useState('');
  const [pendingDelete, setPendingDelete] = useState<RequirementItem | null>(null);

  const selectedReq =
    requirements.find((r) => r.id === selectedId) ?? requirements[0] ?? null;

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

  const handleDelete = (req: RequirementItem) => {
    setPendingDelete(req);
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
            Scope Ledger
          </h2>
          <p className="text-xs text-slate-600">
            Click any row to highlight its source quotation above and inspect Evidence Traceability below.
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
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Original quotation (optional)
              </label>
              <input
                type="text"
                value={newQuote}
                onChange={(e) => setNewQuote(e.target.value)}
                placeholder="Leave blank if not in client message"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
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
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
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
              Add to Ledger
            </button>
          </div>
        </form>
      )}

      {requirements.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No requirements in the ledger yet. Click "Add Requirement" to add one manually.
        </div>
      ) : (
        <>
          {/* Mobile card layout (no horizontal table scrolling needed on phones) */}
          <div className="space-y-3 md:hidden">
            {requirements.map((req) => {
              const isEditing = editingId === req.id;
              const isRejected = req.approvalStatus === 'REJECTED';
              const isSelected = selectedReq?.id === req.id;

              return (
                <div
                  key={req.id}
                  onClick={() => onSelect?.(req)}
                  className={`rounded-xl border p-4 shadow-sm transition ${
                    isSelected
                      ? 'border-indigo-300 bg-indigo-50/30'
                      : isRejected
                        ? 'border-slate-200 bg-slate-50 opacity-70'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="font-semibold text-slate-900">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editTitle}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm"
                        />
                      ) : (
                        req.title
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <RequirementStatusBadge status={req.status} />
                      <EvidenceBadge evidence={req.evidence} />
                    </div>
                  </div>

                  {req.exactQuote ? (
                    <blockquote className="mt-2 rounded border-l-2 border-indigo-400 bg-slate-50 px-2.5 py-1.5 text-xs italic text-slate-800">
                      "{req.exactQuote}"
                    </blockquote>
                  ) : (
                    <p className="mt-2 text-xs italic text-slate-400">
                      No direct evidence
                    </p>
                  )}

                  <div className="mt-2 text-xs text-slate-700">
                    {isEditing ? (
                      <textarea
                        rows={2}
                        value={editInterpretation}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setEditInterpretation(e.target.value)}
                        className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs"
                      />
                    ) : (
                      <p>{req.interpretation}</p>
                    )}
                  </div>

                  <div
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ApprovalStatusBadge status={req.approvalStatus} />
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => saveEdit(req.id)}
                          className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setApproval(
                              req.id,
                              req.approvalStatus === 'APPROVED' ? 'PENDING' : 'APPROVED'
                            )
                          }
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700"
                        >
                          <Check className="inline h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setApproval(
                              req.id,
                              req.approvalStatus === 'REJECTED' ? 'PENDING' : 'REJECTED'
                            )
                          }
                          aria-label={`Reject ${req.title}`}
                          className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(req)}
                          aria-label={`Edit ${req.title}`}
                          className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(req)}
                          aria-label={`Delete ${req.title}`}
                          className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop table layout */}
          <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm md:block">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Requirement</th>
                <th className="px-4 py-3">Original Quotation</th>
                <th className="px-4 py-3">Interpretation</th>
                <th className="px-4 py-3">Evidence</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Approval</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requirements.map((req) => {
                const isEditing = editingId === req.id;
                const isRejected = req.approvalStatus === 'REJECTED';
                const isSelected = selectedReq?.id === req.id;

                return (
                  <tr
                    key={req.id}
                    onClick={() => onSelect?.(req)}
                    className={`cursor-pointer align-top transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/40'
                        : isRejected
                          ? 'bg-slate-50/70 opacity-65'
                          : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editTitle}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm"
                        />
                      ) : (
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span>{req.title}</span>
                          </div>
                          {req.humanEdited && (
                            <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600">
                              <UserCheck className="h-3 w-3" /> Human edited
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="max-w-[200px] px-4 py-3.5 text-xs text-slate-700">
                      {req.exactQuote ? (
                        <div>
                          <blockquote className="rounded border-l-2 border-indigo-400 bg-slate-50 px-2.5 py-1.5 italic text-slate-800">
                            "{req.exactQuote}"
                          </blockquote>
                          {typeof req.evidence.startIndex === 'number' &&
                            typeof req.evidence.endIndex === 'number' && (
                              <span className="mt-1 block text-[10px] text-slate-400">
                                Position: chars {req.evidence.startIndex}–{req.evidence.endIndex}
                              </span>
                            )}
                        </div>
                      ) : (
                        <span className="italic text-slate-400">
                          No direct evidence
                        </span>
                      )}
                    </td>

                    <td className="max-w-[260px] px-4 py-3.5 text-slate-700">
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={editInterpretation}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setEditInterpretation(e.target.value)}
                          className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs"
                        />
                      ) : (
                        <div className="space-y-1">
                          <p className="text-xs leading-relaxed">{req.interpretation}</p>
                          {req.ambiguityReason && req.status === 'UNCLEAR' && (
                            <p className="text-[11px] text-amber-700">
                              Why unclear: {req.ambiguityReason}
                            </p>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <EvidenceBadge evidence={req.evidence} />
                      {!req.evidence.verified && req.evidence.reason && (
                        <p className="mt-1 max-w-[150px] text-[11px] text-rose-600">
                          {req.evidence.reason}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <select
                          value={editStatus}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            setEditStatus(e.target.value as RequirementStatus)
                          }
                          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="STATED">STATED</option>
                          <option value="UNCLEAR">UNCLEAR</option>
                          <option value="MISSING">MISSING</option>
                          <option value="SUGGESTED">SUGGESTED</option>
                        </select>
                      ) : (
                        <RequirementStatusBadge status={req.status} />
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <ApprovalStatusBadge status={req.approvalStatus} />
                    </td>

                    <td
                      className="px-4 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveEdit(req.id)}
                            title="Save changes"
                            aria-label="Save changes"
                            className="rounded-md bg-indigo-600 p-1.5 text-white hover:bg-indigo-700"
                          >
                            <Save className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            title="Cancel"
                            aria-label="Cancel edit"
                            className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex flex-wrap items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setApproval(
                                req.id,
                                req.approvalStatus === 'APPROVED' ? 'PENDING' : 'APPROVED'
                              )
                            }
                            title={
                              req.approvalStatus === 'APPROVED'
                                ? 'Revert to pending'
                                : 'Approve requirement'
                            }
                            className={`rounded-md border px-2 py-1 text-xs font-medium transition ${
                              req.approvalStatus === 'APPROVED'
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                          >
                            <Check className="inline h-3.5 w-3.5" /> Approve
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setApproval(
                                req.id,
                                req.approvalStatus === 'REJECTED' ? 'PENDING' : 'REJECTED'
                              )
                            }
                            title="Reject requirement"
                            aria-label={`Reject ${req.title}`}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => startEdit(req)}
                            title="Edit requirement"
                            aria-label={`Edit ${req.title}`}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(req)}
                            title="Delete requirement"
                            aria-label={`Delete ${req.title}`}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      {/* Evidence Traceability Panel */}
      {selectedReq && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-semibold text-slate-900">
                Evidence Traceability: {selectedReq.title}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <RequirementStatusBadge status={selectedReq.status} />
              <ApprovalStatusBadge status={selectedReq.approvalStatus} />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                1. Verified Quote
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Proves these exact words exist in the client message (not that our interpretation is right).
              </p>
              <div className="mt-2 text-xs font-medium text-slate-900">
                {selectedReq.exactQuote ? (
                  <>
                    <span className="italic">"{selectedReq.exactQuote}"</span>
                    {typeof selectedReq.evidence.startIndex === 'number' && (
                      <span className="mt-1 block text-[11px] text-slate-500">
                        Position: chars {selectedReq.evidence.startIndex}–
                        {selectedReq.evidence.endIndex} ({selectedReq.evidence.matchType})
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-rose-700">
                    No direct evidence — inferred or identified as missing.
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                2. Interpretation &amp; Status Reason
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                What ScopeX thinks those words mean and why it received its status.
              </p>
              <p className="mt-2 text-xs text-slate-800">{selectedReq.interpretation}</p>
              {selectedReq.ambiguityReason && (
                <p className="mt-1 text-[11px] text-amber-800">
                  Status reason: {selectedReq.ambiguityReason}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                3. Human Approval
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Only a human can accept or reject this interpretation before it enters confirmed scope.
              </p>
              <div className="mt-2">
                <ApprovalStatusBadge status={selectedReq.approvalStatus} />
              </div>
            </div>
          </div>
        </section>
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
