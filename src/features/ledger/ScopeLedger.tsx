import { useState } from 'react';
import {
  Check,
  Edit3,
  Plus,
  Save,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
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
  onChange: (updated: RequirementItem[]) => void;
}

export function ScopeLedger({ requirements, onChange }: ScopeLedgerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editInterpretation, setEditInterpretation] = useState('');
  const [editStatus, setEditStatus] = useState<RequirementStatus>('UNCLEAR');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newInterpretation, setNewInterpretation] = useState('');
  const [newQuote, setNewQuote] = useState('');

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

  const handleDelete = (id: string) => {
    onChange(requirements.filter((r) => r.id !== id));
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
          : 'Added manually without a client quotation.',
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
            AI suggestions require human approval. Rejected items are excluded from the final brief.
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
          className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3"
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
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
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

                return (
                  <tr
                    key={req.id}
                    className={`align-top transition-colors ${
                      isRejected ? 'bg-slate-50/70 opacity-65' : 'hover:bg-slate-50/50'
                    }`}
                  >
                    {/* Requirement Title */}
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm"
                        />
                      ) : (
                        <div>
                          <div>{req.title}</div>
                          {req.humanEdited && (
                            <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600">
                              <UserCheck className="h-3 w-3" /> Human edited
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Original Client Quotation */}
                    <td className="max-w-[200px] px-4 py-3.5 text-xs text-slate-700">
                      {req.exactQuote ? (
                        <blockquote className="rounded border-l-2 border-indigo-400 bg-slate-50 px-2.5 py-1.5 italic text-slate-800">
                          "{req.exactQuote}"
                        </blockquote>
                      ) : (
                        <span className="text-slate-400 italic">
                          No direct quote
                        </span>
                      )}
                    </td>

                    {/* Interpretation */}
                    <td className="max-w-[260px] px-4 py-3.5 text-slate-700">
                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={editInterpretation}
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

                    {/* Evidence Verification */}
                    <td className="px-4 py-3.5">
                      <EvidenceBadge evidence={req.evidence} />
                      {!req.evidence.verified && req.evidence.reason && (
                        <p className="mt-1 max-w-[150px] text-[11px] text-rose-600">
                          {req.evidence.reason}
                        </p>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <select
                          value={editStatus}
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

                    {/* Approval */}
                    <td className="px-4 py-3.5">
                      <ApprovalStatusBadge status={req.approvalStatus} />
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-right">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveEdit(req.id)}
                            title="Save changes"
                            className="rounded-md bg-indigo-600 p-1.5 text-white hover:bg-indigo-700"
                          >
                            <Save className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            title="Cancel"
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
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => startEdit(req)}
                            title="Edit requirement"
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(req.id)}
                            title="Delete requirement"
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
      )}
    </div>
  );
}
