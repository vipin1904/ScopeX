import { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquareQuote } from 'lucide-react';

interface HighlightRange {
  startIndex: number;
  endIndex: number;
  label?: string;
}

interface OriginalRequestPanelProps {
  originalRequest: string;
  projectTypeLabel: string;
  highlightRange?: HighlightRange | null;
}

export function OriginalRequestPanel({
  originalRequest,
  projectTypeLabel,
  highlightRange,
}: OriginalRequestPanelProps) {
  const [expanded, setExpanded] = useState(true);

  const hasValidHighlight =
    highlightRange &&
    highlightRange.startIndex >= 0 &&
    highlightRange.endIndex > highlightRange.startIndex &&
    highlightRange.endIndex <= originalRequest.length;

  return (
    <section className="no-print rounded-xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-3 text-left sm:px-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <MessageSquareQuote className="h-4 w-4 text-indigo-600" />
          <span className="text-sm font-semibold text-slate-900">
            Original Client Request
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            {projectTypeLabel}
          </span>
          {hasValidHighlight && (
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
              Highlighting: {highlightRange.label ?? 'Selected evidence'} (chars{' '}
              {highlightRange.startIndex}–{highlightRange.endIndex})
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
          {expanded ? (
            <>
              Hide <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Show <ChevronDown className="h-4 w-4" />
            </>
          )}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
          <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-800">
            {hasValidHighlight ? (
              <>
                {originalRequest.slice(0, highlightRange.startIndex)}
                <mark className="rounded bg-indigo-100 px-1 py-0.5 font-medium text-indigo-950 ring-1 ring-indigo-300">
                  {originalRequest.slice(
                    highlightRange.startIndex,
                    highlightRange.endIndex
                  )}
                </mark>
                {originalRequest.slice(highlightRange.endIndex)}
              </>
            ) : (
              originalRequest
            )}
          </p>
        </div>
      )}
    </section>
  );
}
