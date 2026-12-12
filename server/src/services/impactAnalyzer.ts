import crypto from 'node:crypto';
import type {
  DefinitionOfDoneItem,
  DeliverableItem,
  ImpactCategory,
  ImpactItem,
  ImpactSeverity,
  MissingDecisionItem,
  RequirementChangeRecord,
  RequirementItem,
} from '../types/scope.js';

interface ImpactRule {
  keywords: RegExp;
  category: ImpactCategory;
  targetTitle: string;
  severity: ImpactSeverity;
  reason: string;
}

const DOMAIN_IMPACT_RULES: ImpactRule[] = [
  {
    keywords: /\b(refunds?|cancellations?|returns?)\b/i,
    category: 'Integration',
    targetTitle: 'Refund & cancellation handling',
    severity: 'Direct impact',
    reason:
      'Adding or modifying refund/cancellation terms requires payment gateway refund hooks, order status updates, and policy confirmation.',
  },
  {
    keywords: /\b(subscriptions?|recurring|memberships?|billing)\b/i,
    category: 'Technical requirement',
    targetTitle: 'Subscription & recurring billing logic',
    severity: 'Direct impact',
    reason:
      'Recurring billing requires subscription schedules, webhook handling, renewal failure retries, and additional database fields.',
  },
  {
    keywords: /\b(payment|gateway|stripe|razorpay|paypal|upi|checkout)\b/i,
    category: 'Integration',
    targetTitle: 'Payment gateway configuration & testing',
    severity: 'Direct impact',
    reason:
      'Changes to payment scope affect gateway credentials, checkout flow, webhook verification, and end-to-end transaction testing.',
  },
  {
    keywords: /\b(admin|dashboard|role|permission|rbac|staff)\b/i,
    category: 'Functional requirement',
    targetTitle: 'Admin dashboard & role permissions',
    severity: 'Possible impact — review required',
    reason:
      'Updated operational requirements may require new admin views, status controls, or role-based access checks.',
  },
  {
    keywords: /\b(login|auth|oauth|otp|registration|account)\b/i,
    category: 'Technical requirement',
    targetTitle: 'User authentication & session security',
    severity: 'Direct impact',
    reason:
      'Authentication changes impact user flows, database schema, password/OTP recovery, and protected routes.',
  },
  {
    keywords: /\b(shipping|delivery|courier|track)\b/i,
    category: 'Deliverable',
    targetTitle: 'Shipping calculation & order tracking',
    severity: 'Possible impact — review required',
    reason:
      'Delivery or tracking changes may affect checkout totals, courier APIs, and customer order status pages.',
  },
  {
    keywords: /\b(database|schema|export|report|analytics|inventory)\b/i,
    category: 'Technical requirement',
    targetTitle: 'Database schema & data persistence',
    severity: 'Possible impact — review required',
    reason:
      'New data or reporting requirements may require additional database fields, migrations, or query endpoints.',
  },
  {
    keywords: /\b(deadline|timeline|week|launch|date|milestone)\b/i,
    category: 'Client decision',
    targetTitle: 'Delivery effort & timeline',
    severity: 'Possible impact — review required',
    reason:
      'Expanding or tightening functional scope may affect estimated effort, testing time, and launch milestones.',
  },
];

export interface AnalyzeChangeInput {
  previous: RequirementItem;
  updated: RequirementItem;
  allRequirements: RequirementItem[];
  deliverables: DeliverableItem[];
  missingDecisions: MissingDecisionItem[];
  definitionOfDone: DefinitionOfDoneItem[];
}

/**
 * Transparent rule-based Change-Impact Analyzer.
 * Never silently modifies other approved requirements and never invents confidence percentages.
 */
