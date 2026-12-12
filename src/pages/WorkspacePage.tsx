import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  GitCompare,
  MoreHorizontal,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { GuidedTourBar } from '../components/GuidedTourBar';
import { OpenDecisionsSummary } from '../components/OpenDecisionsSummary';
import { OriginalRequestPanel } from '../components/OriginalRequestPanel';
import { Toast, type ToastMessage } from '../components/Toast';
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
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (text: string, tone: 'success' | 'info' = 'success') => {
    const idVal = String(Date.now());
    setToast({ id: idVal, text, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === idVal ? null : prev));
    }, 2800);
  };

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
          showToast('Change-Impact Analysis updated.', 'info');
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
      showToast(`Generated ${criteria.length} Definition of Done criteria.`);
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
    showToast(`Added "${decision.title}" to Requirements.`);
  };

  const openMissingCount = draft.missingDecisions.filter(
    (m) => m.status === 'MISSING'
  ).length;
  const dodCount = (draft.definitionOfDone ?? []).length;
  const changeCount = (draft.changeHistory ?? []).length;

  const tabs: Array<{ key: TabKey; label: string; count?: number }> = [
    { key: 'ledger', label: 'Requirements', count: draft.requirements.length },
    { key: 'missing', label: 'Missing Decisions', count: openMissingCount },
    { key: 'questions', label: 'Client Questions', count: draft.questions.length },
    { key: 'deliverables', label: 'Deliverables' },
    { key: 'dod', label: 'Definition of Done', count: dodCount },
    { key: 'impact', label: 'Change Impact', count: changeCount },
    { key: 'brief', label: 'Project Brief' },
    { key: 'approval', label: 'Client Approval' },
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-4 px-4 py-5 sm:px-6">
      {/* Compact Top Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <input
            type="text"
            aria-label="Project name"
            value={draft.title}
            onChange={(e) =>
              updateDraft((prev) => ({ ...prev, title: e.target.value }))
            }
            className="w-full max-w-lg rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-lg font-bold text-slate-900 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:outline-none sm:text-xl"
          />
          <div className="mt-0.5 flex flex-wrap items-center gap-2 px-1 text-xs text-slate-500">
            <span>Saved locally</span>
            <span>•</span>
            <span>v{draft.scopeVersion ?? 1}</span>
            <span>•</span>
            <span>
              {draft.engineUsed === 'ai' ? 'AI + Quote Verifier' : 'Built-in Rules + Quote Verifier'}
            </span>
          </div>
        </div>

        <div className="relative flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            New Analysis
          </Link>

          <button
            type="button"
            onClick={() => setMoreMenuOpen((p) => !p)}
            aria-label="More actions"
            className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {moreMenuOpen && (
            <div className="absolute right-0 top-10 z-20 w-44 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  setConfirmDeleteOpen(true);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Draft
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Single Compact Workflow Indicator */}
      <WorkflowProgress activeTab={activeTab} />

      {/* Compact Collapsible Quick Guide */}
      <GuidedTourBar onSelectTab={(t) => setActiveTab(t)} />

      {/* Compact 4-Number Scope Summary */}
      <OpenDecisionsSummary draft={draft} />

      {/* Contextual Change-Impact or Contradiction Notice (only when triggered) */}
      {impactNotice && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{impactNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('impact')}
            className="rounded-md bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Review Impacts
          </button>
        </div>
      )}

      {draft.warnings.length > 0 && (
        <div className="no-print space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          {draft.warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {/* Two-Panel Main Workspace */}
      <div className="space-y-5 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6 lg:space-y-0">
        {/* LEFT PANEL — CLIENT MESSAGE & POTENTIAL ISSUES */}
        <aside className="no-print space-y-4 lg:sticky lg:top-20 lg:col-span-4">
          <OriginalRequestPanel
            originalRequest={draft.originalRequest}
            projectTypeLabel={projectTypeLabel}
            highlightRange={highlightRange}
          />

          {draft.ambiguityFindings && draft.ambiguityFindings.length > 0 && (
            <AmbiguityFindingsPanel
              findings={draft.ambiguityFindings}
              onSelectPhrase={handleSelectAmbiguityPhrase}
            />
          )}
        </aside>

        {/* RIGHT PANEL — SECTION TABS & WORKSPACE */}
        <div className="min-w-0 space-y-4 lg:col-span-8">
          {/* Mobile section selector (no horizontal overflow) */}
          <div className="no-print sm:hidden">
            <label htmlFor="workspace-section" className="sr-only">
              Workspace section
            </label>
            <select
              id="workspace-section"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as TabKey)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900"
            >
              {tabs.map((tab) => (
                <option key={tab.key} value={tab.key}>
                  {tab.label}
                  {typeof tab.count === 'number' ? ` (${tab.count})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Desktop/Tablet clean wrapping pill tabs (zero horizontal scrollbar) */}
          <div
            role="tablist"
            aria-label="Scope workspace sections"
            className="no-print hidden flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 sm:flex"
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
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                        active
                          ? 'bg-indigo-500 text-white'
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

          {activeTab === 'ledger' && <StatusLegend />}

          <section>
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
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete scope draft?"
        description="This permanently removes this draft from your browser storage."
        confirmLabel="Delete Draft"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          deleteDraft(draft.id);
          navigate('/drafts');
        }}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </main>
  );
}
