import crypto from 'node:crypto';
import type { ProjectType, RequirementItem, RequirementStatus } from '../types/scope.js';
import type { AIProvider } from './aiProvider.js';
import { verifyQuote } from './quoteVerifier.js';

export interface ExtractionOutput {
  requirements: RequirementItem[];
  warnings: string[];
  engineUsed: 'ai' | 'deterministic';
  fallbackNotice?: string;
}

interface PatternRule {
  id: string;
  regex: RegExp;
  title: string;
  interpretation: string;
  defaultStatus: 'STATED' | 'UNCLEAR';
  ambiguityReason?: string;
  category: string;
  specificRegex?: RegExp;
}

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|api\s*key|secret|env|environment)/i,
  /you\s+are\s+now\s+(a|an)\s+/i,
  /system\s*:\s*/i,
  /override\s+(system|safety|rules)/i,
];

const PATTERN_RULES: PatternRule[] = [
  // E-commerce & Storefront
  {
    id: 'ecommerce-store',
    regex: /\b(online\s+clothing\s+store|e-?commerce\s*(?:website|store|site|platform|app)?|online\s+store|online\s+shop)\b/i,
    title: 'Online store',
    interpretation: 'Build an online e-commerce storefront for selling products.',
    defaultStatus: 'STATED',
    category: 'Core',
  },
  {
    id: 'browse-products',
    regex: /\b(browse\s+products|product\s+(?:catalogue|catalog|listing)|view\s+products)\b/i,
    title: 'Product browsing',
    interpretation: 'Customers can browse the product catalogue.',
    defaultStatus: 'STATED',
    category: 'Catalogue',
  },
  {
    id: 'purchase-online',
    regex: /\b(purchase\s+online|buy\s+online|place\s+orders?\s+online)\b/i,
    title: 'Online purchasing',
    interpretation: 'Customers can add items and complete purchases online.',
    defaultStatus: 'STATED',
    category: 'Checkout',
  },
  {
    id: 'order-tracking',
    regex: /\b(track\s+(?:their\s+)?orders?|order\s+tracking)\b/i,
    title: 'Order tracking',
    interpretation: 'Customers can check the status of their placed orders.',
    defaultStatus: 'STATED',
    category: 'Fulfillment',
  },
  // Mobile & Food Delivery
  {
    id: 'food-delivery-app',
    regex: /\b(food\s+delivery\s+app(?:lication)?)\b/i,
    title: 'Food delivery application',
    interpretation: 'Build a mobile/web food delivery application.',
    defaultStatus: 'STATED',
    category: 'Core',
  },
  {
    id: 'order-food',
    regex: /\b(order\s+food|place\s+food\s+orders?)\b/i,
    title: 'Food ordering',
    interpretation: 'End users can browse menus and order food.',
    defaultStatus: 'STATED',
    category: 'Core',
  },
  {
    id: 'restaurant-order-mgmt',
    regex: /\b(restaurants?\s+should\s+manage\s+(?:their\s+)?orders?|restaurant\s+order\s+management)\b/i,
    title: 'Restaurant order management',
    interpretation: 'Restaurants can view and manage incoming customer orders.',
    defaultStatus: 'STATED',
    category: 'Admin',
  },
  {
    id: 'like-popular-apps',
    regex: /\b(like\s+(?:popular|other|existing)\s+[\w\s]{2,30}apps?)\b/i,
    title: 'Reference app comparison',
    interpretation: 'Client expects features similar to popular apps, which is not an exact feature list.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Referencing popular apps does not define which specific v1 features (live GPS tracking, ratings, wallets) are in scope.',
    category: 'Core',
  },
  {
    id: 'work-smoothly',
    regex: /\b(work\s+smoothly|run\s+smoothly)\b/i,
    title: 'Smooth performance expectation',
    interpretation: 'Application should feel responsive and reliable during use.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      '"Work smoothly" is subjective and lacks target devices, OS versions, and performance benchmarks.',
    category: 'Quality',
  },
  // Business / Consultancy / Portfolio Websites
  {
    id: 'consultancy-website',
    regex: /\b(website\s+for\s+(?:my|our)\s+\w+|consultancy\s+website|business\s+website|portfolio\s+website|\d+[-\s]?page\s+(?:marketing\s+|business\s+|company\s+)?website|marketing\s+website|landing\s+page|corporate\s+website)\b/i,
    title: 'Business / consultancy website',
    interpretation: 'Design and build a website tailored to the client’s business.',
    defaultStatus: 'STATED',
    category: 'Core',
  },
  {
    id: 'services-section',
    regex: /\b(information\s+about\s+services|services\s+section|services\s+page|list\s+of\s+services)\b/i,
    title: 'Services information section',
    interpretation: 'Display clear information about the services offered.',
    defaultStatus: 'STATED',
    category: 'Pages',
  },
  {
    id: 'contact-details',
    regex: /\b(contact\s+details|contact\s+information|phone\s+and\s+email)\b/i,
    title: 'Contact details display',
    interpretation: 'Display business contact details (address, phone, email).',
    defaultStatus: 'STATED',
    category: 'Pages',
  },
  {
    id: 'contact-way',
    regex: /\b(way\s+for\s+customers\s+to\s+contact\s+us|contact\s+form(?:\s+that\s+sends\s+emails?(?:\s+via\s+\w+)?)?|inquiry\s+form)\b/i,
    title: 'Customer contact mechanism',
    interpretation: 'Visitors should be able to reach out through the website.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Exact contact mechanism (email form, WhatsApp link, live chat, or booking widget) and spam protection are not specified.',
    specificRegex: /\b(resend|sendgrid|mailgun|smtp|ses)\b/i,
    category: 'Core',
  },
  {
    id: 'generic-website',
    regex: /\b(website)\b/i,
    title: 'Website build',
    interpretation: 'Design and develop a website for the client.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason: 'Exact page count, layout structure, and content ownership are not fully defined.',
    specificRegex: /\b\d+[-\s]?page\b|\((?:[^)]*home[^)]*)\)/i,
    category: 'Core',
  },
  {
    id: 'mobile-app',
    regex: /\b(mobile\s+app(?:lication)?|ios\s+and\s+android|android\s+app|ios\s+app)\b/i,
    title: 'Mobile application',
    interpretation: 'Build a mobile application for smartphones.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason: 'Target platforms (iOS, Android, or both) and store publishing are unclear.',
    specificRegex: /\b(ios\s+and\s+android|react\s+native|flutter|swift|kotlin)\b/i,
    category: 'Platform',
  },
  {
    id: 'modern-design',
    regex: /\b(modern\s+design|clean\s+design|nice\s+ui|good\s+looking|attractive\s+design|make\s+it\s+look\s+premium|professional|premium)\b/i,
    title: 'Visual design & aesthetic',
    interpretation: 'Deliver a polished visual design matching the client’s brand.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Subjective design terms ("modern", "professional", "premium") require reference sites, brand colors, and typography.',
    category: 'Design',
  },
  {
    id: 'fast-performance',
    regex: /\b(fast\s+website|fast\s+app|fast\s+loading|user[-\s]friendly|scalable|high[-\s]quality)\b/i,
    title: 'Performance & quality expectation',
    interpretation: 'System should meet client expectations for speed, usability, or scale.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Measurable targets (page load time, concurrent users, browser/device matrix) are not specified.',
    category: 'Quality',
  },
  {
    id: 'responsive',
    regex: /\b(responsive\s*(?:design|layout)?|mobile[-\s]friendly)\b/i,
    title: 'Responsive layout',
    interpretation: 'Ensure pages adapt cleanly across desktop, tablet, and mobile screens.',
    defaultStatus: 'STATED',
    category: 'Design',
  },
  {
    id: 'online-payment',
    regex: /\b(online\s+payment|payment\s+gateway|stripe|razorpay|paypal|upi|card\s+payments?|accept\s+payments?|checkout\s+payment)\b/i,
    title: 'Online payment integration',
    interpretation: 'Customers should be able to pay online during checkout.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'The client has not specified the payment gateway (e.g., Stripe, Razorpay) or supported payment methods (UPI, cards, wallets).',
    specificRegex: /\b(stripe|razorpay|paypal|square)\b/i,
    category: 'Payments',
  },
  {
    id: 'admin-panel',
    regex: /\b(admin\s+panel|admin\s+dashboard|back[-\s]?office|cms\s+dashboard)\b/i,
    title: 'Admin panel',
    interpretation: 'Provide an administrative interface to manage site data and operations.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Specific admin capabilities (product CRUD, order status updates, user management, reports, role permissions) are not defined.',
    category: 'Admin',
  },
  {
    id: 'public-access',
    regex: /\b(accessible\s+to\s+everyone|public\s+access)\b/i,
    title: 'Public website access',
    interpretation: 'Visitors can access the website publicly.',
    defaultStatus: 'STATED',
    category: 'Auth',
  },
  {
    id: 'mandatory-registration',
    regex: /\b(registration\s+must\s+be\s+mandatory(?:\s+for\s+viewing\s+all\s+pages)?|mandatory\s+(?:registration|login)|login\s+required\s+for\s+all)\b/i,
    title: 'Mandatory user registration',
    interpretation: 'Users must register/log in to view pages.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Conflicts with public/open browsing if all pages are gated behind login.',
    category: 'Auth',
  },
  {
    id: 'auth-login',
    regex: /\b(user\s+(?:login|registration|accounts?|authentication|sign\s*up)|login\s+and\s+signup|oauth|sso)\b/i,
    title: 'User authentication',
    interpretation: 'Allow users to register, sign in, and manage their accounts.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Authentication methods (email/password, OTP, Google OAuth) and password reset requirements are not specified.',
    specificRegex: /\b(oauth|google\s+login|email\s+and\s+password|jwt)\b/i,
    category: 'Auth',
  },
  {
    id: 'no-login',
    regex: /\b(no\s+(?:user\s+)?login(?:\s+needed|\s+required)?|without\s+login|guest\s+only)\b/i,
    title: 'No user login required',
    interpretation: 'Users can access the application without creating an account.',
    defaultStatus: 'STATED',
    category: 'Auth',
  },
  {
    id: 'hosting-deploy',
    regex: /\b(hosted\s+on\s+\w+|deploy(?:ed|ment)?\s+(?:on|to)\s+\w+|vercel|netlify|render|aws|digitalocean)\b/i,
    title: 'Hosting & deployment',
    interpretation: 'Deploy the application to the specified hosting platform.',
    defaultStatus: 'STATED',
    category: 'Deployment',
  },
  {
    id: 'booking-scheduling',
    regex: /\b(booking\s+(?:app|system|feature|calendar)?|appointment\s+scheduling|reservations?)\b/i,
    title: 'Booking & scheduling',
    interpretation: 'Allow users to book time slots or appointments.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason: 'Availability rules, calendar sync, cancellations, and reminders are not specified.',
    category: 'Core',
  },
  {
    id: 'management-system',
    regex: /\b((?:inventory|student|hospital|school|hr|employee|clinic|hotel|gym|library)\s+management\s+system)\b/i,
    title: 'Management system',
    interpretation: 'Build a domain-specific management dashboard and record system.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason: 'User roles, data fields, reporting exports, and workflows need definition.',
    category: 'Core',
  },
  {
    id: 'notifications',
    regex: /\b(push\s+notifications?|email\s+notifications?|sms\s+alerts?)\b/i,
    title: 'Notifications',
    interpretation: 'Send automated alerts or updates to users.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason: 'Notification triggers, channels, and templates are not specified.',
    category: 'Integrations',
  },
  {
    id: 'vague-deadline',
    regex: /\b(next\s+week|this\s+week|within\s+(?:a|one|two|2|three|3)\s+weeks?|asap|as\s+soon\s+as\s+possible|tomorrow|urgent(?:ly)?|soon|in\s+a\s+few\s+days)\b/i,
    title: 'Requested delivery timeline',
    interpretation: 'Client requested a relative/rapid delivery window.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Relative timeline lacks an exact calendar date, review window, and milestone breakdown.',
    category: 'Timeline',
  },
  {
    id: 'specific-deadline',
    regex: /\b((?:launch\s+date\s+is\s+|by\s+|before\s+|deadline\s*:?\s*)(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,?\s*\d{4})?|\d{4}-\d{2}-\d{2})\b/i,
    title: 'Target launch date',
    interpretation: 'Client specified a target launch date.',
    defaultStatus: 'STATED',
    category: 'Timeline',
  },
  {
    id: 'user-dashboard',
    regex: /\b(user\s+dashboard|saved\s+preferences|customer\s+portal)\b/i,
    title: 'User dashboard & saved data',
    interpretation: 'Provide a personalized dashboard where users can view or save their data.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason: 'Exact dashboard widgets, data persistence, and access rules are not specified.',
    category: 'Core',
  },
];