export function analyzeRequirementChange(
  input: AnalyzeChangeInput
): RequirementChangeRecord {
  const {
    previous,
    updated,
    allRequirements,
    deliverables,
    missingDecisions,
    definitionOfDone,
  } = input;

  const combinedText = `${updated.title} ${updated.interpretation}`;
  const prevText = `${previous.title} ${previous.interpretation}`.toLowerCase();
  const nextText = combinedText.toLowerCase();

  const impacts: ImpactItem[] = [];
  const seenTitles = new Set<string>();

  const pushImpact = (item: Omit<ImpactItem, 'id' | 'decision'>) => {
    const key = `${item.category}:${item.targetTitle.toLowerCase()}`;
    if (seenTitles.has(key)) return;
    seenTitles.add(key);
    impacts.push({
      ...item,
      id: `imp_${crypto.randomUUID().slice(0, 8)}`,
      decision: 'pending',
    });
  };

  // 1. Check newly introduced or modified domain keywords
  for (const rule of DOMAIN_IMPACT_RULES) {
    if (rule.keywords.test(nextText)) {
      const newlyAdded = !rule.keywords.test(prevText);
      pushImpact({
        targetTitle: rule.targetTitle,
        category: rule.category,
        severity: newlyAdded ? rule.severity : 'Possible impact — review required',
        reason: newlyAdded
          ? `${rule.reason} (Newly introduced in updated requirement.)`
          : rule.reason,
      });
    }
  }

  // 2. Check linked or keyword-related requirements in the Scope Ledger
  const tokens = updated.title
    .toLowerCase()
    .split(/\W+/)
    .filter((t) => t.length >= 4);

  for (const other of allRequirements) {
    if (other.id === updated.id || other.approvalStatus === 'REJECTED') continue;
    const isExplicitlyLinked =
      updated.relatedIds?.includes(other.id) || other.relatedIds?.includes(updated.id);
    const otherLower = `${other.title} ${other.interpretation}`.toLowerCase();
    const sharesKeyword = tokens.some((tok) => otherLower.includes(tok));

    if (isExplicitlyLinked || sharesKeyword) {
      pushImpact({
        targetId: other.id,
        targetTitle: other.title,
        category: 'Functional requirement',
        severity: isExplicitlyLinked
          ? 'Direct impact'
          : 'Possible impact — review required',
        reason: isExplicitlyLinked
          ? `Directly linked to "${updated.title}". Review whether its acceptance or wording needs updating.`
          : `Shares domain concepts with "${updated.title}" and may require alignment.`,
      });
    }
  }

  // 3. Check Deliverables linked to this requirement or sharing keywords
  for (const del of deliverables) {
    const linked = del.relatedRequirementId === updated.id;
    const delLower = del.title.toLowerCase();
    const sharesKeyword = tokens.some((tok) => delLower.includes(tok));
    if (linked || sharesKeyword) {
      pushImpact({
        targetId: del.id,
        targetTitle: del.title,
        category: 'Deliverable',
        severity: linked ? 'Direct impact' : 'Possible impact — review required',
        reason: linked
          ? `Deliverable is tied to "${updated.title}" and may require updated work or testing.`
          : `Deliverable "${del.title}" overlaps with the edited requirement.`,
      });
    }
  }

  // 4. Check Missing Decisions
  for (const miss of missingDecisions) {
    if (miss.status === 'DISMISSED') continue;
    const missLower = `${miss.title} ${miss.category}`.toLowerCase();
    if (tokens.some((tok) => missLower.includes(tok))) {
      pushImpact({
        targetId: miss.id,
        targetTitle: miss.title,
        category: 'Client decision',
        severity: 'Possible impact — review required',
        reason: `Open decision "${miss.title}" relates to this edited requirement.`,
      });
    }
  }

  // 5. Check Definition of Done criteria belonging to this requirement
  const relatedDoD = definitionOfDone.filter((d) => d.requirementId === updated.id);
  if (relatedDoD.length > 0) {
    pushImpact({
      targetId: updated.id,
      targetTitle: `${relatedDoD.length} Definition of Done ${
        relatedDoD.length === 1 ? 'criterion' : 'criteria'
      } for "${updated.title}"`,
      category: 'Definition of Done',
      severity: 'Direct impact',
      reason:
        'Completion criteria for this requirement may no longer match the updated scope and should be reviewed.',
    });
  }

  // 6. Testing & QA impact if any substantive change occurred
  if (prevText !== nextText) {
    pushImpact({
      targetTitle: 'End-to-end testing & QA scope',
      category: 'Deliverable',
      severity: 'Possible impact — review required',
      reason:
        'Requirement text changed after approval; test cases and verification steps should be updated accordingly.',
    });
  }

  if (impacts.length === 0) {
    pushImpact({
      targetTitle: 'No downstream impacts detected',
      category: 'Functional requirement',
      severity: 'No identified impact',
      reason:
        'Rule-based checks found no linked deliverables, integrations, or overlapping requirements.',
    });
  }

  return {
    id: `chg_${crypto.randomUUID().slice(0, 8)}`,
    requirementId: updated.id,
    requirementTitle: updated.title,
    previousTitle: previous.title,
    previousInterpretation: previous.interpretation,
    previousStatus: previous.status,
    newTitle: updated.title,
    newInterpretation: updated.interpretation,
    newStatus: updated.status,
    changedAt: new Date().toISOString(),
    impacts,
  };
}
