import type { EvidenceVerification } from '../types/scope.js';

export interface QuoteVerificationResult {
  exactQuote: string;
  evidence: EvidenceVerification;
}

function buildNormalizedIndexMap(input: string): {
  normalized: string;
  indexMap: number[];
} {
  let normalized = '';
  const indexMap: number[] = [];
  let lastWasSpace = false;

  for (let i = 0; i < input.length; i++) {
    let ch = input[i];

    if (ch === '\u2018' || ch === '\u2019') ch = "'";
    else if (ch === '\u201C' || ch === '\u201D') ch = '"';
    else if (ch === '\u2013' || ch === '\u2014') ch = '-';

    if (/\s/.test(ch)) {
      if (!lastWasSpace && normalized.length > 0) {
        normalized += ' ';
        indexMap.push(i);
      }
      lastWasSpace = true;
    } else {
      normalized += ch.toLowerCase();
      indexMap.push(i);
      lastWasSpace = false;
    }
  }

  if (normalized.endsWith(' ')) {
    normalized = normalized.slice(0, -1);
    indexMap.pop();
  }

  return { normalized, indexMap };
}

function normalizeQuery(query: string): string {
  return query
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Verifies that a candidate quotation actually appears in the original client message.
 * Preserves the exact original wording and records character offsets for traceability.
 */
export function verifyQuote(
  originalRequest: string,
  candidateQuote: string
): QuoteVerificationResult {
  const trimmedCandidate = candidateQuote.trim();

  if (!trimmedCandidate || trimmedCandidate.length < 2) {
    return {
      exactQuote: '',
      evidence: {
        verified: false,
        matchType: 'none',
        reason: 'No direct evidence — inferred or identified as missing.',
      },
    };
  }

  // 1. Exact substring match
  const exactIndex = originalRequest.indexOf(trimmedCandidate);
  if (exactIndex !== -1) {
    return {
      exactQuote: trimmedCandidate,
      evidence: {
        verified: true,
        matchType: 'exact',
        startIndex: exactIndex,
        endIndex: exactIndex + trimmedCandidate.length,
      },
    };
  }

  // 2. Whitespace/case-normalized match, recovering exact original slice & offsets
  const { normalized, indexMap } = buildNormalizedIndexMap(originalRequest);
  const normQuery = normalizeQuery(trimmedCandidate);

  if (normQuery.length >= 2) {
    const matchIndex = normalized.indexOf(normQuery);
    if (matchIndex !== -1) {
      const origStart = indexMap[matchIndex];
      const origEnd = indexMap[matchIndex + normQuery.length - 1] + 1;
      const recoveredSlice = originalRequest.slice(origStart, origEnd);
      const leadingTrim = recoveredSlice.length - recoveredSlice.trimStart().length;
      const trailingTrim = recoveredSlice.length - recoveredSlice.trimEnd().length;
      const finalStart = origStart + leadingTrim;
      const finalEnd = origEnd - trailingTrim;
      const trimmedSlice = recoveredSlice.trim();

      if (trimmedSlice.length >= 2) {
        return {
          exactQuote: trimmedSlice,
          evidence: {
            verified: true,
            matchType: 'normalized',
            startIndex: finalStart,
            endIndex: finalEnd,
          },
        };
      }
    }
  }

  // 3. Verification failed — never invent a quote
  return {
    exactQuote: '',
    evidence: {
      verified: false,
      matchType: 'none',
      reason:
        'Quoted text could not be matched in the original client message. Downgraded until human review.',
    },
  };
}
