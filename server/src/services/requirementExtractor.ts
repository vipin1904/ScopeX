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
  /** If this regex also matches, the requirement is considered more specific -> STATED */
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
  {
    id: 'ecommerce-store',
    regex: /\b(e-?commerce\s*(website|store|site|platform|app)?|online\s+store|online\s+shop)\b/i,
    title: 'E-commerce storefront',
    interpretation: 'Build an online store where customers can browse and purchase products.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Product types, catalogue size, variants (size/color), and checkout flow are not specified.',
    category: 'Core',
  },
  {
    id: 'website-type',
    regex: /\b(\d+[-\s]?page\s+(?:marketing\s+|business\s+|company\s+)?website|marketing\s+website|portfolio\s+website|landing\s+page|corporate\s+website|website)\b/i,
    title: 'Website build',
    interpretation: 'Design and develop a web presence for the client.',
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
    ambiguityReason: 'Target platforms (iOS, Android, or both), offline support, and store publishing are unclear.',
    specificRegex: /\b(ios\s+and\s+android|react\s+native|flutter|swift|kotlin)\b/i,
    category: 'Platform',
  },
  {
    id: 'modern-design',
    regex: /\b(modern\s+design|clean\s+design|nice\s+ui|good\s+looking|attractive\s+design|professional\s+design|sleek\s+ui)\b/i,
    title: 'Visual design & UI',
    interpretation: 'Deliver a clean, contemporary user interface.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      '"Modern design" is subjective. Brand colors, typography, reference sites, and Figma/wireframe expectations are missing.',
    category: 'Design',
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
    id: 'contact-form',
    regex: /\b(contact\s+form(?:\s+that\s+sends\s+emails?(?:\s+via\s+\w+)?)?|inquiry\s+form)\b/i,
    title: 'Contact form',
    interpretation: 'Provide a form for visitors to submit inquiries.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason: 'Required form fields, spam protection, and email delivery service are not specified.',
    specificRegex: /\b(resend|sendgrid|mailgun|smtp|ses)\b/i,
    category: 'Core',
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
    regex: /\b(next\s+week|this\s+week|asap|as\s+soon\s+as\s+possible|tomorrow|urgent(?:ly)?|soon|in\s+a\s+few\s+days)\b/i,
    title: 'Requested delivery timeline',
    interpretation: 'Client requested rapid delivery.',
    defaultStatus: 'UNCLEAR',
    ambiguityReason:
      'Timeline is vague or unrealistic relative to scope and lacks an exact target date, review window, or launch milestones.',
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

  // Contradiction 1: Complex build + ultra-short deadline
  const hasComplexScope =
    /\b(e-?commerce|admin\s+panel|payment|mobile\s+app|marketplace|saas)\b/i.test(lower);
  const hasShortTimeline =
    /\b(next\s+week|tomorrow|2\s+days|3\s+days|this\s+week|asap)\b/i.test(lower);
  if (hasComplexScope && hasShortTimeline) {
    warnings.push(
      'Timeline conflict: The requested deadline ("next week" / urgent) may be unrealistic for the requested features (e.g. payments, admin panel, or full application).'
    );
  }

  // Contradiction 2: No login + user dashboard / saved preferences / admin panel
  const hasNoLogin = /\b(no\s+(?:user\s+)?login|without\s+login|no\s+accounts?)\b/i.test(lower);
  const needsAuth = /\b(user\s+dashboard|saved\s+preferences|user\s+profile|customer\s+portal)\b/i.test(
    lower
  );
  if (hasNoLogin && needsAuth) {
    warnings.push(
      'Requirement conflict: The request states no login is needed, yet also asks for user-specific dashboard or saved preferences.'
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

  // Fallback for very short or domain-specific requests where no standard keyword matched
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

/**
 * Main extraction entry point. Uses AI provider when enabled + consented + configured,
 * verifies every returned quote against the original text, and falls back to the
 * deterministic engine on any failure.
 */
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

        // CRITICAL EVIDENCE RULE:
        // If quote cannot be verified in original text, downgrade to UNCLEAR or SUGGESTED
        if (!verification.evidence.verified) {
          if (status === 'STATED') {
            status = item.exactQuote.trim().length > 0 ? 'UNCLEAR' : 'SUGGESTED';
          }
          ambiguityReason =
            ambiguityReason ??
            verification.evidence.reason ??
            'No verified client quotation supports this item.';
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
