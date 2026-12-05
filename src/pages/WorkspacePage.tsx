import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ClipboardList,
  FileText,
  HelpCircle,
  Info,
  ListChecks,
  PlusCircle,
  Table2,
  Trash2,
} from 'lucide-react';
import { OpenDecisionsSummary } from '../components/OpenDecisionsSummary';
import { OriginalRequestPanel } from '../components/OriginalRequestPanel';
import { ProjectBriefEditor } from '../features/brief/ProjectBriefEditor';
import { DeliverablesChecklist } from '../features/deliverables/DeliverablesChecklist';
import { MissingDecisionsList } from '../features/ledger/MissingDecisionsList';
import { ScopeLedger } from '../features/ledger/ScopeLedger';
import { ClientQuestionsList } from '../features/questions/ClientQuestionsList';
import { deleteDraft, getDraftById, saveDraft } from '../services/draftStorage';
import {
  PROJECT_TYPE_OPTIONS,
  type MissingDecisionItem,
  type ScopeDraft,
} from '../types/scope';

type TabKey = 'ledger' | 'missing' | 'questions' | 'deliverables' | 'brief';

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<ScopeDraft | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('ledger');

  useEffect(() => {
    if (!id) return;
    const found = getDraftById(id);
    setDraft(found ?? null);
  }, [id]);

  const updateDraft = (updater: (prev: ScopeDraft) => ScopeDraft) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = saveDraft(updater(prev));
      return next;
    });
  };

  if (!draft) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Draft not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This draft may have been deleted or cleared from your browser storage.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <PlusCircle className="h-4 w-4" />
          Start New Analysis
        </Link>
      </main>
    );
  }

  const projectTypeLabel =
    PROJECT_TYPE_OPTIONS.find((o) => o.value === draft.projectType)?.label ??
    draft.projectType;

  const handleAddMissingToLedger = (decision: MissingDecisionItem) => {
    updateDraft((prev) => {
      const reqId = `req_${Date.now().toString(36)}`;
      return {
        ...prev,
        requirements: [
          ...prev.requirements,
          {
            id: reqId,
            title: decision.title,
            exactQuote: '',
            interpretation: decision.whyItMatters,
            status: 'MISSING',
            approvalStatus: 'PENDING',
            humanEdited: true,
            relatedMissingDecisionId: decision.id,
            evidence: {
              verified: false,
              matchType: 'none',
              reason: 'Added from Missing-Decision Checklist (no client quote).',
            },
            category: decision.category,
          },
        ],
        missingDecisions: prev.missingDecisions.map((m) =>
          m.id === decision.id
            ? { ...m, status: 'ADDRESSED', convertedRequirementId: reqId }
            : m
        ),
      };
    });
    setActiveTab('ledger');
  };

  const handleDeleteDraft = () => {
    deleteDraft(draft.id);
    navigate('/drafts');
  };

  const openMissingCount = draft.missingDecisions.filter(
    (m) => m.status === 'MISSING'
  ).length;

  const tabs: Array<{
    key: TabKey;
    label: string;
    count?: number;
    icon: React.ReactNode;
  }> = [
    {
      key: 'ledger',
      label: 'Scope Ledger',
      count: draft.requirements.length,
      icon: <Table2 className="h-4 w-4" />,
    },
    {
      key: 'missing',
      label: 'Missing Decisions',
      count: openMissingCount,
      icon: <ClipboardList className="h-4 w-4" />,
    },
    {
      key: 'questions',
      label: 'Client Questions',
      count: draft.questions.length,
      icon: <HelpCircle className="h-4 w-4" />,
    },
    {
      key: 'deliverables',
      label: 'Deliverables',
      count: draft.deliverables.length,
      icon: <ListChecks className="h-4 w-4" />,
    },
    {
      key: 'brief',
      label: 'Project Brief',
      icon: <FileText className="h-4 w-4" />,
    },
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      {/* Header bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <input
            type="text"
            aria-label="Draft title"
            value={draft.title}
            onChange={(e) =>
              updateDraft((prev) => ({ ...prev, title: e.target.value }))
            }
            className="w-full max-w-xl rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-xl font-bold text-slate-900 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>
              Engine:{' '}
              <strong className="font-medium text-slate-700">
                {draft.engineUsed === 'ai'
                  ? 'External AI + Quote Verifier'
                  : 'Deterministic Engine + Quote Verifier'}
              </strong>
            </span>
            <span>•</span>
            <span>Auto-saved locally</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            New Analysis
          </Link>
          <button
            type="button"
            onClick={handleDeleteDraft}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Draft
          </button>
        </div>
      </div>

      {/* Notices & Warnings */}
      {draft.fallbackNotice && (
        <div className="no-print flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <span>{draft.fallbackNotice}</span>
        </div>
      )}

      {draft.warnings.length > 0 && (
        <div className="no-print space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          {draft.warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {/* Always-accessible original client request */}
      <OriginalRequestPanel
        originalRequest={draft.originalRequest}
        projectTypeLabel={projectTypeLabel}
      />

      {/* Explainable open-decisions summary */}
      <OpenDecisionsSummary draft={draft} />

      {/* Workspace Tabs */}
      <div className="no-print flex gap-1 overflow-x-auto border-b border-slate-200 pb-px">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    active
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <section className="pt-1">
        {activeTab === 'ledger' && (
          <ScopeLedger
            requirements={draft.requirements}
            onChange={(requirements) =>
              updateDraft((prev) => ({ ...prev, requirements }))
            }
          />
        )}

        {activeTab === 'missing' && (
          <MissingDecisionsList
            items={draft.missingDecisions}
            onChange={(missingDecisions) =>
              updateDraft((prev) => ({ ...prev, missingDecisions }))
            }
            onAddToLedger={handleAddMissingToLedger}
          />
        )}

        {activeTab === 'questions' && (
          <ClientQuestionsList
            questions={draft.questions}
            onChange={(questions) =>
              updateDraft((prev) => ({ ...prev, questions }))
            }
          />
        )}

        {activeTab === 'deliverables' && (
          <DeliverablesChecklist
            deliverables={draft.deliverables}
            onChange={(deliverables) =>
              updateDraft((prev) => ({ ...prev, deliverables }))
            }
          />
        )}

        {activeTab === 'brief' && (
          <ProjectBriefEditor
            draft={draft}
            onSaveCustomBrief={(customBriefMarkdown) =>
              updateDraft((prev) => ({ ...prev, customBriefMarkdown }))
            }
          />
        )}
      </section>
    </main>
  );
}
