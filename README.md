# ScopeX — Evidence-Backed Project Scope & Brief Builder

**Tagline:** Make project requirements clear before development begins.  
**Developer:** Vipin Singh Panwar  

---

## 1. Project Overview & Problem Statement

Clients frequently send vague project messages (for example: *"I want an online clothing store with a modern design. Customers should be able to browse products, purchase online and track their orders. I also need an admin panel. Please finish it within two weeks."*). Developers make assumptions, miss critical decisions, and face unnecessary rework.

**ScopeX** converts vague client requests into an **evidence-backed, human-approved project scope** by maintaining three separate layers:
1. **Evidence:** The client's exact original words (`startIndex`–`endIndex` verified in code).
2. **Interpretation:** What ScopeX thinks those words mean.
3. **Human Decision:** Whether a human approved, rejected, or left an item pending.

> **Core Principle:** AI MAY SUGGEST. EVIDENCE MUST SUPPORT. HUMANS MUST APPROVE.

---

## 2. Features

### Evidence-Backed Scope Workflow
- **Request Input & 3 Demo Scenarios (`/`):** Paste any client request, pick a project type, opt in/out of external AI, or load one of 3 sample requests.
- **Verbatim Quote Verification:** Checks every extracted quote against the raw client text and downgrades unverified claims.
- **Ambiguity & Possible-Conflict Detection:** Flags vague words (`modern`, `professional`, `fast`, `simple`), relative dates (`within two weeks`, `ASAP`), incomplete specs (`online payment`, `admin panel`), and possible conflicts.
- **Interactive Scope Ledger:** Edit, approve, reject, add, or delete requirements; click any row to highlight its source quote in the original message.
- **Missing-Decision Checklists, Client Questions & Deliverables:** Project-type checklists, prioritized plain-English questions, and labeled deliverables.
- **Editable 13-Section Project Brief & Local Drafts:** Copy, `.md`/`.txt` export, and automatic `localStorage` persistence.

### Round 3 Capabilities
- **Change-Impact Analysis:** Automatically detects edits to approved requirements, compares previous vs. updated versions, identifies direct/possible impacts across requirements, deliverables, integrations, client decisions, and Definition of Done criteria, and records timestamped change history.
- **Client Approval Portal (`/approve/:token`):** Generates cryptographically random, expiring share links (only SHA-256 hashes stored on the server). Clients review scope without logging in and submit `APPROVED` or `CHANGES_REQUESTED` with comments. Supports revocation, duplicate-submission prevention, and outdated-approval detection when scope changes.
- **Definition of Done + Professional PDF Export:** Generates `SUGGESTED` completion criteria from approved requirements (editable and developer-approvable) and exports a multi-page **Project Scope & Approval Document** PDF via `jspdf` and `jspdf-autotable`.

---

## 3. Screenshots

- [Home Input Screen](docs/screenshots/01-home-input.png)
- [Scope Ledger & Evidence Traceability](docs/screenshots/02-workspace-ledger.png)
- [Change-Impact Analysis](docs/screenshots/05-change-impact.png)
- [Definition of Done](docs/screenshots/06-definition-of-done.png)
- [Client Approval Portal](docs/screenshots/07-client-approval-portal.png)
- [Project Brief & PDF Export](docs/screenshots/08-pdf-export.png)
- [Mobile Responsive View](docs/screenshots/04-mobile-responsive.png)

---

## 4. Technology Stack & Architecture

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, React Router, Lucide Icons, `jspdf`, `jspdf-autotable`
- **Backend:** Node.js, Express.js, TypeScript, Zod, Helmet, CORS, Express Rate Limit
- **AI & Fallback:** Optional Google Gemini REST API (`gemini-3.5-flash-lite`) behind a replaceable `AIProvider` interface + deterministic TypeScript fallback engine
- **Persistence:** Browser `localStorage` for developer drafts (`scopex_drafts_v1`); file-backed JSON `ApprovalStore` (`server/data/approvals.json`) for server-side client approval links
- **Testing:** Vitest, Supertest, React Testing Library

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full API and architecture overview.

