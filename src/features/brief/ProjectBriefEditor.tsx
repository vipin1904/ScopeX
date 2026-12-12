import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  FileText,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { PROJECT_TYPE_OPTIONS, type ScopeDraft } from '../../types/scope';
import { buildProjectBriefMarkdown } from '../../utils/briefGenerator';
import { copyToClipboard, downloadTextFile } from '../../utils/clipboard';
import { exportProfessionalScopePDF } from '../../utils/pdfExporter';

interface ProjectBriefEditorProps {
  draft: ScopeDraft;
  onSaveCustomBrief: (markdown: string | undefined) => void;
}

export function ProjectBriefEditor({
  draft,
  onSaveCustomBrief,
}: ProjectBriefEditorProps) {
  const generatedMarkdown = useMemo(() => buildProjectBriefMarkdown(draft), [draft]);
  const activeBrief = draft.customBriefMarkdown ?? generatedMarkdown;

  const [isEditing, setIsEditing] = useState(false);
  const [editorText, setEditorText] = useState(activeBrief);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2400);
  };

  const handleCopyBrief = async () => {
    const ok = await copyToClipboard(activeBrief);
    showFeedback(ok ? 'Full brief copied to clipboard!' : 'Could not access clipboard.');
  };

  const handleCopyQuestions = async () => {
    const text = draft.questions
      .map((q, i) => `${i + 1}. [${q.priority}] ${q.question}`)
      .join('\n');
    const ok = await copyToClipboard(text || 'No open questions.');
    showFeedback(ok ? 'Questions copied to clipboard!' : 'Could not access clipboard.');
  };

  const handleCopyDeliverables = async () => {
    const text = draft.deliverables
      .map((d) => `- [${d.completed ? 'x' : ' '}] ${d.title} (${d.label})`)
      .join('\n');
    const ok = await copyToClipboard(text || 'No deliverables.');
    showFeedback(ok ? 'Deliverables copied to clipboard!' : 'Could not access clipboard.');
  };

  const handleDownloadMd = () => {
    downloadTextFile(`scopex-brief-${draft.id}.md`, activeBrief, 'text/markdown;charset=utf-8');
    showFeedback('Downloaded Markdown brief.');
  };

  const handleDownloadTxt = () => {
    downloadTextFile(`scopex-brief-${draft.id}.txt`, activeBrief, 'text/plain;charset=utf-8');
    showFeedback('Downloaded plain text brief.');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadProPdf = () => {
    exportProfessionalScopePDF(draft);
    showFeedback('Downloaded Project Scope & Approval Document PDF.');
  };

  const handleStartEdit = () => {
    setEditorText(activeBrief);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    onSaveCustomBrief(editorText);
    setIsEditing(false);
    showFeedback('Brief edits saved to draft.');
  };

  const handleResetToGenerated = () => {
    onSaveCustomBrief(undefined);
    setEditorText(generatedMarkdown);
    setIsEditing(false);
    showFeedback('Brief synced with latest Scope Ledger.');
  };

  // Structured view data for clean, human-readable rendering
  const projectLabel =
    PROJECT_TYPE_OPTIONS.find((o) => o.value === draft.projectType)?.label ??
    'Software Project';
  const confirmed = draft.requirements.filter(
    (r) =>
      r.approvalStatus !== 'REJECTED' &&
      (r.approvalStatus === 'APPROVED' || r.status === 'STATED')
  );
  const approvedOnly = draft.requirements.filter(
    (r) => r.approvalStatus === 'APPROVED'
  );
  const unclear = draft.requirements.filter(
    (r) => r.status === 'UNCLEAR' && r.approvalStatus !== 'REJECTED'
  );
  const activeMissing = draft.missingDecisions.filter(
    (m) => m.status === 'MISSING'
  );
  const suggested = draft.requirements.filter(
    (r) => r.status === 'SUGGESTED' && r.approvalStatus === 'PENDING'
  );
  const timelineReq = draft.requirements.find((r) => r.category === 'Timeline');

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Project Brief &amp; Final Document
          </h2>
          <p className="text-xs text-slate-600">
            Only stated or human-approved items appear as confirmed scope. Unresolved items are clearly marked "To be confirmed".
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {feedback && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" />
              {feedback}
            </span>
          )}

          <button
            type="button"
            onClick={handleDownloadProPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </button>

          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Full Brief
          </button>

          <button
            type="button"
            onClick={handleCopyQuestions}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Questions
          </button>

          <button
            type="button"
            onClick={handleCopyDeliverables}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Deliverables
          </button>

          <button
            type="button"
            onClick={handleDownloadMd}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            .md
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            .txt
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>

      <div className="print-only-brief rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Top Document Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FileText className="h-3.5 w-3.5 text-indigo-600" />
            <span>
              {draft.customBriefMarkdown
                ? 'Custom edited brief (manual text active)'
                : 'Auto-synced with Scope Ledger, Questions & Deliverables'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {draft.customBriefMarkdown && (
              <button
                type="button"
                onClick={handleResetToGenerated}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Sync from Ledger
              </button>
            )}
            {!isEditing ? (
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Text
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-md px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Save Brief
                </button>
              </div>
            )}
          </div>
        </div>

        {isEditing ? (
          <div className="p-5">
            <textarea
              rows={22}
              value={editorText}
              onChange={(e) => setEditorText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        ) : draft.customBriefMarkdown ? (
          <div className="p-6">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
              {activeBrief}
            </pre>
          </div>
        ) : (
          /* Clean, document-like Project Brief with section jump navigation */
          <div className="grid md:grid-cols-12">
            <nav
              aria-label="Brief sections"
              className="no-print hidden border-r border-slate-100 bg-slate-50/50 p-4 md:col-span-3 md:block"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Sections
              </div>
              <ul className="mt-2 space-y-1 text-xs">
                <li>
                  <a href="#brief-overview" className="block rounded-md px-2 py-1.5 text-slate-700 hover:bg-white">
                    1. Overview
                  </a>
                </li>
                <li>
                  <a href="#brief-request" className="block rounded-md px-2 py-1.5 text-slate-700 hover:bg-white">
                    2. Original Request
                  </a>
                </li>
                <li>
                  <a href="#brief-confirmed" className="block rounded-md px-2 py-1.5 text-slate-700 hover:bg-white">
                    3. Confirmed Scope
                  </a>
                </li>
                <li>
                  <a href="#brief-open" className="block rounded-md px-2 py-1.5 text-slate-700 hover:bg-white">
                    4. Needs Confirmation
                  </a>
                </li>
                <li>
                  <a href="#brief-deliverables" className="block rounded-md px-2 py-1.5 text-slate-700 hover:bg-white">
                    5. Deliverables &amp; Questions
                  </a>
                </li>
                <li>
                  <a href="#brief-responsibilities" className="block rounded-md px-2 py-1.5 text-slate-700 hover:bg-white">
                    6. Responsibilities &amp; Timeline
                  </a>
                </li>
              </ul>
            </nav>

            <div className="divide-y divide-slate-100 p-5 sm:p-7 md:col-span-9">
            {/* Header Summary */}
            <div id="brief-overview" className="pb-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600">
                    Project Scope Brief
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">
                    {draft.title}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                    {projectLabel}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700">
                    Version v{draft.scopeVersion ?? 1}
                  </span>
                  <span>{new Date(draft.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                This brief summarizes what has been confirmed, what still needs clarification, and what is missing for your {projectLabel.toLowerCase()}. Unresolved items are marked <strong>To be confirmed</strong>.
              </p>
            </div>

            {/* Original Client Request */}
            <div id="brief-request" className="py-5">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Original Client Message
              </h4>
              <blockquote className="mt-2 rounded-xl border-l-4 border-indigo-400 bg-slate-50 p-3.5 text-sm italic text-slate-800">
                "{draft.originalRequest}"
              </blockquote>
            </div>

            {/* Confirmed & Human-Approved Requirements */}
            <div id="brief-confirmed" className="py-5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Confirmed Scope ({confirmed.length})
                </h4>
                <span className="text-xs text-emerald-700 font-medium">
                  {approvedOnly.length} human-approved
                </span>
              </div>
              {confirmed.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">
                  To be confirmed — approve requirements in the Scope Ledger to include them here.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {confirmed.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <div className="text-sm">
                        <div className="font-semibold text-slate-900">
                          {req.title}{' '}
                          {req.approvalStatus === 'APPROVED' && (
                            <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                              APPROVED
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-700">
                          {req.interpretation}
                        </p>
                        {req.exactQuote && (
                          <p className="mt-1 text-[11px] italic text-slate-500">
                            Client quote: "{req.exactQuote}"
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Unclear & Missing Decisions */}
            {(unclear.length > 0 || activeMissing.length > 0) && (
              <div id="brief-open" className="py-5">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Items Still Needing Confirmation ({unclear.length + activeMissing.length})
                </h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {unclear.map((u) => (
                    <div
                      key={u.id}
                      className="rounded-xl border border-amber-200 bg-amber-50/40 p-3 text-xs"
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                        <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                        {u.title} (To be confirmed)
                      </div>
                      <p className="mt-1 text-slate-700">
                        {u.ambiguityReason ?? u.interpretation}
                      </p>
                    </div>
                  ))}
                  {activeMissing.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-rose-200 bg-rose-50/40 p-3 text-xs"
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-rose-900">
                        <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
                        {m.title} (Missing)
                      </div>
                      <p className="mt-1 text-slate-700">{m.whyItMatters}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Deliverables & Questions */}
            <div id="brief-deliverables" className="grid gap-6 py-5 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Deliverables ({draft.deliverables.length})
                </h4>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                  {draft.deliverables.map((d) => (
                    <li key={d.id} className="flex items-start gap-2">
                      <span className="mt-0.5 text-indigo-600">
                        {d.completed ? '☑' : '☐'}
                      </span>
                      <span>
                        <strong>{d.title}</strong>{' '}
                        <span className="text-slate-500">({d.label})</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Client Questions ({draft.questions.length})
                </h4>
                {draft.questions.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">No open questions.</p>
                ) : (
                  <ol className="mt-2.5 list-decimal space-y-2 pl-4 text-xs text-slate-700">
                    {draft.questions.map((q) => (
                      <li key={q.id}>
                        <span className="font-medium text-slate-900">
                          [{q.priority}]
                        </span>{' '}
                        {q.question}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>

            {/* Responsibilities & Timeline */}
            <div id="brief-responsibilities" className="grid gap-6 py-5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
                <h4 className="font-semibold text-slate-900">
                  Client Responsibilities
                </h4>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  <li>Answer the open clarification questions before build starts.</li>
                  <li>Provide brand assets, copy, and third-party account access.</li>
                  <li>Review deliverables and provide feedback at agreed milestones.</li>
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
                <h4 className="font-semibold text-slate-900">
                  Developer Responsibilities &amp; Timeline
                </h4>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  <li>Implement only confirmed and human-approved requirements.</li>
                  <li>Flag scope changes before proceeding.</li>
                  <li>
                    <strong>Timeline:</strong>{' '}
                    {timelineReq &&
                    timelineReq.status === 'STATED' &&
                    timelineReq.approvalStatus === 'APPROVED'
                      ? timelineReq.interpretation
                      : timelineReq
                        ? `To be confirmed (client mentioned "${timelineReq.exactQuote}").`
                        : 'To be confirmed.'}
                  </li>
                </ul>
              </div>
            </div>

            {suggested.length > 0 && (
              <div className="pt-5 text-xs text-slate-600">
                <h4 className="font-semibold text-slate-800">
                  Unapproved Suggestions (Excluded from Confirmed Scope)
                </h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {suggested.map((s) => (
                    <li key={s.id}>
                      <strong>{s.title}:</strong> {s.interpretation}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
