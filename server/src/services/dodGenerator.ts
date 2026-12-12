import crypto from 'node:crypto';
import type { DefinitionOfDoneItem, RequirementItem } from '../types/scope.js';

interface DoDTemplateRule {
  pattern: RegExp;
  criteria: string[];
}

const DOD_TEMPLATE_RULES: DoDTemplateRule[] = [
  {
    pattern: /\b(payment|stripe|razorpay|paypal|upi|purchase\s+online|checkout)\b/i,
    criteria: [
      'Client/customer can select an available payment method at checkout.',
      'Payment gateway integration is configured in the target environment.',
      'Successful transactions are recorded with an order and transaction reference.',
      'Failed or cancelled transactions display an understandable error without marking the order paid.',
      'Duplicate payment submissions are handled safely.',
      'Payment status is visible in the admin view (when admin panel is in scope).',
      'End-to-end payment flow is tested using sandbox/test credentials.',
    ],
  },
  {
    pattern: /\b(admin\s*panel|admin\s*dashboard|restaurant\s+order\s+management)\b/i,
    criteria: [
      'Authorized admin user can log in securely.',
      'Admin can view relevant records or orders in a structured list.',
      'Admin can update supported statuses or records and see changes reflected immediately.',
      'Unauthorized users cannot access admin routes or actions.',
    ],
  },
  {
    pattern: /\b(login|auth|registration|account|sso|oauth)\b/i,
    criteria: [
      'Users can register and sign in with the agreed authentication method.',
      'Invalid credentials show a clear, safe error message.',
      'Protected routes block unauthenticated requests.',
      'Password reset or account recovery flow works if enabled.',
    ],
  },
  {
    pattern: /\b(browse\s+products|online\s+store|e-?commerce|catalogue|product)\b/i,
    criteria: [
      'Product listing displays accurate titles, prices, and availability.',
      'Product detail view loads cleanly on desktop and mobile screens.',
      'Out-of-stock or unavailable items cannot be purchased.',
    ],
  },
  {
    pattern: /\b(track\s+(?:their\s+)?orders?|order\s+tracking|delivery)\b/i,
    criteria: [
      'Customer can view the current status of a placed order.',
      'Order status updates made by the admin/system appear accurately to the customer.',
    ],
  },
  {
    pattern: /\b(contact\s+form|way\s+for\s+customers\s+to\s+contact|contact\s+details)\b/i,
    criteria: [
      'Visitors can view accurate business contact details.',
      'Submitting the contact form validates required fields and delivers or records the inquiry.',
      'User receives clear confirmation after submitting.',
    ],
  },
  {
    pattern: /\b(responsive|mobile|website|consultancy|landing\s+page)\b/i,
    criteria: [
      'All agreed pages render cleanly on desktop, tablet, and mobile viewports without horizontal overflow.',
      'Primary navigation and links work without 404 errors.',
    ],
  },
  {
    pattern: /\b(booking|appointment|reservation|scheduling)\b/i,
    criteria: [
      'Users can view available slots and submit a booking.',
      'Double-booking the same slot is prevented.',
      'Confirmation is shown to the user after booking.',
    ],
  },
];

/**
 * Generates suggested Definition of Done criteria ONLY for human-approved requirements.
 * Every generated criterion starts as SUGGESTED until a human approves it.
 */
export function generateDefinitionOfDone(
  requirements: RequirementItem[],
  existing: DefinitionOfDoneItem[] = []
): DefinitionOfDoneItem[] {
  const approvedReqs = requirements.filter((r) => r.approvalStatus === 'APPROVED');
  const existingKeys = new Set(
    existing.map((e) => `${e.requirementId}::${e.criterion.toLowerCase()}`)
  );

  const generated: DefinitionOfDoneItem[] = [...existing];

  for (const req of approvedReqs) {
    const searchText = `${req.title} ${req.interpretation}`;
    const matchedRules = DOD_TEMPLATE_RULES.filter((r) => r.pattern.test(searchText));

    const criteriaList =
      matchedRules.length > 0
        ? matchedRules.flatMap((r) => r.criteria)
        : [
            `Implemented behaviour matches the approved requirement: "${req.title}".`,
            `Verified manually on desktop and mobile without console or server errors.`,
          ];

    for (const criterion of criteriaList) {
      const key = `${req.id}::${criterion.toLowerCase()}`;
      if (existingKeys.has(key)) continue;
      existingKeys.add(key);

      generated.push({
        id: `dod_${crypto.randomUUID().slice(0, 8)}`,
        requirementId: req.id,
        requirementTitle: req.title,
        criterion,
        status: 'pending',
        approvalStatus: 'SUGGESTED',
        humanEdited: false,
      });
    }
  }

  return generated;
}
