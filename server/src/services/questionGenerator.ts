import crypto from 'node:crypto';
import type {
  AmbiguityFinding,
  ClientQuestionItem,
  MissingDecisionItem,
  QuestionPriority,
  RequirementItem,
} from '../types/scope.js';

interface QuestionTemplate {
  pattern: RegExp;
  question: string;
  whyItMatters: string;
  priority: QuestionPriority;
}

const SPECIFIC_QUESTION_TEMPLATES: QuestionTemplate[] = [
  {
    pattern: /payment|gateway|checkout/i,
    question:
      'Which payment gateway would you like to use (e.g., Stripe, Razorpay, PayPal), and should customers pay via UPI, cards, or both?',
    whyItMatters:
      'Determines API integration, testing setup, transaction fees, and refund handling.',
    priority: 'High',
  },
  {
    pattern: /admin\s*panel|admin\s*dashboard|admin\s*permissions/i,
    question:
      'What exact actions should the admin panel support (e.g., adding/editing products, updating order status, managing users, viewing sales)?',
    whyItMatters:
      'Admin dashboards can range from simple data tables to complex role-based management systems.',
    priority: 'High',
  },
  {
    pattern: /timeline|deadline|next\s*week|two\s*weeks|delivery/i,
    question:
      'What is your exact target calendar launch date, and can we break the delivery into an initial MVP followed by additional features if needed?',
    whyItMatters:
      'Aligns feature scope with a realistic schedule and avoids rushed or incomplete work.',
    priority: 'High',
  },
  {
    pattern: /design|ui|visual|brand|modern|professional|premium/i,
    question:
      'Do you have brand colors, a logo, or 2–3 reference websites whose style you like?',
    whyItMatters:
      'Avoids subjective design revisions by agreeing on visual direction before building.',
    priority: 'Medium',
  },
  {
    pattern: /e-?commerce|catalogue|catalog|variants?|product/i,
    question:
      'Roughly how many products will you launch with, and do products have variants like size or color?',
    whyItMatters:
      'Product variants and catalogue size affect database structure, filtering, and data entry.',
    priority: 'High',
  },
  {
    pattern: /shipping|delivery|fulfillment|track/i,
    question:
      'How should shipping be calculated (free, flat rate, or live courier rates), and which regions do you deliver to?',
    whyItMatters:
      'Shipping rules directly impact checkout calculation and order fulfillment.',
    priority: 'Medium',
  },
  {
    pattern: /auth|login|registration|users?\s+and\s+roles|mandatory/i,
    question:
      'Should users be required to create an account, or should guest/public access be allowed? Which login methods (email, OTP, Google) do you prefer?',
    whyItMatters:
      'Authentication flow affects user onboarding, security, and password recovery.',
    priority: 'Medium',
  },
  {
    pattern: /platform|android|ios|mobile/i,
    question:
      'Do you need the mobile app on Android, iOS, or both, and do you already have developer accounts for publishing?',
    whyItMatters:
      'Platform choice and store accounts affect build tooling, cost, and app review timelines.',
    priority: 'High',
  },
  {
    pattern: /hosting|domain|deploy/i,
    question:
      'Do you already own a domain name and hosting account, or should we set those up under your account?',
    whyItMatters:
      'Clarifies ownership, ongoing hosting costs, and launch readiness.',
    priority: 'Low',
  },
  {
    pattern: /tax|gst|vat|refund|cancellation/i,
    question:
      'Do you need automated tax/GST calculation on invoices, and how should order cancellations or refunds be handled?',
    whyItMatters:
      'Prevents legal or accounting mismatches after payments go live.',
    priority: 'Medium',
  },
];

function matchTemplate(text: string): QuestionTemplate | undefined {
  return SPECIFIC_QUESTION_TEMPLATES.find((t) => t.pattern.test(text));
}

/**
 * Generates plain-English, prioritized client questions from ambiguity/conflict findings,
 * UNCLEAR requirements, and MISSING decisions. Deduplicates similar questions.
 */
export function generateClientQuestions(
  requirements: RequirementItem[],
  missingDecisions: MissingDecisionItem[],
  ambiguityFindings: AmbiguityFinding[] = []
): ClientQuestionItem[] {
  const questions: ClientQuestionItem[] = [];
  const seenQuestions = new Set<string>();

  // 1. Questions from high-signal ambiguity & possible-conflict findings
  for (const finding of ambiguityFindings) {
    if (seenQuestions.has(finding.suggestedQuestion)) continue;
    seenQuestions.add(finding.suggestedQuestion);

    questions.push({
      id: `q_${crypto.randomUUID().slice(0, 8)}`,
      question: finding.suggestedQuestion,
      relatedRequirement: `Phrase: "${finding.phrase}"`,
      whyItMatters: finding.explanation,
      priority: finding.priority,
    });
  }

  // 2. Questions from UNCLEAR requirements
  for (const req of requirements) {
    if (req.status !== 'UNCLEAR') continue;

    const template = matchTemplate(`${req.title} ${req.category ?? ''}`);
    const questionText =
      template?.question ??
      `Could you clarify the exact requirements and expectations for "${req.title}"?`;

    if (seenQuestions.has(questionText)) continue;
    seenQuestions.add(questionText);

    questions.push({
      id: `q_${crypto.randomUUID().slice(0, 8)}`,
      question: questionText,
      relatedRequirement: req.title,
      relatedRequirementId: req.id,
      whyItMatters:
        template?.whyItMatters ??
        req.ambiguityReason ??
        'Clarifying this prevents rework and scope misunderstandings.',
      priority: template?.priority ?? 'Medium',
    });
  }

  // 3. Questions from MISSING decisions
  for (const miss of missingDecisions) {
    if (miss.status !== 'MISSING') continue;

    const template = matchTemplate(`${miss.title} ${miss.category}`);
    const questionText =
      template?.question ??
      `What are your expectations regarding ${miss.title.toLowerCase()}?`;

    if (seenQuestions.has(questionText)) continue;
    seenQuestions.add(questionText);

    questions.push({
      id: `q_${crypto.randomUUID().slice(0, 8)}`,
      question: questionText,
      relatedRequirement: `${miss.title} (Missing)`,
      whyItMatters: miss.whyItMatters,
      priority: template?.priority ?? 'Medium',
    });
  }

  const weight: Record<QuestionPriority, number> = { High: 0, Medium: 1, Low: 2 };
  return questions.sort((a, b) => weight[a.priority] - weight[b.priority]);
}
