# ScopeX Testing Report (Round 3)

**Test Date:** 2026-12-12  
**Test Environment:** Local (`http://localhost:5173` + `http://localhost:3001`) and Automated Vitest/Supertest Suites

---

## 1. Automated Unit, Integration & API Tests (`npm run test:all`)

| Suite | Test File | Tests Executed | Passed | Failed |
| --- | --- | --- | --- | --- |
| Frontend Workflow & Components | `src/__tests__/workflow.test.tsx` | 4 | 4 | 0 |
| Frontend Round 3 (Impact, DoD, PDF Data) | `src/__tests__/round3.test.tsx` | 3 | 3 | 0 |
| Backend Core & 10 Scenarios | `server/src/__tests__/analysis.test.ts` | 13 | 13 | 0 |
| Backend 20-Case Evaluation Suite | `server/src/__tests__/evaluation.test.ts` | 1 | 1 | 0 |
| Backend Round 3 (Impact, DoD, Approval Portal API) | `server/src/__tests__/round3.test.ts` | 4 | 4 | 0 |
| **Total** | **5 Test Files** | **25** | **25** | **0** |

---

## 2. Production Build Checks

| Build Command | Result | Notes |
| --- | --- | --- |
| `npm run build` (`tsc -b && vite build`) | **PASS** | Compiled cleanly with `jspdf` + `jspdf-autotable` |
| `npm --prefix server run build` (`tsc`) | **PASS** | Compiled cleanly excluding `__tests__` |

---

## 3. End-to-End Browser Journeys (Local `http://localhost:5173`)

| Journey | Expected Result | Actual Result | Status |
| --- | --- | --- | --- |
| **J1: Sample 1 → Analyze → Ledger** | Extract requirements with verified quotes & Version `v1` | Extracted 7 requirements (`Engine: External AI + Quote Verifier`) | **PASS** |
| **J2: Approve & Edit Approved Req → Change Impact** | Detect impacts when adding refunds & subscriptions; increment version | Version bumped to `v2`; 6 impacts identified; accepted `Refund & cancellation handling` | **PASS** |
| **J3: Definition of Done → Approve → Download PDF** | Generate `SUGGESTED` criteria, allow approval, download multi-page PDF | Generated 10 criteria; approved 1; downloaded `ScopeX-Scope-v2-scope_54e5a2b8-f.pdf` (61,076 bytes) | **PASS** |
| **J4: Client Approval Link → Incognito/Client Submit** | Open `/approve/:token`, submit `APPROVED` as `Priya Sharma` without login | Recorded `APPROVED` with timestamp; developer status updated | **PASS** |
| **J5: Duplicate / Revoked / Expired / Outdated** | Block duplicate (`409`), revoked/expired (`410`), mark outdated on version bump | Verified via automated API tests in `server/src/__tests__/round3.test.ts` | **PASS** |
| **J6: Console & Error Handling** | Zero uncaught console errors during workflow | 0 console errors observed across all E2E browser steps | **PASS** |

---

## 4. Known Limitations Observed During Testing

- On Render's free tier, the file-backed JSON approval store (`server/data/approvals.json`) resets if the server restarts or redeploys, and cold starts take ~30–50 seconds after 15 minutes of inactivity.
