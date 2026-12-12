import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  Printer,
  RotateCcw,
} from 'lucide-react';
import type { ScopeDraft } from '../../types/scope';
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

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Editable Project Brief
          </h2>
          <p className="text-xs text-slate-600">
            Only stated or human-approved requirements appear as confirmed. Unresolved details are marked "To be confirmed".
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
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Full Brief
          </button>

          <button
            type="button"
            onClick={handleCopyQuestions}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Questions
          </button>

          <button
            type="button"
            onClick={handleCopyDeliverables}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Deliverables
          </button>

          <button
            type="button"
            onClick={handleDownloadMd}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            .md
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            .txt
          </button>

          <button
            type="button"
            onClick={handleDownloadProPdf}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>

      <div className="print-only-brief rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="no-print mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="text-xs font-medium text-slate-500">
            {draft.customBriefMarkdown
              ? 'Custom edited brief (manual overrides active)'
              : 'Auto-synced with Scope Ledger, Questions & Deliverables'}
          </span>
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
                Edit Brief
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
          <textarea
            rows={22}
            value={editorText}
            onChange={(e) => setEditorText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        ) : (
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
            {activeBrief}
          </pre>
        )}
      </div>
    </div>
  );
}
