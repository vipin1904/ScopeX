# ScopeX Architecture Documentation (Round 3)

## Overview

ScopeX is a two-tier TypeScript application designed to separate **client evidence**, **AI/rule-based interpretation**, and **human approval**:

- **Frontend (`src/`):** React 19 + Vite + TypeScript + Tailwind CSS SPA. Handles the interactive Scope Ledger, Change-Impact review, Definition of Done editor, Client Approval Portal (`/approve/:token`), `jsPDF` document generation, and `localStorage` draft persistence (`scopex_drafts_v1`).
- **Backend (`server/`):** Node.js + Express.js + TypeScript REST API. Handles Zod request/schema validation, optional Gemini AI extraction (`gemini-3.5-flash-lite`), deterministic fallback extraction, verbatim quote verification, ambiguity/conflict detection, rule-based change-impact analysis, Definition of Done generation, and secure server-side client approval persistence.

## Backend API Endpoints

- `GET /api/health` — Returns service health and whether `GEMINI_API_KEY` is configured.
- `POST /api/analyze` — Extracts requirements (AI or deterministic fallback), verifies quotes verbatim with character offsets (`startIndex`–`endIndex`), detects ambiguities/possible conflicts, identifies missing decisions, generates client questions, and builds deliverables.
- `POST /api/impact-analysis` — Compares an edited approved requirement against its previous version and identifies direct/possible impacts across requirements, deliverables, integrations, missing decisions, and Definition of Done criteria.
- `POST /api/dod/generate` — Generates `SUGGESTED` Definition of Done criteria for human-approved requirements.
- `POST /api/approvals` — Creates a cryptographically random 32-byte client token, stores its SHA-256 hash (`tokenHash`) and `ownerSecretHash` in `ApprovalStore`, and returns the token once to the developer.
- `GET /api/approvals/view/:token` — Returns the public scope snapshot and current state (`PENDING`, `APPROVED`, `CHANGES_REQUESTED`, `revoked`, `expired`, `outdated`).
- `POST /api/approvals/view/:token/respond` — Records client decision and timestamp; blocks duplicate submissions (`409`), revoked/expired links (`410`), and invalid tokens (`404`).
- `GET /api/approvals/:shareId/status`, `POST /api/approvals/:shareId/revoke`, `POST /api/approvals/:shareId/outdate` — Developer status refresh, revocation (verified via `x-owner-secret`), and outdated-version marking.

## Persistence Architecture & Free-Tier Trade-offs

- **Drafts (`localStorage`):** Developer workspaces are saved in browser `localStorage` so no mandatory login or paid database is required.
- **Client Approval Portal (`ApprovalStore`):** Uses a file-backed JSON store (`server/data/approvals.json`, configurable via `APPROVAL_STORE_PATH`) with atomic temp-file writes and `crypto.timingSafeEqual` hash comparison.
  - *Honest Free-Tier Limitation:* On Render's free Web Service plan, local disk is ephemeral and resets when the instance redeploys or spins down after inactivity. Attaching a free external database (e.g., PostgreSQL or Turso) is the next step for permanent multi-month approval retention.

## Security Controls

1. **Hashed Approval Tokens:** Raw tokens are never stored in `approvals.json` and never logged.
2. **Untrusted Input Isolation:** Client requests are delimited with `<UNTRUSTED_CLIENT_MESSAGE>` in AI prompts, and prompt-injection patterns are flagged.
3. **Server-Only Secrets:** `GEMINI_API_KEY` stays strictly on the backend.
4. **Rate Limiting & Validation:** Express Rate Limit (`30/min` on `/api/analyze`, `60/min` on Round 3 routes), Helmet headers, CORS origin allowlist, and Zod schemas on all inputs and AI outputs.
