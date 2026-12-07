import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { RequestInputForm } from '../features/analysis/RequestInputForm';
import { ScopeLedger } from '../features/ledger/ScopeLedger';
import { buildProjectBriefMarkdown } from '../utils/briefGenerator';
import { saveDraft, loadAllDrafts, deleteDraft } from '../services/draftStorage';
import { SAMPLE_CLIENT_REQUEST, type RequirementItem, type ScopeDraft } from '../types/scope';

describe('RequestInputForm', () => {
  it('validates empty input without crashing and loads sample request', () => {
    const onAnalyze = vi.fn().mockResolvedValue(undefined);
    render(
      <RequestInputForm
        onAnalyze={onAnalyze}
        isSubmitting={false}
        serverError={null}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /analyze request/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      /please paste a client request/i
    );
    expect(onAnalyze).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /sample 1: e-commerce website/i }));
    const textarea = screen.getByLabelText(/client message/i) as HTMLTextAreaElement;
    expect(textarea.value).toBe(SAMPLE_CLIENT_REQUEST);
  });
});

describe('ScopeLedger & Brief Generation', () => {
  const sampleReqs: RequirementItem[] = [
    {
      id: 'req_1',
      title: 'Online payment',
      exactQuote: 'online payment',
      interpretation: 'Customers can pay online.',
      status: 'UNCLEAR',
      approvalStatus: 'PENDING',
      humanEdited: false,
      ambiguityReason: 'Gateway not specified.',
      evidence: { verified: true, matchType: 'exact' },
    },
    {
      id: 'req_2',
      title: 'AI Suggested SEO',
      exactQuote: '',
      interpretation: 'Add XML sitemap and meta tags.',
      status: 'SUGGESTED',
      approvalStatus: 'PENDING',
      humanEdited: false,
      evidence: { verified: false, matchType: 'none' },
    },
  ];

  it('allows approving a requirement in ScopeLedger', () => {
    const onChange = vi.fn();
    render(<ScopeLedger requirements={sampleReqs} onChange={onChange} />);

    const approveButtons = screen.getAllByRole('button', { name: /approve/i });
    fireEvent.click(approveButtons[0]);

    expect(onChange).toHaveBeenCalledTimes(1);
    const updated = onChange.mock.calls[0][0] as RequirementItem[];
    expect(updated[0].approvalStatus).toBe('APPROVED');
  });

  it('keeps unapproved suggestions out of Confirmed Requirements in the brief', () => {
    const draft: ScopeDraft = {
      id: 'draft_1',
      title: 'Test E-commerce',
      projectType: 'ecommerce',
      originalRequest: SAMPLE_CLIENT_REQUEST,
      engineUsed: 'deterministic',
      warnings: [],
      requirements: [
        { ...sampleReqs[0], approvalStatus: 'APPROVED' },
        { ...sampleReqs[1], approvalStatus: 'REJECTED' },
      ],
      missingDecisions: [],
      questions: [],
      deliverables: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const brief = buildProjectBriefMarkdown(draft);
    expect(brief).toContain('## 3. Confirmed Requirements');
    expect(brief).toContain('Online payment');
    expect(brief).not.toContain('AI Suggested SEO');
  });
});

describe('Draft Storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves, loads, and deletes drafts in localStorage', () => {
    const draft: ScopeDraft = {
      id: 'draft_abc',
      title: 'My Draft',
      projectType: 'website',
      originalRequest: 'Need a 5-page website.',
      engineUsed: 'deterministic',
      warnings: [],
      requirements: [],
      missingDecisions: [],
      questions: [],
      deliverables: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    saveDraft(draft);
    expect(loadAllDrafts()).toHaveLength(1);

    deleteDraft('draft_abc');
    expect(loadAllDrafts()).toHaveLength(0);
  });
});
