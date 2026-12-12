import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckSquare,
  ClipboardList,
  FileText,
  GitCompare,
  HelpCircle,
  Info,
  ListChecks,
  PlusCircle,
  Share2,
  Table2,
  Trash2,
} from 'lucide-react';
import { OpenDecisionsSummary } from '../components/OpenDecisionsSummary';
import { OriginalRequestPanel } from '../components/OriginalRequestPanel';
import { StatusLegend, WorkflowProgress } from '../components/WorkflowProgress';
import { AmbiguityFindingsPanel } from '../features/analysis/AmbiguityFindingsPanel';
import { ClientApprovalSharePanel } from '../features/approval/ClientApprovalSharePanel';
import { ProjectBriefEditor } from '../features/brief/ProjectBriefEditor';
import { DeliverablesChecklist } from '../features/deliverables/DeliverablesChecklist';
import { DefinitionOfDonePanel } from '../features/dod/DefinitionOfDonePanel';
import { ChangeImpactPanel } from '../features/impact/ChangeImpactPanel';
import { MissingDecisionsList } from '../features/ledger/MissingDecisionsList';
import { ScopeLedger } from '../features/ledger/ScopeLedger';
import { ClientQuestionsList } from '../features/questions/ClientQuestionsList';
import {
  analyzeRequirementChangeAPI,
  generateDoDCriteriaAPI,
  notifyScopeUpdatedAPI,
} from '../services/api';
import { deleteDraft, getDraftById, saveDraft } from '../services/draftStorage';
import {
  PROJECT_TYPE_OPTIONS,
  type AmbiguityFinding,
  type ImpactDecision,
  type MissingDecisionItem,
  type RequirementItem,
  type ScopeDraft,
} from '../types/scope';

