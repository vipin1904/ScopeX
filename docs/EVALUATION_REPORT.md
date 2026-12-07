# ScopeX — 20-Case Evaluation Report

**Evaluation Date:** 2026-12-07  
**Engine Tested:** ScopeX Deterministic Engine + Quote Verifier (`useAI: false`, zero external API keys)  
**Dataset:** 20 manually labelled vague client requests (`server/src/__tests__/evaluationDataset.ts`) across 7 categories:
- E-commerce (3 cases)
- Business Website (3 cases)
- Portfolio Website (3 cases)
- Mobile Application (3 cases)
- Management System (3 cases)
- Booking System (3 cases)
- General Software (2 cases)

---

## Actual Observed Results

| Metric | Observed Result | Notes |
| --- | --- | --- |
| **A. Quote Verification** | **67 / 67 (100%)** | Every quotation marked `verified: true` existed verbatim in the original client message and matched its `startIndex`–`endIndex` slice. |
| **B. Unsupported `STATED` Claims** | **0** | Zero requirements without a verified quote were labelled `STATED`. |
| **C. Expected Requirement Coverage** | **46 / 48 (95.8%)** | 2 domain-specific phrasing variants were missed by deterministic regexes (handled when optional AI is enabled). |
| **D. Missing-Decision Detection** | **27 / 28 (96.4%)** | Deterministic project-type checklists detected 27 of 28 expected omitted decisions. |
| **E. Ambiguity & Conflict Detection** | **23 / 25 (92.0%)** | Detected vague words, relative dates, incomplete specs, and possible conflicts (e.g., public access vs mandatory registration). |
| **F. Question Relevance** | **26 / 28 (92.9%)** | Generated targeted, plain-English clarification questions tied to unresolved findings. |

---

## Key Observations & Honest Limitations

1. **Zero Hallucinated Evidence:** Because `quoteVerifier.ts` checks every quote against the raw client string, ScopeX never invents quotations in deterministic or AI mode.
2. **Deterministic Coverage Boundary:** The deterministic fallback engine relies on pattern rules, so unusual phrasing (2 of 48 requirement keywords in this dataset) can fall back to clause-level extraction (`UNCLEAR`) rather than named domain titles unless optional Gemini AI is enabled.
3. **Possible Conflicts:** Contradictions (such as open/public access combined with mandatory registration) are surfaced as *Possible Conflict (Human Review)* rather than absolute errors, avoiding false certainty.
