import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PROJECT_TYPE_OPTIONS, type ScopeDraft } from '../types/scope';

export interface ScopePdfSummaryData {
  documentTitle: string;
  projectName: string;
  projectTypeLabel: string;
  version: string;
  createdDate: string;
  clientDetails: string;
  developerDetails: string;
  overview: string;
  objectives: string[];
  confirmedScopeRows: string[][];
  approvedRequirementRows: string[][];
  deliverableRows: string[][];
  dodRows: string[][];
  assumptions: string[];
  exclusions: string[];
  dependencies: string[];
  unresolvedRows: string[][];
  openQuestionRows: string[][];
  timelineText: string;
  changeHistoryRows: string[][];
  clientApprovalStatus: string;
  approvalMeta: string;
  disclaimer: string;
}

export function buildScopePdfData(draft: ScopeDraft): ScopePdfSummaryData {
  const projectTypeLabel =
    PROJECT_TYPE_OPTIONS.find((o) => o.value === draft.projectType)?.label ??
    draft.projectType;
  const versionNum = draft.scopeVersion ?? 1;

  const confirmed = draft.requirements.filter(
    (r) =>
      r.approvalStatus !== 'REJECTED' &&
      (r.approvalStatus === 'APPROVED' || r.status === 'STATED')
  );
  const approvedOnly = draft.requirements.filter(
    (r) => r.approvalStatus === 'APPROVED'
  );
  const unresolved = draft.requirements.filter(
    (r) => r.status === 'UNCLEAR' && r.approvalStatus !== 'REJECTED'
  );
  const missing = draft.missingDecisions.filter((m) => m.status === 'MISSING');

  const timelineReq = draft.requirements.find((r) => r.category === 'Timeline');
  let timelineText =
    'To be confirmed. No specific timeline was stated or approved.';
  if (timelineReq && timelineReq.status === 'STATED' && timelineReq.approvalStatus === 'APPROVED') {
    timelineText = `${timelineReq.interpretation} (Evidence: "${timelineReq.exactQuote}")`;
  } else if (timelineReq) {
    timelineText = `To be confirmed. Client mentioned "${timelineReq.exactQuote}", pending confirmation against final scope.`;
  }

  const approval = draft.clientApproval;
  const isOutdated =
    approval?.decision === 'APPROVED' &&
    typeof approval.approvedVersion === 'number' &&
    versionNum > approval.approvedVersion;

  let clientApprovalStatus = 'Pending Client Review';
  let approvalMeta = 'Not yet submitted by client.';
  if (approval) {
    if (approval.revoked) {
      clientApprovalStatus = 'Link Revoked (Pending Fresh Approval)';
    } else if (approval.decision === 'APPROVED') {
      clientApprovalStatus = isOutdated
        ? 'Outdated Approval (Scope Modified Since Approval)'
        : 'Client Approved';
      approvalMeta = `Approved by ${approval.clientName ?? 'Client'} on ${
        approval.respondedAt
          ? new Date(approval.respondedAt).toLocaleString()
          : 'N/A'
      } | Approved Scope Version: v${approval.approvedVersion ?? versionNum}`;
    } else if (approval.decision === 'CHANGES_REQUESTED') {
      clientApprovalStatus = 'Changes Requested by Client';
      approvalMeta = `Submitted by ${approval.clientName ?? 'Client'} on ${
        approval.respondedAt
          ? new Date(approval.respondedAt).toLocaleString()
          : 'N/A'
      }${approval.clientComment ? ` | Comment: "${approval.clientComment}"` : ''}`;
    }
  }

  return {
    documentTitle: 'Project Scope & Approval Document',
    projectName: draft.title,
    projectTypeLabel,
    version: `v${versionNum}`,
    createdDate: new Date(draft.createdAt).toLocaleDateString('en-US'),
    clientDetails: draft.clientName?.trim() || 'Not specified',
    developerDetails: draft.developerName?.trim() || 'Not specified',
    overview: `This Project Scope & Approval Document defines the confirmed requirements, deliverables, completion criteria, and open decisions for "${draft.title}" (${projectTypeLabel}). Unresolved items are kept strictly separate from approved scope.`,
    objectives: [
      'Align client and developer expectations before development begins.',
      'Separate verified client statements from assumptions, suggestions, and missing decisions.',
      'Establish measurable Definition of Done criteria for approved requirements.',
    ],
    confirmedScopeRows:
      confirmed.length > 0
        ? confirmed.map((r) => [
            r.title,
            r.interpretation,
            r.exactQuote ? `"${r.exactQuote}"` : 'No direct quote',
            r.approvalStatus,
          ])
        : [['To be confirmed', 'No confirmed requirements yet.', '—', 'PENDING']],
    approvedRequirementRows:
      approvedOnly.length > 0
        ? approvedOnly.map((r) => [r.title, r.interpretation, r.status])
        : [['Pending', 'No requirements have been human-approved yet.', 'PENDING']],
    deliverableRows:
      draft.deliverables.length > 0
        ? draft.deliverables.map((d) => [
            d.title,
            d.label,
            d.completed ? 'Completed' : 'Pending',
          ])
        : [['To be confirmed', 'To be confirmed', 'Pending']],
    dodRows:
      draft.definitionOfDone && draft.definitionOfDone.length > 0
        ? draft.definitionOfDone.map((d) => [
            d.requirementTitle,
            d.criterion,
            d.approvalStatus,
            d.status === 'completed' ? 'Completed' : 'Pending',
          ])
        : [
            [
              'General',
              'No Definition of Done criteria generated or added yet.',
              'SUGGESTED',
              'Pending',
            ],
          ],
    assumptions:
      draft.assumptions && draft.assumptions.length > 0
        ? draft.assumptions
        : [
            'Client will provide required brand assets, copy, and third-party credentials before implementation.',
            'Unresolved items marked "To be confirmed" are excluded until agreed upon.',
          ],
    exclusions:
      draft.exclusions && draft.exclusions.length > 0
        ? draft.exclusions
        : [
            'Rejected requirements and unapproved AI suggestions.',
            'Ongoing post-launch maintenance unless separately agreed.',
          ],
    dependencies: [
      'Client answers to open clarification questions.',
      'Access to required third-party services (hosting, domain, payment gateway) where applicable.',
    ],
    unresolvedRows: [
      ...unresolved.map((u) => [
        u.title,
        `UNCLEAR: ${u.ambiguityReason ?? u.interpretation}`,
      ]),
      ...missing.map((m) => [m.title, `MISSING: ${m.whyItMatters}`]),
    ],
    openQuestionRows:
      draft.questions.length > 0
        ? draft.questions.map((q, i) => [
            `Q${i + 1}`,
            q.priority,
            q.question,
            q.whyItMatters,
          ])
        : [['—', '—', 'No open clarification questions.', '—']],
    timelineText,
    changeHistoryRows:
      draft.changeHistory && draft.changeHistory.length > 0
        ? draft.changeHistory.map((c) => [
            new Date(c.changedAt).toLocaleString(),
            c.requirementTitle,
            `${c.impacts.length} impact(s) flagged`,
          ])
        : [],
    clientApprovalStatus,
    approvalMeta,
    disclaimer:
      'Disclaimer: This Project Scope & Approval Document is an alignment and planning record generated with ScopeX. It is not a legally binding contract or a substitute for a lawyer-reviewed agreement.',
  };
}

