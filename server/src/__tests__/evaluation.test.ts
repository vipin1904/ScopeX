import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import type { AnalysisResult } from '../types/scope.js';
import { EVALUATION_DATASET } from './evaluationDataset.js';

describe('ScopeX 20-Case Realistic Evaluation Suite', () => {
  const app = createApp({
    name: 'eval-deterministic',
    isConfigured: () => false,
    extractRequirements: async () => {
      throw new Error('Disabled for deterministic evaluation');
    },
  });

  it('evaluates all 20 cases with 100% verbatim quote verification and zero unsupported STATED claims', async () => {
    let totalVerifiedQuotes = 0;
    let validVerifiedQuotes = 0;
    let unsupportedStatedCount = 0;
    let reqKeywordHits = 0;
    let reqKeywordTotal = 0;
    let missingKeywordHits = 0;
    let missingKeywordTotal = 0;
    let ambiguityHits = 0;
    let ambiguityTotal = 0;

    for (const tc of EVALUATION_DATASET) {
      const res = await request(app).post('/api/analyze').send({
        clientRequest: tc.clientRequest,
        projectType: tc.projectType,
        consentGiven: false,
        useAI: false,
      });

      expect(res.status).toBe(200);
      const body = res.body as AnalysisResult;

      // A. Quote Verification & Traceability
      for (const reqItem of body.requirements) {
        if (reqItem.evidence.verified) {
          totalVerifiedQuotes++;
          const existsInOriginal = tc.clientRequest.includes(reqItem.exactQuote);
          const sliceMatches =
            typeof reqItem.evidence.startIndex === 'number' &&
            typeof reqItem.evidence.endIndex === 'number' &&
            tc.clientRequest.slice(
              reqItem.evidence.startIndex,
              reqItem.evidence.endIndex
            ) === reqItem.exactQuote;

          if (existsInOriginal && sliceMatches) {
            validVerifiedQuotes++;
          }
        } else if (reqItem.status === 'STATED') {
          // B. Unsupported claims must never be labelled STATED
          unsupportedStatedCount++;
        }
      }

      // C. Expected Requirement Coverage
      const reqTitles = body.requirements.map((r) => r.title.toLowerCase()).join(' | ');
      for (const kw of tc.expectedRequirementKeywords) {
        reqKeywordTotal++;
        if (reqTitles.includes(kw.toLowerCase())) reqKeywordHits++;
      }

      // D. Missing Decision Coverage
      const missTitles = body.missingDecisions.map((m) => m.title.toLowerCase()).join(' | ');
      for (const kw of tc.expectedMissingKeywords) {
        missingKeywordTotal++;
        if (missTitles.includes(kw.toLowerCase())) missingKeywordHits++;
      }

      // E. Ambiguity & Conflict Detection Coverage
      const ambPhrases = body.ambiguityFindings.map((a) => a.phrase.toLowerCase()).join(' | ');
      for (const kw of tc.expectedAmbiguityPhrases) {
        ambiguityTotal++;
        if (ambPhrases.includes(kw.toLowerCase())) ambiguityHits++;
      }
    }

    expect(validVerifiedQuotes).toBe(totalVerifiedQuotes);
    expect(unsupportedStatedCount).toBe(0);
    expect(reqKeywordHits / reqKeywordTotal).toBeGreaterThanOrEqual(0.85);
    expect(missingKeywordHits / missingKeywordTotal).toBeGreaterThanOrEqual(0.85);
    expect(ambiguityHits / ambiguityTotal).toBeGreaterThanOrEqual(0.85);
  });
});
