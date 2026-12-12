# ScopeX Product Roadmap

## 1. Implemented Features (Round 2 & Round 3)
- Evidence-backed requirement extraction (optional Gemini AI + deterministic fallback)
- Verbatim backend quote verification with character-position highlighting
- Advanced ambiguity, relative-date, incomplete-spec, and possible-conflict detection
- Interactive Scope Ledger (`STATED`, `UNCLEAR`, `MISSING`, `SUGGESTED` + human `APPROVED` / `REJECTED` / `PENDING`)
- Deterministic Missing-Decision checklists, prioritized Client Questions, and labeled Deliverables
- Editable 13-section Project Brief + `.md`, `.txt`, clipboard, and Print exports
- Rule-based Change-Impact Analysis with change history and human review actions
- Secure Client Approval Portal (`/approve/:token`) with hashed tokens, expiry, revocation, and outdated-approval detection
- Definition of Done generator and multi-page `Project Scope & Approval Document` PDF export

## 2. Partially Implemented / Free-Tier Constrained
- **Server-Side Approval Persistence:** Currently backed by an atomic JSON file store (`ApprovalStore`) rather than an external managed database; resets on ephemeral free-tier Render restarts/redeploys.

## 3. Planned Future Improvements (Post-Round 3)
- **External Free-Tier Database Integration:** Connect `ApprovalStore` and workspace drafts to a persistent free-tier database (e.g., PostgreSQL / Turso) for cross-device sync and permanent audit retention.
- **Side-by-Side Scope Version Diff:** Visual diff comparing `v1` vs `v2` snapshots directly in the workspace.
- **Multilingual Client Request Support:** Extract and verify quotes across non-English client messages.
- **Project Management Exports:** Export approved scope and Definition of Done criteria to GitHub Issues, Linear, or Jira.
