import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export function HowItWorksPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          Core Principle
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          AI may suggest. Evidence must support. Humans must approve.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Clients often send vague messages like "I need a modern e-commerce website with online payment next week." ScopeX separates what the client actually wrote from what is ambiguous or missing, so freelancers and teams never start coding on false assumptions.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              1. Verbatim Quote Verification
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Every extracted requirement is checked against the original client message on the backend. If a quote cannot be verified, it is marked Unsupported and downgraded—never fabricated.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              2. Clear Status Separation
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              <strong>STATED</strong> means clearly written. <strong>UNCLEAR</strong> means mentioned but incomplete. <strong>MISSING</strong> means unmentioned. <strong>SUGGESTED</strong> is a recommendation. <strong>APPROVED</strong> can only be set by a human.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              3. Deterministic Fallback Engine
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              ScopeX works even without an external AI API key. If an external AI service is unavailable or returns invalid JSON, ScopeX falls back cleanly to its built-in TypeScript analyzer.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              4. Privacy & Data Handling
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Drafts are stored locally in your browser. External AI processing is opt-in via the consent checkbox; you can uncheck it anytime to run strictly local deterministic analysis.
            </p>
          </div>
        </div>

        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Try ScopeX Now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">
          Round 3 Capabilities (Implemented)
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          ScopeX includes the full Round 3 alignment and approval workflow:
        </p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs text-slate-700">
          <li>
            <strong>Change-Impact Analysis:</strong> Rule-based dependency tracking when an approved requirement is edited, recording change history and flagging affected items for human review.
          </li>
          <li>
            <strong>Client Approval Portal:</strong> Secure, hashed, expiring share links for clients to review scope and approve or request changes without creating an account.
          </li>
          <li>
            <strong>Definition of Done &amp; Professional PDF:</strong> Measurable completion criteria generated from approved requirements (labeled SUGGESTED until approved) and a multi-page Project Scope &amp; Approval Document PDF export.
          </li>
        </ul>
      </section>
    </main>
  );
}