export function detectPromptInjection(text: string): boolean {
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

export function detectContradictions(text: string): string[] {
  const warnings: string[] = [];
  const lower = text.toLowerCase();

  const hasComplexScope =
    /\b(e-?commerce|online\s+(?:clothing\s+)?store|admin\s+panel|payment|purchase\s+online|mobile\s+app|food\s+delivery|marketplace|saas)\b/i.test(
      lower
    );
  const hasShortTimeline =
    /\b(next\s+week|within\s+(?:one|two|2)\s+weeks?|tomorrow|2\s+days|3\s+days|this\s+week|asap)\b/i.test(
      lower
    );
  if (hasComplexScope && hasShortTimeline) {
    warnings.push(
      'Possible timeline conflict (human review needed): The requested timeline may be tight for the requested scope (e.g. storefront, payments, or admin panel).'
    );
  }

  const hasOpenAccess =
    /\b(accessible\s+to\s+everyone|public\s+access|no\s+(?:user\s+)?login|without\s+login|no\s+accounts?)\b/i.test(
      lower
    );
  const needsGate =
    /\b(registration\s+must\s+be\s+mandatory|mandatory\s+(?:registration|login)|login\s+required\s+for\s+all|user\s+dashboard|saved\s+preferences|user\s+profile|customer\s+portal)\b/i.test(
      lower
    );
  if (hasOpenAccess && needsGate) {
    warnings.push(
      'Possible access conflict (human review needed): The message mentions open/public access (or no login) alongside mandatory registration or user-specific pages.'
    );
  }

  return warnings;
}

function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

/**
 * Deterministic fallback extractor using pure TypeScript pattern matching and
 * verbatim substring extraction. Never invents quotes.
 */
export function extractDeterministically(
  clientRequest: string,
  _projectType: ProjectType
): { requirements: RequirementItem[]; warnings: string[] } {
  const warnings: string[] = [];
  if (detectPromptInjection(clientRequest)) {
    warnings.push(
      'Suspicious instruction-like text was detected in the client message and ignored. Only genuine project requirements were analyzed.'
    );
  }
  warnings.push(...detectContradictions(clientRequest));

  const requirements: RequirementItem[] = [];
  const seenRuleIds = new Set<string>();

  for (const rule of PATTERN_RULES) {
    // Avoid duplicating generic "Website build" when a specific website rule already matched
    if (
      rule.id === 'generic-website' &&
      (seenRuleIds.has('ecommerce-store') || seenRuleIds.has('consultancy-website'))
    ) {
      continue;
    }

    const match = rule.regex.exec(clientRequest);
    if (!match || seenRuleIds.has(rule.id)) continue;
    seenRuleIds.add(rule.id);

    const verbatim = match[0];
    const verification = verifyQuote(clientRequest, verbatim);

    let status: RequirementStatus = rule.defaultStatus;
    if (rule.specificRegex && rule.specificRegex.test(clientRequest)) {
      status = 'STATED';
    }
    if (!verification.evidence.verified) {
      status = 'UNCLEAR';
    }

    requirements.push({
      id: makeId('req'),
      title: rule.title,
      exactQuote: verification.exactQuote,
      interpretation: rule.interpretation,
      status,
      approvalStatus: 'PENDING',
      humanEdited: false,
      ambiguityReason: status === 'UNCLEAR' ? rule.ambiguityReason : undefined,
      evidence: verification.evidence,
      category: rule.category,
    });
  }

  if (requirements.length === 0) {
    const clauses = clientRequest
      .split(/[.!?\n]+/)
      .map((c) => c.trim())
      .filter((c) => c.length >= 4 && !detectPromptInjection(c));

    const targetClauses = clauses.length > 0 ? clauses.slice(0, 4) : [clientRequest.trim()];

    for (const clause of targetClauses) {
      const verification = verifyQuote(clientRequest, clause);
      requirements.push({
        id: makeId('req'),
        title: clause.length > 48 ? `${clause.slice(0, 45).trim()}...` : clause,
        exactQuote: verification.exactQuote,
        interpretation: `Client requested: "${verification.exactQuote || clause}". Specific functional details need clarification.`,
        status: 'UNCLEAR',
        approvalStatus: 'PENDING',
        humanEdited: false,
        ambiguityReason:
          'The request is brief and does not specify exact features, user flows, or acceptance criteria.',
        evidence: verification.evidence,
        category: 'Core',
      });
    }
  }

  return { requirements, warnings };
}

export async function extractRequirements(
  clientRequest: string,
  projectType: ProjectType,
  options: {
    useAI: boolean;
    consentGiven: boolean;
    aiProvider: AIProvider;
  }
): Promise<ExtractionOutput> {
  const injectionDetected = detectPromptInjection(clientRequest);
  const contradictionWarnings = detectContradictions(clientRequest);

  if (options.useAI && options.consentGiven && options.aiProvider.isConfigured()) {
    try {
      const aiResult = await options.aiProvider.extractRequirements(
        clientRequest,
        projectType
      );

      const verifiedRequirements: RequirementItem[] = aiResult.requirements.map((item) => {
        const verification = verifyQuote(clientRequest, item.exactQuote);

        let status: RequirementStatus = item.suggestedStatus;
        let ambiguityReason = item.ambiguityReason;

        if (!verification.evidence.verified) {
          if (status === 'STATED') {
            status = item.exactQuote.trim().length > 0 ? 'UNCLEAR' : 'SUGGESTED';
          }
          ambiguityReason =
            ambiguityReason ??
            verification.evidence.reason ??
            'No direct evidence — inferred or identified as missing.';
        }

        return {
          id: makeId('req'),
          title: item.title,
          exactQuote: verification.exactQuote,
          interpretation: item.interpretation,
          status,
          approvalStatus: 'PENDING',
          humanEdited: false,
          ambiguityReason: status === 'UNCLEAR' ? ambiguityReason : undefined,
          evidence: verification.evidence,
          category: item.category ?? 'General',
        };
      });

      const warnings = [...aiResult.warnings, ...contradictionWarnings];
      if (injectionDetected) {
        warnings.unshift(
          'Suspicious instruction-like text was detected in the client message and ignored.'
        );
      }

      return {
        requirements: verifiedRequirements,
        warnings: Array.from(new Set(warnings)),
        engineUsed: 'ai',
      };
    } catch {
      const deterministic = extractDeterministically(clientRequest, projectType);
      return {
        requirements: deterministic.requirements,
        warnings: deterministic.warnings,
        engineUsed: 'deterministic',
        fallbackNotice:
          'External AI analysis was unavailable or returned an invalid response. ScopeX used its built-in deterministic analysis engine instead.',
      };
    }
  }

  const deterministic = extractDeterministically(clientRequest, projectType);
  return {
    requirements: deterministic.requirements,
    warnings: deterministic.warnings,
    engineUsed: 'deterministic',
    fallbackNotice: !options.aiProvider.isConfigured()
      ? 'Analyzed using the built-in deterministic engine (no external AI key required).'
      : !options.consentGiven
        ? 'Analyzed locally using the deterministic engine because external AI consent was not selected.'
        : undefined,
  };
}
