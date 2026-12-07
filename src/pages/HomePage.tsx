import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, FileText, ShieldCheck } from 'lucide-react';
import { RequestInputForm } from '../features/analysis/RequestInputForm';
import { analyzeClientRequest } from '../services/api';
import { saveDraft } from '../services/draftStorage';
import type { ProjectType } from '../types/scope';

export function HomePage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleAnalyze = async (payload: {
    clientRequest: string;
    projectType: ProjectType;
    consentGiven: boolean;
    useAI: boolean;
  }) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const draft = await analyzeClientRequest(payload);
      saveDraft(draft);
      navigate(`/workspace/${draft.id}`);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze the request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <RequestInputForm
        onAnalyze={handleAnalyze}
        isSubmitting={isSubmitting}
        serverError={serverError}
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-semibold text-slate-900">
            1. Evidence-Backed Ledger
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Every extracted requirement is checked verbatim against the client message. Unverified quotes are flagged automatically.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <CheckSquare className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-semibold text-slate-900">
            2. Missing Decisions &amp; Questions
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Spots vague wording, possible conflicts, and unmentioned details like payment gateways or hosting, turning them into client questions.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <FileText className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-semibold text-slate-900">
            3. Human-Approved Brief
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Review, edit, and approve requirements before generating a client-ready project brief you can copy or export.
          </p>
        </div>
      </section>

      {/* Why ScopeX? factual differentiation */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">
          Why ScopeX instead of a normal AI summary?
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Normal AI Summary
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-600">
              <li>Produces a rewritten version of the request.</li>
              <li>May mix assumptions with actual requirements.</li>
              <li>Does not necessarily show exact source evidence.</li>
              <li>May hide unresolved or missing project decisions.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
              ScopeX Evidence-Backed Scope
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-800">
              <li>Preserves the original client request verbatim.</li>
              <li>Shows exact supporting quotations and verifies them in code.</li>
              <li>Separates STATED, UNCLEAR, MISSING, and SUGGESTED items.</li>
              <li>Requires human approval and builds an editable project brief.</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
