import crypto from 'node:crypto';
import type { AmbiguityFinding, AmbiguityKind, QuestionPriority } from '../types/scope.js';

interface AmbiguityRule {
  id: string;
  kind: AmbiguityKind;
  regex: RegExp;
  explanation: string;
  suggestedQuestion: string;
  priority: QuestionPriority;
}

const AMBIGUITY_RULES: AmbiguityRule[] = [
  // B. Ambiguous performance / quality requirements (check multi-word before single-word)
  {
    id: 'fast-website',
    kind: 'ambiguous_requirement',
    regex: /\b(fast\s+(?:website|app|application|loading|performance))\b/i,
    explanation:
      'Does "fast" mean fast initial page load speed, fast user interaction/filtering, or a specific Core Web Vitals / latency target?',
    suggestedQuestion:
      'What specific speed expectations matter most (e.g., page load under 2 seconds, instant search filtering, or handling high traffic)?',
    priority: 'Medium',
  },
  {
    id: 'work-smoothly',
    kind: 'ambiguous_requirement',
    regex: /\b(work\s+smoothly|run\s+smoothly|smooth\s+experience)\b/i,
    explanation:
      '"Work smoothly" is subjective. It does not define target device specs, offline behavior, animation expectations, or performance benchmarks.',
    suggestedQuestion:
      'Which devices and network conditions must the app support, and are there specific performance or offline requirements?',
    priority: 'Medium',
  },
  {
    id: 'like-popular-apps',
    kind: 'incomplete_spec',
    regex: /\b(like\s+(?:popular|other|existing)\s+[\w\s]{2,30}apps?|like\s+(?:uber|swiggy|zomato|amazon|flipkart|airbnb))\b/i,
    explanation:
      'Referencing existing apps bundles dozens of hidden features (live maps, ratings, wallets, support chat) without specifying which ones belong in v1.',
    suggestedQuestion:
      'Which 3–5 core features from those apps are essential for your first version, and which can wait for later?',
    priority: 'High',
  },
  // A. Vague words
  {
    id: 'vague-modern',
    kind: 'vague_word',
    regex: /\b(modern(?:\s+design)?)\b/i,
    explanation:
      '"Modern" is subjective and does not specify colors, typography, layout style, or reference websites.',
    suggestedQuestion:
      'Could you share 2–3 reference websites or brand guidelines that match the "modern" style you have in mind?',
    priority: 'Medium',
  },
  {
    id: 'vague-professional-premium',
    kind: 'vague_word',
    regex: /\b(professional|premium)\b/i,
    explanation:
      'Terms like "professional" or "premium" are subjective visual expectations and need concrete design references or brand assets.',
    suggestedQuestion:
      'Do you have existing brand assets (logo, colors, fonts) or example websites that represent the "professional / premium" look you want?',
    priority: 'Medium',
  },
  {
    id: 'vague-fast',
    kind: 'vague_word',
    regex: /\b(fast)\b/i,
    explanation:
      '"Fast" does not clarify whether it refers to page load time, checkout speed, or API response time.',
    suggestedQuestion:
      'What measurable performance or loading-speed target should we aim for?',
    priority: 'Low',
  },
  {
    id: 'vague-simple-user-friendly',
    kind: 'vague_word',
    regex: /\b(simple|user[-\s]friendly|easy\s+to\s+use)\b/i,
    explanation:
      'What feels "simple" or "user-friendly" depends on who is using the product and how many steps are expected in each flow.',
    suggestedQuestion:
      'Who are the primary users (e.g., first-time shoppers, internal staff), and which workflows must be kept to minimal steps?',
    priority: 'Low',
  },
  {
    id: 'vague-affordable-scalable-quality',
    kind: 'vague_word',
    regex: /\b(affordable|scalable|high[-\s]quality)\b/i,
    explanation:
      'Words like "affordable", "scalable", or "high quality" lack concrete budget, traffic-volume, or QA thresholds.',
    suggestedQuestion:
      'What expected user/traffic volume should the system handle at launch, and what budget range are you targeting?',
    priority: 'Medium',
  },
  // D. Relative dates
  {
    id: 'relative-date',
    kind: 'relative_date',
    regex: /\b(next\s+week|this\s+week|within\s+(?:a|one|two|2|three|3)\s+weeks?|asap|as\s+soon\s+as\s+possible|tomorrow|next\s+month|soon|in\s+a\s+few\s+days)\b/i,
    explanation:
      'Relative date ("next week" / "within two weeks" / "ASAP") has no fixed calendar date and does not account for feedback or testing windows.',
    suggestedQuestion:
      'What is the exact target calendar date for launch, and what happens if content or third-party approvals take longer?',
    priority: 'High',
  },
  // E. Incomplete technical specifications
  {
    id: 'incomplete-payment',
    kind: 'incomplete_spec',
    regex: /\b(online\s+payment|purchase\s+online|accept\s+payments?|payment\s+system)\b/i,
    explanation:
      'Mentions online payment without specifying the payment gateway, supported methods (UPI, cards, wallets), currency, or refund flow.',
    suggestedQuestion:
      'Which payment gateway (e.g., Razorpay, Stripe, PayPal) and payment methods (UPI, cards, netbanking) should be supported?',
    priority: 'High',
  },
  {
    id: 'incomplete-admin',
    kind: 'incomplete_spec',
    regex: /\b(admin\s+panel|admin\s+dashboard)\b/i,
    explanation:
      'An admin panel can mean basic product edits or full order, user, refund, and analytics management.',
    suggestedQuestion:
      'What exact actions should the admin panel support (e.g., adding products, updating order status, managing users)?',
    priority: 'High',
  },
  {
    id: 'incomplete-contact-way',
    kind: 'incomplete_spec',
    regex: /\b(way\s+for\s+customers\s+to\s+contact\s+us|contact\s+form)\b/i,
    explanation:
      'Does not specify whether visitors should use an email contact form, WhatsApp button, live chat, or appointment scheduler.',
    suggestedQuestion:
      'How should customers contact you — via an email contact form, WhatsApp link, phone link, or something else?',
    priority: 'Medium',
  },
  {
    id: 'incomplete-tracking',
    kind: 'incomplete_spec',
    regex: /\b(track\s+(?:their\s+)?orders?|delivery\s+tracking)\b/i,
    explanation:
      'Order/delivery tracking could mean simple status labels ("Shipped") or real-time GPS map tracking.',
    suggestedQuestion:
      'Should order tracking show simple status updates (Placed, Shipped, Delivered) or live courier/GPS tracking?',
    priority: 'Medium',
  },
];

