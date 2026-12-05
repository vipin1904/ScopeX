import { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquareQuote } from 'lucide-react';

interface OriginalRequestPanelProps {
  originalRequest: string;
  projectTypeLabel: string;
}

export function OriginalRequestPanel({
  originalRequest,
  projectTypeLabel,
}: OriginalRequestPanelProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <section className="no-print rounded-xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-3 text-left sm:px-5"
      >
        <div className="flex items-center gap-2">
          <MessageSquareQuote className="h-4 w-4 text-indigo-600" />
          <span className="text-sm font-semibold text-slate-900">
            Original Client Request
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            {projectTypeLabel}
          </span>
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
            {originalRequest}
          </p>
        </div>
      )}
    </section>
  );
}
