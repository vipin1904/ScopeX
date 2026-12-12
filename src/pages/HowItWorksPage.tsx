import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

interface HowItWorksPageProps {
  theme?: ThemeMode;
  onSelectTheme?: (mode: ThemeMode) => void;
}

export function HowItWorksPage({
  theme = 'light',
  onSelectTheme,
}: HowItWorksPageProps) {
  const statuses = [
    {
      name: 'STATED',
      style: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      desc: 'The client clearly mentioned this.',
    },
    {
      name: 'UNCLEAR',
      style: 'border-amber-200 bg-amber-50 text-amber-800',
      desc: 'The client mentioned this, but more information is needed.',
    },
    {
      name: 'MISSING',
      style: 'border-rose-200 bg-rose-50 text-rose-800',
      desc: 'This important decision was not mentioned.',
    },
    {
      name: 'SUGGESTED',
      style: 'border-indigo-200 bg-indigo-50 text-indigo-800',
      desc: 'ScopeX recommends considering this, but the client did not explicitly request it.',
    },
    {
      name: 'APPROVED',
      style: 'border-emerald-300 bg-emerald-100 text-emerald-900',
      desc: 'A human reviewed and approved this requirement.',
    },
    {
      name: 'UNSUPPORTED',
      style: 'border-rose-200 bg-rose-50 text-rose-800',
      desc: 'The extracted quote could not be verified against the original message.',
    },
  ];

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <BookOpen className="h-3.5 w-3.5" />
            Step-by-Step User Guide
          </div>

          {onSelectTheme && (
            <div
              role="group"
              aria-label="Reading theme"
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs"
            >
              <button
                type="button"
                onClick={() => onSelectTheme('light')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                White
              </button>
              <button
                type="button"
                onClick={() => onSelectTheme('dark')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                  theme === 'dark'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark
              </button>
            </div>
          )}
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
          How to Use ScopeX
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Follow these 10 simple steps to turn any vague client message into a verified, client-approved project scope.
        </p>
      </header>

      {/* Step 1 */}
      <StepCard number="1" title="Enter a Client Request">
        <p>Copy the message your client sent you and paste it into the input box.</p>
        <blockquote className="mt-2 rounded-lg border-l-2 border-indigo-400 bg-slate-50 px-3 py-2 text-xs italic text-slate-700">
          "I need an e-commerce website with online payment, product management and an admin panel."
        </blockquote>
        <p className="mt-2">
          Select the matching <strong>Project type</strong> (Website, E-commerce website, Mobile application, General software project, or Other) so ScopeX checks the right missing decisions.
        </p>
      </StepCard>

      {/* Step 2 */}
      <StepCard number="2" title="Analyze the Message">
        <p>ScopeX reads the message and identifies possible requirements.</p>
        <p className="mt-1.5">
          It can use its optional external AI service (when consent is checked and configured) or its built-in rule-based analyzer. The result is always a <strong>draft for human review</strong>, never an automatic agreement.
        </p>
      </StepCard>

      {/* Step 3 */}
      <StepCard number="3" title="Understand the Requirement Statuses">
        <p className="mb-3">
          <strong>Evidence status</strong> shows whether words exist in the client's message. <strong>Human approval</strong> is a separate decision that only you can set.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {statuses.map((s) => (
            <div key={s.name} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${s.style}`}
              >
                {s.name}
              </span>
              <p className="mt-1.5 text-xs text-slate-700">{s.desc}</p>
            </div>
          ))}
        </div>
      </StepCard>

      {/* Step 4 */}
      <StepCard number="4" title="Review Requirements">
        <ul className="list-disc space-y-1 pl-5">
          <li>Click any requirement card to highlight the client's exact words in the Original Client Message on the left.</li>
          <li>Click <strong>Details</strong> to inspect character-level evidence verification or ambiguity explanations.</li>
          <li>Click <strong>Approve</strong>, <strong>Reject</strong>, or <strong>Edit</strong> directly on the card.</li>
          <li>Add a missing requirement manually or remove unnecessary items.</li>
        </ul>
        <ScreenPreview
          src="/screenshots/02-workspace-ledger.png"
          caption="ScopeX Workspace showing the Original Client Message, highlighted quote, and requirement review."
        />
      </StepCard>

      {/* Step 5 */}
      <StepCard number="5" title="Review Client Questions">
        <p>
          ScopeX helps you prepare questions for the client so important decisions are not left to assumptions. Examples:
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Which payment gateway should be integrated?</li>
          <li>Who will provide product images?</li>
          <li>What is the exact delivery date?</li>
        </ul>
      </StepCard>

      {/* Step 6 */}
      <StepCard number="6" title="Prepare the Project Brief">
        <p>
          The Project Brief organizes confirmed requirements, unresolved items, deliverables, responsibilities, and open decisions into clear sections. You can edit the brief directly before copying or downloading it.
        </p>
      </StepCard>

      {/* Step 7 */}
      <StepCard number="7" title="Check the Definition of Done">
        <p>
          These are measurable conditions that help the developer and client understand when an approved requirement is complete. Generated criteria start as <strong>SUGGESTED</strong> so you can edit or approve them.
        </p>
        <ScreenPreview
          src="/screenshots/06-definition-of-done.png"
          caption="Definition of Done criteria grouped by requirement with approval and completion controls."
        />
      </StepCard>

      {/* Step 8 */}
      <StepCard number="8" title="Analyze Changes">
        <p>
          When you change an approved requirement, ScopeX highlights related areas (deliverables, integrations, decisions, and Definition of Done) that may also need updating. Detected impacts are recommendations for human review, never automatic edits.
        </p>
        <ScreenPreview
          src="/screenshots/05-change-impact.png"
          caption="Change-Impact Analysis showing previous vs. updated requirement and flagged downstream impacts."
        />
      </StepCard>

      {/* Step 9 */}
      <StepCard number="9" title="Share for Client Approval">
        <p>
          Generate a private expiring link and share it with your client. The client can review the scope and submit an approval decision or request changes without creating an account. If you edit the scope later, the previous approval is marked outdated so you can request renewed approval.
        </p>
        <ScreenPreview
          src="/screenshots/07-client-approval-portal.png"
          caption="Client Approval Portal (/approve/:token) where clients review scope and submit decisions without login."
        />
      </StepCard>

      {/* Step 10 */}
      <StepCard number="10" title="Generate the Final Document">
        <p>
          Open the <strong>Project Brief</strong> tab and click <strong>Download PDF</strong> to save the formatted <em>Project Scope &amp; Approval Document</em> containing confirmed scope, deliverables, Definition of Done, unresolved items, and client approval status.
        </p>
        <ScreenPreview
          src="/screenshots/08-pdf-export.png"
          caption="Project Brief view with one-click Copy, Markdown, TXT, and Professional PDF export."
        />
      </StepCard>

      {/* CTA */}
      <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6 text-center sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">Ready to try it yourself?</h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Load a sample client request or paste your own message in seconds.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Try it yourself
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}

function StepCard({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
          {number}
        </span>
        <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
          {title}
        </h2>
      </div>
      <div className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
        {children}
      </div>
    </section>
  );
}

function ScreenPreview({ src, caption }: { src: string; caption: string }) {
  return (
    <figure className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <img src={src} alt={caption} className="w-full object-cover" loading="lazy" />
      <figcaption className="border-t border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-500">
        {caption}
      </figcaption>
    </figure>
  );
}