---

## 5. Folder Structure

```text
├── src/
│   ├── components/         # Navbar, StatusBadge, OriginalRequestPanel, OpenDecisionsSummary, WorkflowProgress
│   ├── features/
│   │   ├── analysis/       # RequestInputForm, AmbiguityFindingsPanel
│   │   ├── approval/       # ClientApprovalSharePanel
│   │   ├── brief/          # ProjectBriefEditor
│   │   ├── deliverables/   # DeliverablesChecklist
│   │   ├── dod/            # DefinitionOfDonePanel
│   │   ├── impact/         # ChangeImpactPanel
│   │   ├── ledger/         # ScopeLedger, MissingDecisionsList
│   │   └── questions/      # ClientQuestionsList
│   ├── pages/              # HomePage, WorkspacePage, ClientPortalPage, DraftsPage, HowItWorksPage
│   ├── services/           # api.ts, draftStorage.ts
│   ├── types/              # scope.ts
│   └── utils/              # briefGenerator.ts, clipboard.ts, pdfExporter.ts
├── server/
│   └── src/
│       ├── controllers/    # analysisController.ts, round3Controller.ts
│       ├── middleware/     # errorHandler.ts
│       ├── routes/         # analysisRoutes.ts, round3Routes.ts
│       ├── schemas/        # analysisSchema.ts, round3Schema.ts
│       ├── services/       # aiProvider.ts, ambiguityAnalyzer.ts, approvalStore.ts,
│       │                   # dodGenerator.ts, gapAnalyzer.ts, impactAnalyzer.ts,
│       │                   # questionGenerator.ts, quoteVerifier.ts, requirementExtractor.ts
│       └── types/          # scope.ts
└── docs/                   # Architecture, Testing Report, Evaluation Report, Changelog, Roadmap, PDFs
```

---

## 6. Prerequisites, Installation & Local Setup

- **Prerequisites:** Node.js `v20+` (verified on `v24.12.0`) and npm `v10+`.

```bash
# 1. Clone and install dependencies
git clone https://github.com/vipin1904/ScopeX.git
cd ScopeX
npm install
npm --prefix server install

# 2. Configure environment variables
# Frontend (.env, optional for local dev):
#   VITE_API_URL=   (leave empty in dev; Vite proxies /api to http://localhost:3001)
# Backend (server/.env):
cp server/.env.example server/.env
```

### Environment Variables (`server/.env`)
- `PORT=3001`
- `NODE_ENV=development`
- `CORS_ORIGIN=http://localhost:5173`
- `GEMINI_API_KEY=` *(optional; free Google AI Studio key — ScopeX runs on its deterministic fallback engine without it)*
- `GEMINI_MODEL=gemini-3.5-flash-lite`
- `APPROVAL_STORE_PATH=` *(optional custom path for `approvals.json`)*

### Local Commands

```bash
npm run dev:all       # Start frontend (5173) and backend (3001) together
npm run test:all      # Run all frontend, backend, and 20-case evaluation tests
npm run build         # Build frontend production bundle
npm --prefix server run build   # Build backend TypeScript
```

---

## 7. Security, Privacy & Current Limitations

- **Security:** Raw approval tokens are never stored on the server (only SHA-256 hashes); `GEMINI_API_KEY` is server-only; client messages are isolated with `<UNTRUSTED_CLIENT_MESSAGE>` tags; endpoints are rate-limited and Zod-validated.
- **Limitations:**
  - Developer drafts use browser `localStorage` (no cross-device sync).
  - On Render's free tier, `server/data/approvals.json` is stored on ephemeral disk and resets when the instance restarts/redeploys, and cold starts take ~30–50 seconds after inactivity.

---

## 8. Documentation & Reports

- [Testing Report](docs/TESTING_REPORT.md)
- [20-Case Evaluation Report](docs/EVALUATION_REPORT.md)
- [Round 3 Changelog](docs/ROUND3_CHANGELOG.md)
- [Product Roadmap](docs/PRODUCT_ROADMAP.md)
