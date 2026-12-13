import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import { RequestInputForm } from '../features/analysis/RequestInputForm';
import { analyzeClientRequest } from '../services/api';
import { saveDraft } from '../services/draftStorage';
import { DEMO_SCENARIOS, type ProjectType } from '../types/scope';

export function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (location.hash === '#analyze-input') {
      document
        .getElementById('analyze-input')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [externalSample, setExternalSample] = useState<{
    text: string;
    projectType: ProjectType;
    nonce: number;
  } | null>(null);

  const scrollToInput = () => {
    document
      .getElementById('analyze-input')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleHeroTrySample = () => {
    const first = DEMO_SCENARIOS[0];
    setExternalSample({
      text: first.text,
      projectType: first.projectType,
      nonce: Date.now(),
    });
    scrollToInput();
  };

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

  const flowSteps = [
    'Client Message',
    'Requirement Review',
    'Scope Preparation',
    'Client Approval',
    'Final Document',
  ];

  const benefits = [
    {
      num: '1',
      title: 'Understand what the client actually requested.',
      desc: 'Every requirement is checked against the client’s exact words so assumptions stay separate from facts.',
    },
    {
      num: '2',
      title: 'Identify unanswered questions before development.',
      desc: 'Spot vague wording and missing decisions early so you can clarify them before quoting or coding.',
    },
    {
      num: '3',
      title: 'Create a scope that both developer and client can review.',
      desc: 'Share a private approval link with your client and download a clean Project Scope & Approval Document.',
    },
  ];

  return (
    <main className="mx-auto max-w-4xl space-y-14 px-4 py-10 sm:px-6 sm:py-16">
      {/* Focused Hero */}
      <section className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Turn vague client requests into clear project scopes.
        </h1>

        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Understand what your client actually requested, identify missing
          decisions and agree on the project scope before development begins.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={scrollToInput}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            Create New Scope
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleHeroTrySample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" />
            Try a Sample Request
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          No complicated setup. Start with a client message.
        </p>
      </section>

      {/* Primary Input Card (Screen 1) */}
      <RequestInputForm
        onAnalyze={handleAnalyze}
        isSubmitting={isSubmitting}
        serverError={serverError}
        externalSample={externalSample}
      />

      {/* Simple Vertical Flow Visual */}
      <section className="mx-auto max-w-md text-center">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          How ScopeX Works
        </h2>
        <div className="mt-4 flex flex-col items-center gap-2">
          {flowSteps.map((step, idx) => (
            <div key={step} className="flex flex-col items-center gap-2">
              <div className="w-56 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800">
                {step}
              </div>
              {idx < flowSteps.length - 1 && (
                <ArrowDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Three Clear Benefits */}
      <section className="grid gap-6 border-t border-slate-200 pt-10 sm:grid-cols-3">
        {benefits.map((b) => (
          <div key={b.num} className="space-y-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
              {b.num}
            </span>
            <h3 className="text-sm font-semibold text-slate-900">{b.title}</h3>
            <p className="text-sm leading-relaxed text-slate-600">{b.desc}</p>
          </div>
        ))}
      </section>

      <div className="text-center text-xs text-slate-500">
        Want a step-by-step walkthrough?{' '}
        <Link to="/how-it-works" className="font-medium text-indigo-600 hover:underline">
          Read How It Works →
        </Link>
      </div>
    </main>
  );
}