export function exportProfessionalScopePDF(draft: ScopeDraft): void {
  const data = buildScopePdfData(draft);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 42;
  let y = 50;

  const ensureSpace = (needed: number) => {
    const pageHeight = doc.internal.pageSize.getHeight();
    if (y + needed > pageHeight - 55) {
      doc.addPage();
      y = 50;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(36);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(30, 27, 75);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addParagraph = (text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(text, pageWidth - margin * 2);
    ensureSpace(lines.length * 13 + 8);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 8;
  };

  // Title & Branding Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(49, 46, 129);
  doc.text('ScopeX', margin, y);
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(data.documentTitle, margin + 72, y);
  y += 18;

  // Metadata Box
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 5 },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42] },
    body: [
      ['Project Name', data.projectName, 'Version', data.version],
      ['Project Type', data.projectTypeLabel, 'Created Date', data.createdDate],
      ['Client', data.clientDetails, 'Developer', data.developerDetails],
      ['Client Approval', data.clientApprovalStatus, 'Approval Info', data.approvalMeta],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 18;

  // Overview & Objectives
  addSectionTitle('1. Project Overview & Objectives');
  addParagraph(data.overview);
  for (const obj of data.objectives) {
    addParagraph(`• ${obj}`);
  }

  // Confirmed Scope & Approved Requirements
  addSectionTitle('2. Confirmed Scope & Human-Approved Requirements');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Requirement', 'Interpretation', 'Verified Evidence', 'Human Approval']],
    body: data.confirmedScopeRows,
    styles: { fontSize: 8, cellPadding: 5, overflow: 'linebreak' },
    headStyles: { fillColor: [49, 46, 129], textColor: [255, 255, 255] },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 16;

  // Deliverables
  addSectionTitle('3. Deliverables Checklist');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Deliverable', 'Support Label', 'Progress']],
    body: data.deliverableRows,
    styles: { fontSize: 8, cellPadding: 5, overflow: 'linebreak' },
    headStyles: { fillColor: [49, 46, 129], textColor: [255, 255, 255] },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 16;

  // Definition of Done
  addSectionTitle('4. Definition of Done (Completion Criteria)');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Requirement', 'Criterion', 'Approval State', 'Status']],
    body: data.dodRows,
    styles: { fontSize: 8, cellPadding: 5, overflow: 'linebreak' },
    headStyles: { fillColor: [49, 46, 129], textColor: [255, 255, 255] },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 16;

  // Assumptions, Exclusions & Dependencies
  addSectionTitle('5. Assumptions, Exclusions & Dependencies');
  addParagraph(`Assumptions:\n${data.assumptions.map((a) => `• ${a}`).join('\n')}`);
  addParagraph(`Exclusions:\n${data.exclusions.map((e) => `• ${e}`).join('\n')}`);
  addParagraph(`Dependencies:\n${data.dependencies.map((d) => `• ${d}`).join('\n')}`);

  // Unresolved Decisions & Open Questions
  addSectionTitle('6. Open Questions & Unresolved Decisions (Not Confirmed)');
  if (data.unresolvedRows.length > 0) {
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [['Unresolved Item', 'Reason / Missing Decision']],
      body: data.unresolvedRows,
      styles: { fontSize: 8, cellPadding: 5, overflow: 'linebreak' },
      headStyles: { fillColor: [180, 83, 9], textColor: [255, 255, 255] },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
  }
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['#', 'Priority', 'Client Question', 'Why It Matters']],
    body: data.openQuestionRows,
    styles: { fontSize: 8, cellPadding: 5, overflow: 'linebreak' },
    headStyles: { fillColor: [71, 85, 105], textColor: [255, 255, 255] },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 16;

  // Timeline
  addSectionTitle('7. Timeline & Milestones');
  addParagraph(data.timelineText);

  // Change History
  if (data.changeHistoryRows.length > 0) {
    addSectionTitle('8. Approved-Requirement Change History');
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [['Timestamp', 'Edited Requirement', 'Impact Summary']],
      body: data.changeHistoryRows,
      styles: { fontSize: 8, cellPadding: 5 },
      headStyles: { fillColor: [71, 85, 105], textColor: [255, 255, 255] },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 16;
  }

  // Acknowledgement & Disclaimer
  addSectionTitle('9. Acknowledgement & Scope Notice');
  addParagraph(
    `Client Approval Status: ${data.clientApprovalStatus} (${data.approvalMeta})`
  );
  addParagraph(data.disclaimer);

  // Add consistent header/footer with page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `ScopeX — ${data.projectName} (${data.version})`,
      margin,
      pageHeight - 24
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 52, pageHeight - 24);
  }

  doc.save(`ScopeX-Scope-${data.version}-${draft.id}.pdf`);
}
