# ScopeX — Evidence-Backed Project Scope & Brief Builder

**Tagline:** Make project requirements clear before development begins.  
**Event:** CodeAstra India 2026 — Round 2  
**Team ID:** `vp755523900`  
**Developer:** Vipin Singh Panwar  

---

## Problem Statement

Clients frequently send vague project requests (e.g., *"I need an e-commerce website with a modern design, online payment and admin panel. Please complete it next week."*). Developers make assumptions, miss critical decisions, and face costly rework.

**ScopeX** converts vague client messages into an **evidence-backed project scope**. It separates what the client actually wrote from what remains unclear, missing, or suggested.

> **Core Principle:** AI MAY SUGGEST. EVIDENCE MUST SUPPORT. HUMANS MUST APPROVE.

---

## Implemented Features (Round 2 MVP)

1. **Request Input & 3 Demo Scenarios (`/`):**
   - Paste any client message, choose a project type (`Website`, `E-commerce website`, `Mobile application`, `General software project`, `Other`), and opt in/out of external AI processing.
   - Includes **3 ready-to-use demo scenarios** (E-commerce Website, Mobile Application, Business Website) that run through the live backend analysis engine without an API key, plus a **"Why ScopeX?"** comparison.
2. **Advanced Ambiguity & Possible-Conflict Detection (`server/src/services/ambiguityAnalyzer.ts`):**
   - Detects vague words (`modern`, `professional`, `premium`, `fast`, `simple`, `scalable`, etc.), relative dates (`next week`, `within two weeks`, `ASAP`), incomplete technical specs, and possible conflicts (e.g., public access vs mandatory registration), each with exact phrase, position, explanation, and suggested question.
3. **Backend Quote Verification & Evidence Traceability (`server/src/services/quoteVerifier.ts`):**
   - Every extracted requirement's quotation is checked verbatim against the original client message with exact character positions (`startIndex`–`endIndex`), and highlighted directly in the Original Client Request panel when selected.
   - Clearly separates **Verified Quote**, **Interpretation**, and **Human Approval**. Unverified quotations are marked **Unsupported** and downgraded to `UNCLEAR` or `SUGGESTED`.
3. **Requirement Classification & Scope Ledger:**
   - Statuses: `STATED`, `UNCLEAR`, `MISSING`, `SUGGESTED`.
   - Separate human `Approval` state (`Pending Approval`, `APPROVED`, `REJECTED`).
   - Inline editing, manual requirement addition, deletion, and human-edit tracking.
4. **Deterministic Missing-Decision Checklists:**
   - Project-type-specific checklists for Website, E-commerce, Mobile App, General Software, and Other.
   - Explains why each unmentioned decision matters without inventing client quotes.
5. **Prioritized Client Questions:**
   - Generates plain-English questions (`High`, `Medium`, `Low` priority) with Copy One, Copy All, Edit, and Remove actions.
6. **Deliverables Checklist:**
   - Labels each deliverable as `Supported by client request`, `To be confirmed`, or `Suggested`.
7. **Editable 13-Section Project Brief & Exports:**
   - Excludes rejected items and unapproved suggestions from confirmed requirements.
   - Marks unresolved details as `To be confirmed`.
   - Supports Copy Full Brief, Copy Questions, Copy Deliverables, `.md` download, `.txt` download, and Print / Save as PDF.
8. **Explainable Open-Decision Summary & Local Draft Persistence:**
   - Live counts derived directly from application state (`Total`, `Stated`, `Unclear`, `Missing`, `Approved`, `Pending`).
   - Auto-saves drafts to `localStorage` (`/drafts`) with no login required.
9. **Deterministic Fallback Engine:**
   - Works out-of-the-box without any API key, and automatically falls back if an external AI provider fails, times out, or returns invalid JSON.

---

## Technology Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, React Router, Lucide Icons
- **Backend:** Node.js, Express.js, TypeScript, Helmet, CORS, Express Rate Limit
- **Validation:** Zod (request payloads & strict AI JSON schema)
- **AI Provider (Optional):** Google Gemini REST API (`GEMINI_API_KEY`, free tier) behind a replaceable `AIProvider` interface, with a full deterministic TypeScript fallback engine
- **Storage:** Browser `localStorage` (`scopex_drafts_v1`)
- **Testing:** Vitest, Supertest, React Testing Library

---

## Project Structure

