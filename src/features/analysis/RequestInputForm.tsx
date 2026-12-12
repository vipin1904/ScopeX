import { useState } from 'react';
import { AlertCircle, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import {
  DEMO_SCENARIOS,
  PROJECT_TYPE_OPTIONS,
  type DemoScenario,
  type ProjectType,
} from '../../types/scope';

interface RequestInputFormProps {
  onAnalyze: (payload: {
    clientRequest: string;
    projectType: ProjectType;
    consentGiven: boolean;
    useAI: boolean;
  }) => Promise<void>;
  isSubmitting: boolean;
  serverError: string | null;
}

const MAX_LENGTH = 5000;

export function RequestInputForm({
  onAnalyze,
  isSubmitting,
  serverError,
}: RequestInputFormProps) {
  const [clientRequest, setClientRequest] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>('ecommerce');
  const [consentGiven, setConsentGiven] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleLoadSample = (scenario: DemoScenario) => {
    setClientRequest(scenario.text);
    setProjectType(scenario.projectType);
    setValidationError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = clientRequest.trim();

    if (!trimmed) {
      setValidationError('Please paste a client request before analyzing.');
      return;
    }
    if (trimmed.length < 10) {
      setValidationError('Please enter at least 10 characters so ScopeX can extract requirements.');
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setValidationError(`Client request must be ${MAX_LENGTH.toLocaleString()} characters or fewer.`);
      return;
    }

    setValidationError(null);
    await onAnalyze({
      clientRequest: trimmed,
      projectType,
      consentGiven,
      useAI: consentGiven,
    });
  };

  const displayError = validationError ?? serverError;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      noValidate
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Turn vague client requests into an agreed project scope.
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Paste a client message. ScopeX will identify what is confirmed, what needs
          clarification and what is still missing.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="client-request"
              className="block text-sm font-medium text-slate-800"
            >
              Client message or project request
            </label>
            <span
              className={`text-xs ${
                clientRequest.length > MAX_LENGTH ? 'font-semibold text-rose-600' : 'text-slate-400'
              }`}
            >
              {clientRequest.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
            </span>
          </div>
          <textarea
            id="client-request"
            rows={5}
            value={clientRequest}
            onChange={(e) => {
              setClientRequest(e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder='Example: "I want an online clothing store with a modern design. Customers should be able to browse products, purchase online and track their orders. I also need an admin panel. Please finish it within two weeks."'
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Three ready-to-use demo scenarios */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Try Sample Request (loads into editor for live analysis):</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleLoadSample(scenario)}
                disabled={isSubmitting}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-60"
              >
                {scenario.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="project-type"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Project type
            </label>
            <select
              id="project-type"
              value={projectType}
              onChange={(e) => setProjectType(e.target.value as ProjectType)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {PROJECT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-snug text-slate-700">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                I understand that my request may be processed by an external AI service for
                analysis.{' '}
                <span className="text-slate-500">
                  (Uncheck to force local deterministic analysis only.)
                </span>
              </span>
            </label>
          </div>
        </div>

        {displayError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{displayError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing requirements &amp; verifying quotes...
              </>
            ) : (
              <>
                Analyze Request
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