interface ConflictRule {
  id: string;
  patternA: RegExp;
  patternB: RegExp;
  explanation: string;
  suggestedQuestion: string;
  priority: QuestionPriority;
}

const POSSIBLE_CONFLICT_RULES: ConflictRule[] = [
  {
    id: 'public-vs-mandatory-login',
    patternA: /\b(accessible\s+to\s+everyone|public\s+access|no\s+(?:user\s+)?login|without\s+login)\b/i,
    patternB: /\b(registration\s+must\s+be\s+mandatory(?:\s+for\s+viewing\s+all\s+pages)?|mandatory\s+(?:registration|login)|login\s+required\s+for\s+all|user\s+dashboard|saved\s+preferences)\b/i,
    explanation:
      'Possible conflict requiring human review: The message mentions both open/public access (or no login) and mandatory registration/user-specific pages.',
    suggestedQuestion:
      'Should visitors be able to browse pages publicly without logging in, or is registration mandatory for all pages?',
    priority: 'High',
  },
  {
    id: 'complex-scope-vs-short-deadline',
    patternA: /\b(e-?commerce|online\s+(?:clothing\s+)?store|food\s+delivery|admin\s+panel|online\s+payment|purchase\s+online|mobile\s+app)\b/i,
    patternB: /\b(next\s+week|within\s+(?:one|two|2)\s+weeks?|tomorrow|2\s+days|3\s+days|this\s+week|asap)\b/i,
    explanation:
      'Possible conflict requiring human review: The requested features (e.g. payments, admin panel, or full store/app) may exceed the short timeline.',
    suggestedQuestion:
      'Is the target deadline firm for the full scope, or should we prioritize a smaller MVP first?',
    priority: 'High',
  },
];

function makeId(): string {
  return `amb_${crypto.randomUUID().slice(0, 8)}`;
}

/**
 * Deterministically detects vague words, ambiguous requirements, relative dates,
 * incomplete technical specifications, and possible conflicts.
 * Every finding carries the exact verbatim phrase and character indices.
 */
export function analyzeAmbiguitiesAndConflicts(
  clientRequest: string
): AmbiguityFinding[] {
  const findings: AmbiguityFinding[] = [];
  const seenPhrases = new Set<string>();

  for (const rule of AMBIGUITY_RULES) {
    const match = rule.regex.exec(clientRequest);
    if (!match) continue;

    const phrase = match[0];
    const key = `${rule.kind}:${phrase.toLowerCase()}`;
    if (seenPhrases.has(key)) continue;
    seenPhrases.add(key);

    findings.push({
      id: makeId(),
      kind: rule.kind,
      phrase,
      startIndex: match.index,
      endIndex: match.index + phrase.length,
      explanation: rule.explanation,
      suggestedQuestion: rule.suggestedQuestion,
      priority: rule.priority,
    });
  }

  for (const conflict of POSSIBLE_CONFLICT_RULES) {
    const matchA = conflict.patternA.exec(clientRequest);
    const matchB = conflict.patternB.exec(clientRequest);
    if (!matchA || !matchB) continue;

    const combinedPhrase = `${matchA[0]} ... ${matchB[0]}`;
    findings.push({
      id: makeId(),
      kind: 'possible_conflict',
      phrase: combinedPhrase,
      startIndex: matchA.index,
      endIndex: matchA.index + matchA[0].length,
      explanation: conflict.explanation,
      suggestedQuestion: conflict.suggestedQuestion,
      priority: conflict.priority,
    });
  }

  return findings;
}
