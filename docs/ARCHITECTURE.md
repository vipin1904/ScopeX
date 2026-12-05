# ScopeX Architecture Documentation

## Overview

ScopeX uses a clean, two-tier TypeScript architecture:
- **React + Vite SPA** (`src/`) handling the interactive Scope Ledger, checklists, brief editor, and `localStorage` draft persistence.
- **Express.js REST API** (`server/`) handling request validation, optional external AI extraction, mandatory backend quote verification, deterministic gap analysis, and security controls.

## End-to-End Data Flow

```text
Client Request + Project Type
        │
        ▼
[POST /api/analyze] (Rate limited, 100kb limit, Zod validated)
        │
        ├──► (If useAI && consentGiven && GEMINI_API_KEY)
        │       └─► GeminiAIProvider (12s timeout, <UNTRUSTED_CLIENT_MESSAGE> isolation, 1 retry)
        │              │ (on error/invalid JSON)
        │              ▼
        └──► Deterministic Extractor (TypeScript pattern & clause engine)
                │
                ▼
        [quoteVerifier.ts] ──► Checks every quote verbatim against originalRequest
                │              (Unverified quotes cleared & downgraded to UNCLEAR/SUGGESTED)
                ▼
        [requirementClassifier.ts] ──► Enforces status & PENDING approval invariants
                │
                ▼
        [gapAnalyzer.ts] ──► Project-type Missing-Decision Checklist
                │
                ▼
        [questionGenerator.ts] & [deliverablesBuilder.ts]
                │
                ▼
        JSON Response ──► Frontend Workspace & localStorage Draft
```

## Security & Privacy Controls

1. **Untrusted Input Isolation:** Client messages are wrapped in `<UNTRUSTED_CLIENT_MESSAGE>` delimiters in AI prompts, and known prompt-injection patterns are detected and flagged.
2. **Server-Only Secrets:** `GEMINI_API_KEY` is read exclusively on the backend (`server/src/services/aiProvider.ts`) and never exposed to the browser.
3. **No Sensitive Logging:** Raw client request text is never logged by Express middleware or error handlers.
4. **Rate Limiting & Payload Caps:** `/api/analyze` is limited to 30 requests/minute per IP with a `100kb` JSON body cap and 5,000-character input limit.
