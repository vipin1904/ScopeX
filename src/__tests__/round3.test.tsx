import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DefinitionOfDonePanel } from '../features/dod/DefinitionOfDonePanel';
import { ChangeImpactPanel } from '../features/impact/ChangeImpactPanel';
import { buildScopePdfData } from '../utils/pdfExporter';
import type {
  DefinitionOfDoneItem,
  RequirementChangeRecord,
  RequirementItem,
  ScopeDraft,
} from '../types/scope';

describe('Round 3 — ChangeImpactPanel', () => {
  it('renders change record and allows accepting or dismissing an impact', () => {
    const records: RequirementChangeRecord[] = [
      {
        id: 'chg_1',
        requirementId: 'req_1',
        requirementTitle: 'Online payment',
        previousTitle: 'Online payment',
        previousInterpretation: 'Support online payments.',
        previousStatus: 'STATED',
        newTitle: 'Online payment',
        newInterpretation: 'Support online payments and refunds.',
        newStatus: 'STATED',
        changedAt: new Date().toISOString(),
        impacts: [
          {
            id: 'imp_1',
            targetTitle: 'Refund & cancellation handling',
            category: 'Integration',
            severity: 'Direct impact',
            reason: 'Refund hooks required.',
            decision: 'pending',
          },
        ],
      },
    ];

    const onUpdate = vi.fn();
    render(
      <ChangeImpactPanel
        changeHistory={records}
        onUpdateImpactDecision={onUpdate}
      />
    );

    expect(screen.getByText(/Refund & cancellation handling/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /accept/i }));
    expect(onUpdate).toHaveBeenCalledWith('chg_1', 'imp_1', 'accepted');
  });
});

describe('Round 3 — DefinitionOfDonePanel', () => {
  it('keeps generated criteria labeled SUGGESTED until approved and allows adding custom criteria', () => {
    const reqs: RequirementItem[] = [
      {
        id: 'req_1',
        title: 'Online payment',
        exactQuote: 'online payment',
        interpretation: 'Customers pay online.',
        status: 'STATED',
        approvalStatus: 'APPROVED',
        humanEdited: false,
        evidence: { verified: true, matchType: 'exact' },
      },
    ];
    const criteria: DefinitionOfDoneItem[] = [
      {
        id: 'dod_1',
        requirementId: 'req_1',
        requirementTitle: 'Online payment',
        criterion: 'Failed transactions display an understandable error.',
        status: 'pending',
        approvalStatus: 'SUGGESTED',
        humanEdited: false,
      },
    ];

    const onChange = vi.fn();
    render(
      <DefinitionOfDonePanel
        requirements={reqs}
        criteria={criteria}
        onGenerate={vi.fn().mockResolvedValue(undefined)}
        isGenerating={false}
        onChange={onChange}
      />
    );

    expect(screen.getAllByText('SUGGESTED').length).toBeGreaterThanOrEqual(2);
    fireEvent.click(screen.getByRole('button', { name: /^approve$/i }));
    const updated = onChange.mock.calls[0][0] as DefinitionOfDoneItem[];
    expect(updated[0].approvalStatus).toBe('APPROVED');
  });
});

describe('Round 3 — Professional PDF Data Assembly', () => {
  it('separates unresolved items from confirmed scope and includes non-contract disclaimer', () => {
    const draft: ScopeDraft = {
      id: 'scope_pdf_1',
      title: 'Clothing Store',
      projectType: 'ecommerce',
      originalRequest: 'Need online store with modern design.',
      engineUsed: 'deterministic',
      warnings: [],
      requirements: [
        {
          id: 'r1',
          title: 'Online store',
          exactQuote: 'online store',
          interpretation: 'Build online store.',
          status: 'STATED',
          approvalStatus: 'APPROVED',
          humanEdited: false,
          evidence: { verified: true, matchType: 'exact' },
        },
        {
          id: 'r2',
          title: 'Modern design',
          exactQuote: 'modern design',
          interpretation: 'Polished UI.',
          status: 'UNCLEAR',
          approvalStatus: 'PENDING',
          humanEdited: false,
          ambiguityReason: 'No reference sites provided.',
          evidence: { verified: true, matchType: 'exact' },
        },
      ],
      missingDecisions: [],
      questions: [],
      deliverables: [],
      scopeVersion: 2,
      clientApproval: {
        shareId: 'apr_1',
        shareUrl: 'https://example.com/approve/tok',
        scopeVersion: 1,
        createdAt: new Date().toISOString(),
        expiresAt: new Date().toISOString(),
        revoked: false,
        decision: 'APPROVED',
        clientName: 'Priya',
        approvedVersion: 1,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const pdfData = buildScopePdfData(draft);
    expect(pdfData.documentTitle).toBe('Project Scope & Approval Document');
    expect(pdfData.disclaimer).toContain('not a legally binding contract');
    expect(pdfData.clientApprovalStatus).toContain('Outdated Approval');
    expect(pdfData.approvedRequirementRows).toHaveLength(1);
    expect(pdfData.unresolvedRows).toHaveLength(1);
  });
});
