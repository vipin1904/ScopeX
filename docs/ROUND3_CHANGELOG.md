# ScopeX Round 3 Changelog

## Added in Round 3

1. **Change-Impact Analysis (`server/src/services/impactAnalyzer.ts`, `src/features/impact/ChangeImpactPanel.tsx`):**
   - Automatically triggers when an `APPROVED` requirement is edited in the Scope Ledger.
   - Compares previous vs. updated versions and identifies impacts across functional requirements, technical requirements, integrations, deliverables, client decisions, and Definition of Done criteria.
   - Classifies each item as `Direct impact`, `Possible impact — review required`, or `No identified impact` with plain-English reasons and `Accept` / `Investigate` / `Dismiss` actions.
   - Records timestamped change history without silently modifying other approved requirements.

2. **Client Approval Portal (`server/src/services/approvalStore.ts`, `src/features/approval/ClientApprovalSharePanel.tsx`, `src/pages/ClientPortalPage.tsx`):**
   - Generates cryptographically random, expiring `/approve/:token` links; stores only SHA-256 token hashes on the server.
   - Clients review confirmed scope, unresolved items, deliverables, assumptions, exclusions, Definition of Done, and open questions without creating an account.
   - Supports `APPROVED` and `CHANGES_REQUESTED` with comments, duplicate-submission prevention (`409`), link revocation (`410`), expiry (`410`), and automatic outdated-approval detection when scope version increases.

3. **Definition of Done + Professional PDF (`server/src/services/dodGenerator.ts`, `src/features/dod/DefinitionOfDonePanel.tsx`, `src/utils/pdfExporter.ts`):**
   - Generates measurable completion criteria from approved requirements (labeled `SUGGESTED` until approved by a human, editable, add/delete, pending/completed).
   - Generates a downloadable multi-page `Project Scope & Approval Document` PDF using `jspdf` and `jspdf-autotable` with page numbers, tables, approval metadata, unresolved-items separation, and non-contract disclaimer.