```text
├── src/
│   ├── components/         # Navbar, StatusBadge, OriginalRequestPanel, OpenDecisionsSummary
│   ├── features/
│   │   ├── analysis/       # RequestInputForm
│   │   ├── ledger/         # ScopeLedger, MissingDecisionsList
│   │   ├── questions/      # ClientQuestionsList
│   │   ├── deliverables/   # DeliverablesChecklist
│   │   └── brief/          # ProjectBriefEditor
│   ├── pages/              # HomePage, WorkspacePage, DraftsPage, HowItWorksPage
│   ├── services/           # api.ts, draftStorage.ts
│   ├── types/              # scope.ts
│   └── utils/              # briefGenerator.ts, clipboard.ts
├── server/
│   └── src/
│       ├── controllers/    # analysisController.ts
│       ├── middleware/     # errorHandler.ts
│       ├── routes/         # analysisRoutes.ts
│       ├── schemas/        # analysisSchema.ts (Zod)
│       ├── services/       # aiProvider.ts, quoteVerifier.ts, requirementExtractor.ts,
│       │                   # requirementClassifier.ts, gapAnalyzer.ts,
│       │                   # questionGenerator.ts, deliverablesBuilder.ts, briefBuilder.ts
│       └── types/          # scope.ts
├── docs/                   # Architecture & Round 2 submission documentation
├── vercel.json             # Frontend SPA routing config
└── render.yaml             # Free-tier backend Render blueprint
```

---

## Local Development

### 1. Install Dependencies
```bash
npm install
npm --prefix server install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` (optional for local dev) and `server/.env.example` to `server/.env`:
```bash
# server/.env
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
# Optional: leave blank to use the built-in deterministic engine
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
```

### 3. Run Frontend & Backend Together
```bash
npm run dev:all
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001/api/health`

---

## Testing

Run all automated frontend and backend tests:
```bash
npm run test:all
```
Tests cover:
- Quote verification (exact, whitespace-normalized, and unverified/fabricated rejection)
- All 10 evaluation scenarios (vague e-commerce, clear website, short request, ambiguous deadline, contradictions, missing payment info, prompt injection defense, AI unavailable fallback, invalid AI JSON fallback, unverified quote downgrade)
- Frontend form validation, Scope Ledger approval workflow, Brief exclusion rules, and `localStorage` persistence

---

## Deployment (Free Tier — Step-by-Step)

You can deploy ScopeX publicly for **$0 (no credit card required)** using **Render** (backend) and **Vercel** (frontend).

### Step 1: Deploy Backend on Render (Free Web Service)
1. Go to **[dashboard.render.com](https://dashboard.render.com/)** and sign in with **GitHub**.
2. Click **New +** → **Web Service** → select **`vipin1904/ScopeX`**.
3. Set these exact fields:
   - **Name:** `scopex-api`
   - **Branch:** `main`
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** **Free**
4. Under **Environment Variables**, add:
   - `NODE_ENV` = `production`
   - `GEMINI_API_KEY` = *(optional — paste your free Google AI Studio key, or leave blank to use the deterministic engine)*
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `CORS_ORIGIN` = `http://localhost:5173` *(you will update this in Step 3)*
5. Click **Create Web Service** and wait until status is **Live**.
6. Copy your backend URL (example: `https://scopex-api.onrender.com`) and test `https://scopex-api.onrender.com/api/health` in your browser.

### Step 2: Deploy Frontend on Vercel (Free Hobby Plan)
1. Go to **[vercel.com](https://vercel.com/)** and sign in with **GitHub**.
2. Click **Add New...** → **Project** → import **`vipin1904/ScopeX`**.
3. Keep these settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `.` (default)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Open **Environment Variables** and add:
   - **Name:** `VITE_API_URL`
   - **Value:** `https://scopex-api.onrender.com` *(your exact Render URL from Step 1)*
5. Click **Deploy** and copy your live frontend URL (example: `https://scope-x.vercel.app`).

### Step 3: Connect CORS on Render
1. Go back to **Render Dashboard** → **`scopex-api`** → **Environment**.
2. Update `CORS_ORIGIN` to your exact Vercel URL (example: `https://scope-x.vercel.app`).
3. Save changes (Render redeploys automatically in ~1 minute).

### Step 4: Verify in an Incognito Browser
1. Open your Vercel URL in an **Incognito / Private** window.
2. Click **Sample 1: E-commerce Website** → **Analyze Request** (first request on Render Free may take ~30–50s to wake up).
3. Test editing/approving a requirement and clicking **Copy Full Brief**.

---

## Known Limitations

- Drafts are stored in browser `localStorage`; clearing browser data removes saved drafts.
- External AI extraction requires a free-tier `GEMINI_API_KEY` on the server; without it, ScopeX runs exclusively on its deterministic TypeScript pattern engine.
- Free-tier Render instances may spin down after 15 minutes of inactivity, causing a ~30s cold start on the first request.

---

## Planned Round 3 Improvements

- **Change Impact Analysis:** Rule-based dependency tracking when an approved requirement changes.
- **Client Approval Portal:** Secure, expiring share links for clients to answer questions and approve scope without an account.
- **Definition of Done & Styled PDF Export:** Measurable acceptance criteria generated per approved requirement.
