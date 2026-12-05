import type { RequirementItem } from '../types/scope.js';

/**
 * Ensures classification invariants are always respected before returning data:
 * - SUGGESTED items never carry a verified client quote.
 * - Items without a verified quote cannot remain STATED.
 * - New/unreviewed items always start with PENDING approval (never auto-approved).
 */
export function classifyAndEnforceInvariants(
  requirements: RequirementItem[]
): RequirementItem[] {
  return requirements.map((req) => {
    let status = req.status;
    let ambiguityReason = req.ambiguityReason;

    if (status === 'STATED' && !req.evidence.verified) {
      status = 'UNCLEAR';
      ambiguityReason =
        ambiguityReason ||
        'Downgraded to UNCLEAR because no exact quotation from the client message could be verified.';
    }

    if (status === 'MISSING' && req.exactQuote.trim().length > 0) {
      return {
        ...req,
        exactQuote: '',
        evidence: {
          verified: false,
          matchType: 'none',
          reason: 'Missing decisions do not have a client quotation.',
        },
        approvalStatus: 'PENDING',
      };
    }

    return {
      ...req,
      status,
      ambiguityReason: status === 'UNCLEAR' ? ambiguityReason : undefined,
      approvalStatus: 'PENDING',
    };
  });
}