type TabKey =
  | 'ledger'
  | 'missing'
  | 'questions'
  | 'deliverables'
  | 'dod'
  | 'impact'
  | 'brief'
  | 'approval';

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<ScopeDraft | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('ledger');
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [highlightRange, setHighlightRange] = useState<{
    startIndex: number;
    endIndex: number;
    label?: string;
  } | null>(null);
  const [impactNotice, setImpactNotice] = useState<string | null>(null);
  const [isGeneratingDoD, setIsGeneratingDoD] = useState(false);

  useEffect(() => {
    if (!id) return;
    const found = getDraftById(id);
    setDraft(found ?? null);
    if (found?.requirements[0]) {
      const first = found.requirements[0];
      setSelectedReqId(first.id);
      if (
        typeof first.evidence.startIndex === 'number' &&
        typeof first.evidence.endIndex === 'number'
      ) {
        setHighlightRange({
          startIndex: first.evidence.startIndex,
          endIndex: first.evidence.endIndex,
          label: first.title,
        });
      }
    }
  }, [id]);

  const updateDraft = (
    updater: (prev: ScopeDraft) => ScopeDraft,
    bumpVersion = false
  ) => {
    setDraft((prev) => {
      if (!prev) return prev;
      let updated = updater(prev);
      if (bumpVersion) {
        const nextVersion = (prev.scopeVersion ?? 1) + 1;
        updated = { ...updated, scopeVersion: nextVersion };
        if (updated.clientApproval?.shareId) {
          void notifyScopeUpdatedAPI(updated.clientApproval.shareId, nextVersion);
        }
      }
      return saveDraft(updated);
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

  const handleRequirementsChange = async (nextRequirements: RequirementItem[]) => {
    const prevRequirements = draft.requirements;

    // Detect if an already-APPROVED requirement had its title/interpretation/status edited
    const editedApproved: Array<{
      previous: RequirementItem;
      updated: RequirementItem;
    }> = [];
    for (const nextReq of nextRequirements) {
      const prevReq = prevRequirements.find((r) => r.id === nextReq.id);
      if (
        prevReq &&
        prevReq.approvalStatus === 'APPROVED' &&
        (prevReq.title !== nextReq.title ||
          prevReq.interpretation !== nextReq.interpretation ||
          prevReq.status !== nextReq.status)
      ) {
        editedApproved.push({ previous: prevReq, updated: nextReq });
      }
    }

    const scopeChangedAfterClientApproval =
      draft.clientApproval?.decision === 'APPROVED' &&
      (editedApproved.length > 0 ||
        nextRequirements.length !== prevRequirements.length);

    updateDraft(
      (prev) => ({ ...prev, requirements: nextRequirements }),
      editedApproved.length > 0 || scopeChangedAfterClientApproval
    );

    if (editedApproved.length > 0) {
      for (const pair of editedApproved) {
        try {
          const changeRecord = await analyzeRequirementChangeAPI({
            previous: pair.previous,
            updated: pair.updated,
            allRequirements: nextRequirements,
            deliverables: draft.deliverables,
            missingDecisions: draft.missingDecisions,
            definitionOfDone: draft.definitionOfDone ?? [],
          });
          updateDraft((prev) => ({
            ...prev,
            changeHistory: [changeRecord, ...(prev.changeHistory ?? [])],
          }));
          setImpactNotice(
            `Change-Impact Analysis ran for "${pair.updated.title}" (${changeRecord.impacts.length} impact item(s) identified).`
          );
        } catch {
          setImpactNotice(
            `Edited approved requirement "${pair.updated.title}". Could not reach backend impact analyzer.`
          );
        }
      }
    }
  };

  const handleGenerateDoD = async () => {
    setIsGeneratingDoD(true);
    try {
      const criteria = await generateDoDCriteriaAPI(
        draft.requirements,
        draft.definitionOfDone ?? []
      );
      updateDraft((prev) => ({ ...prev, definitionOfDone: criteria }));
    } finally {
      setIsGeneratingDoD(false);
    }
  };

  const handleUpdateImpactDecision = (
    changeId: string,
    impactId: string,
    decision: ImpactDecision
  ) => {
    updateDraft((prev) => ({
      ...prev,
      changeHistory: (prev.changeHistory ?? []).map((rec) =>
        rec.id === changeId
          ? {
              ...rec,
              impacts: rec.impacts.map((imp) =>
                imp.id === impactId ? { ...imp, decision } : imp
              ),
            }
          : rec
      ),
    }));
  };

  const handleSelectRequirement = (req: RequirementItem) => {
    setSelectedReqId(req.id);
    if (
      typeof req.evidence.startIndex === 'number' &&
      typeof req.evidence.endIndex === 'number'
    ) {
      setHighlightRange({
        startIndex: req.evidence.startIndex,
        endIndex: req.evidence.endIndex,
        label: req.title,
      });
    } else {
      setHighlightRange(null);
    }
  };

  const handleSelectAmbiguityPhrase = (finding: AmbiguityFinding) => {
    setHighlightRange({
      startIndex: finding.startIndex,
      endIndex: finding.endIndex,
      label: finding.phrase,
    });
  };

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
              reason: 'Added from Missing-Decision Checklist (no direct client quote).',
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
    if (!window.confirm('Delete this scope draft from your browser storage?')) {
      return;
    }
    deleteDraft(draft.id);
    navigate('/drafts');
  };

  const openMissingCount = draft.missingDecisions.filter(
    (m) => m.status === 'MISSING'
  ).length;
  const dodCount = (draft.definitionOfDone ?? []).length;
  const changeCount = (draft.changeHistory ?? []).length;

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
      key: 'dod',
      label: 'Definition of Done',
      count: dodCount,
      icon: <CheckSquare className="h-4 w-4" />,
    },
    {
      key: 'impact',
      label: 'Change Impact',
      count: changeCount,
      icon: <GitCompare className="h-4 w-4" />,
    },
    {
      key: 'brief',
      label: 'Project Brief',
      icon: <FileText className="h-4 w-4" />,
    },
    {
      key: 'approval',
      label: 'Client Approval',
      icon: <Share2 className="h-4 w-4" />,
    },
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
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
            <span>Version v{draft.scopeVersion ?? 1}</span>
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

      <WorkflowProgress draft={draft} activeTab={activeTab} />

      {impactNotice && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{impactNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('impact')}
            className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Review Change Impact
          </button>
        </div>
      )}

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

      <OriginalRequestPanel
        originalRequest={draft.originalRequest}
        projectTypeLabel={projectTypeLabel}
        highlightRange={highlightRange}
      />

      <OpenDecisionsSummary draft={draft} />

      {draft.ambiguityFindings && draft.ambiguityFindings.length > 0 && (
        <AmbiguityFindingsPanel
          findings={draft.ambiguityFindings}
          onSelectPhrase={handleSelectAmbiguityPhrase}
        />
      )}

      <StatusLegend />

      <div
        role="tablist"
        aria-label="Scope workspace sections"
        className="no-print flex gap-1 overflow-x-auto border-b border-slate-200 pb-px"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors ${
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

      <section className="pt-1">
        {activeTab === 'ledger' && (
          <ScopeLedger
            requirements={draft.requirements}
            selectedId={selectedReqId}
            onSelect={handleSelectRequirement}
            onChange={(reqs) => {
              void handleRequirementsChange(reqs);
            }}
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

        {activeTab === 'dod' && (
          <DefinitionOfDonePanel
            requirements={draft.requirements}
            criteria={draft.definitionOfDone ?? []}
            onGenerate={handleGenerateDoD}
            isGenerating={isGeneratingDoD}
            onChange={(definitionOfDone) =>
              updateDraft((prev) => ({ ...prev, definitionOfDone }))
            }
          />
        )}

        {activeTab === 'impact' && (
          <ChangeImpactPanel
            changeHistory={draft.changeHistory ?? []}
            onUpdateImpactDecision={handleUpdateImpactDecision}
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

        {activeTab === 'approval' && (
          <ClientApprovalSharePanel
            draft={draft}
            onUpdateApproval={(clientApproval) =>
              updateDraft((prev) => ({ ...prev, clientApproval }))
            }
            onUpdateMeta={(patch) =>
              updateDraft((prev) => ({ ...prev, ...patch }))
            }
          />
        )}
      </section>
    </main>
  );
}
