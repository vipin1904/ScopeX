import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  FileCheck2,
  FileText,
  GitCompare,
  Lock,
  MessageSquareQuote,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { RequestInputForm } from '../features/analysis/RequestInputForm';
import { analyzeClientRequest } from '../services/api';
import { saveDraft } from '../services/draftStorage';
import { DEMO_SCENARIOS, type ProjectType } from '../types/scope';

export function HomePage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  const workflowNodes = [
    'Client Message',
    'Requirement Analysis',
    'Scope Review',
    'Client Approval',
    'Final Project Scope',
  ];

  const fiveSteps = [
    {
      step: '1',
      title: 'Paste the client message',
      desc: 'Drop in an email, WhatsApp note, or chat request.',
      icon: <MessageSquareQuote className="h-4 w-4 text-indigo-600" />,
    },
    {
      step: '2',
      title: 'Analyze the requirements',
      desc: 'Extract requirements and verify every quote against the text.',
      icon: <Sparkles className="h-4 w-4 text-indigo-600" />,
    },
    {
      step: '3',
      title: 'Review stated, unclear & missing',
      desc: 'See exact gaps, vague words, and prioritized client questions.',
      icon: <ShieldCheck className="h-4 w-4 text-indigo-600" />,
    },
    {
      step: '4',
      title: 'Approve & prepare scope',
      desc: 'Edit items, check Definition of Done, and inspect change impacts.',
      icon: <CheckSquare className="h-4 w-4 text-indigo-600" />,
    },
    {
      step: '5',
      title: 'Share & finalize document',
      desc: 'Send a private approval link and export the final PDF.',
      icon: <FileText className="h-4 w-4 text-indigo-600" />,
    },
  ];

  const capabilities = [
    {
      title: 'Verbatim Quote Verification',
      desc: 'ScopeX checks whether the quoted words actually exist in the original client message.',
      icon: <ShieldCheck className="h-4 w-4 text-indigo-600" />,
    },
    {
      title: 'Clear Requirement Status',
      desc: 'Understand what the client stated, what needs clarification, what is missing and what is only a suggestion.',
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
    },
    {
      title: 'Change-Impact Analysis',
      desc: 'See which other requirements or deliverables may be affected when an approved requirement changes.',
      icon: <GitCompare className="h-4 w-4 text-amber-600" />,
    },
    {
      title: 'Client Approval Portal',
      desc: 'Share a private approval link so clients can review the project scope without creating an account.',
      icon: <Share2 className="h-4 w-4 text-indigo-600" />,
    },
    {
      title: 'Definition of Done',
      desc: 'Convert approved requirements into measurable conditions that help everyone understand when the work is complete.',
      icon: <CheckSquare className="h-4 w-4 text-indigo-600" />,
    },
    {
      title: 'Professional Project Document',
      desc: 'Generate a structured project scope and approval document that can be reviewed and shared.',
      icon: <FileCheck2 className="h-4 w-4 text-indigo-600" />,
    },
  ];

  return (
    <main className="mx-auto max-w-5xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero Section */}
      <section className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Evidence-backed project scoping
        </span>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Turn vague client requests into clear project scopes.
        </h1>

        <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
          Clients often describe projects in incomplete or unclear messages. ScopeX
          helps you identify what they actually requested, what still needs
          clarification and what decisions are missing — before development begins.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={scrollToInput}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            Create Your First Scope
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleHeroTrySample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" />
            Try Sample Request
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Understand the requirements before you start building.
        </p>

        {/* Clean visual workflow bar */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          {workflowNodes.map((node, idx) => (
            <div key={node} className="flex items-center gap-2">
              <span className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                {node}
              </span>
              {idx < workflowNodes.length - 1 && (
                <span className="text-slate-300" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Primary Interactive Input Card */}
      <RequestInputForm
        onAnalyze={handleAnalyze}
        isSubmitting={isSubmitting}
        serverError={serverError}
        externalSample={externalSample}
      />

      {/* Core Principle Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-900">
            AI may suggest. Evidence must support. Humans must approve.
          </h2>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
              1. AI Suggestion
            </div>
            <p className="mt-1.5 text-sm text-slate-700">
              AI may help identify possible requirements.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              2. Verified Evidence
            </div>
            <p className="mt-1.5 text-sm text-slate-700">
              Every stated requirement must have evidence from the original client message.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-800">
              3. Human Decision
            </div>
            <p className="mt-1.5 text-sm text-slate-700">
              A human decides what becomes approved project scope.
            </p>
          </div>
        </div>
      </section>

      {/* Why ScopeX Example Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">Why ScopeX?</h2>
        <p className="mt-2 text-sm text-slate-600">
          Consider a typical client message:{' '}
          <span className="italic text-slate-800">
            "I need a modern e-commerce website with online payment and an admin panel. Please complete it next week."
          </span>
        </p>

        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">Client's words</th>
                <th className="px-4 py-3">What still needs clarification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">Modern design</td>
                <td className="px-4 py-3">Which design style does the client prefer?</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">Online payment</td>
                <td className="px-4 py-3">Which payment methods and gateway?</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">Admin panel</td>
                <td className="px-4 py-3">What actions should the admin perform?</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900">Next week</td>
                <td className="px-4 py-3">What is the exact delivery date?</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-sm text-slate-600">
          A message can sound complete while hiding important project decisions. ScopeX helps you identify those gaps before development starts.
        </p>
      </section>

      {/* How ScopeX Works (5 Steps) */}
      <section className="space-y-5">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-900">How ScopeX Works</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {fiveSteps.map((s) => (
            <div
              key={s.step}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                  {s.step}
                </span>
                {s.icon}
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                {s.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Important Product Capabilities (6 Cards) */}
      <section className="space-y-5">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-900">
            Built for Clear Project Scoping
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((cap) => (
            <div
              key={cap.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50">
                {cap.icon}
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                {cap.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {cap.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & AI Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Privacy, AI &amp; Data Storage
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
              <li>
                ScopeX can analyze requests using its built-in deterministic rules without sending data to an external AI model.
              </li>
              <li>
                External AI analysis is optional where configured and is controlled by the consent checkbox before you click Analyze.
              </li>
              <li>
                Your workspace drafts are saved locally in your browser (<code>localStorage</code>) so no sign-up is required.
              </li>
              <li>
                When you generate a Client Approval link, a scope snapshot and a SHA-256 hashed access token are stored on the server with an expiry date (3–30 days), and you can revoke the link at any time.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-8 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          Start with a clearer project scope.
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
          Paste a client request and discover what needs to be decided before development begins.
        </p>
        <button
          type="button"
          onClick={scrollToInput}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          Create Your First Scope
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </main>
  );
}
