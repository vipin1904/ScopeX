import crypto from 'node:crypto';
import type { MissingDecisionItem, ProjectType, RequirementItem } from '../types/scope.js';

interface ChecklistTemplate {
  title: string;
  category: string;
  whyItMatters: string;
  /** Keywords in clientRequest or requirement titles that indicate this decision was mentioned */
  coveredBy: RegExp;
}

const WEBSITE_CHECKLIST: ChecklistTemplate[] = [
  {
    title: 'Required pages',
    category: 'Pages',
    whyItMatters: 'Defines exact page count, navigation structure, and effort estimate.',
    coveredBy: /\b(home|about|contact|services|blog|pricing|\d+[-\s]?page|pages?)\b/i,
  },
  {
    title: 'User registration and login',
    category: 'Auth',
    whyItMatters: 'Determines whether user accounts, password resets, and session security are needed.',
    coveredBy: /\b(login|sign\s*up|registration|user\s+account|no\s+(?:user\s+)?login)\b/i,
  },
  {
    title: 'Hosting and domain',
    category: 'Deployment',
    whyItMatters: 'Clarifies who pays for and manages the domain name, SSL, and hosting account.',
    coveredBy: /\b(hosting|domain|vercel|netlify|render|aws|hosted\s+on)\b/i,
  },
  {
    title: 'Branding, content, and design references',
    category: 'Content',
    whyItMatters: 'Prevents delays waiting on copywriting, logos, brand colors, and reference designs from the client.',
    coveredBy: /\b(copywriting|content\s+provided|images\s+provided|brand\s+assets|brand\s+guidelines|figma|reference\s+sites?)\b/i,
  },
  {
    title: 'Responsive design',
    category: 'Design',
    whyItMatters: 'Confirms mobile, tablet, and desktop layout breakpoints and testing scope.',
    coveredBy: /\b(responsive|mobile[-\s]friendly|tablet)\b/i,
  },
  {
    title: 'Integrations',
    category: 'Integrations',
    whyItMatters: 'Identifies third-party tools (CRM, email, analytics, maps) that add API work.',
    coveredBy: /\b(integration|analytics|resend|sendgrid|mailchimp|crm|api)\b/i,
  },
  {
    title: 'Maintenance',
    category: 'Support',
    whyItMatters: 'Separates initial launch delivery from ongoing updates and bug-fix support.',
    coveredBy: /\b(maintenance|support\s+plan|retainer|post[-\s]launch)\b/i,
  },
  {
    title: 'Completion criteria',
    category: 'Acceptance',
    whyItMatters: 'Establishes what "done" looks like so final sign-off and payment are clear.',
    coveredBy: /\b(acceptance\s+criteria|sign[-\s]?off|completion\s+criteria|uat)\b/i,
  },
];

const ECOMMERCE_CHECKLIST: ChecklistTemplate[] = [
  {
    title: 'Product catalogue',
    category: 'Catalogue',
    whyItMatters: 'Determines category depth, search, filtering, and how many products must be supported.',
    coveredBy: /\b(catalogue|catalog|product\s+list|categories|sku)\b/i,
  },
  {
    title: 'Product variants',
    category: 'Catalogue',
    whyItMatters: 'Sizes, colors, and pricing tiers significantly change database and UI complexity.',
    coveredBy: /\b(variants?|size|color|options)\b/i,
  },
  {
    title: 'Cart and checkout',
    category: 'Checkout',
    whyItMatters: 'Clarifies guest checkout vs account checkout, coupon codes, and order summary steps.',
    coveredBy: /\b(shopping\s+cart|cart|checkout)\b/i,
  },
  {
    title: 'Payment gateway',
    category: 'Payments',
    whyItMatters: 'Determines gateway integration (Stripe, Razorpay, PayPal), UPI/card support, and test keys.',
    coveredBy: /\b(stripe|razorpay|paypal|square|upi)\b/i,
  },
  {
    title: 'Shipping and delivery',
    category: 'Fulfillment',
    whyItMatters: 'Flat rate, weight-based shipping, or courier APIs directly affect checkout logic.',
    coveredBy: /\b(shipping|delivery|courier|tracking)\b/i,
  },
  {
    title: 'Tax requirements',
    category: 'Compliance',
    whyItMatters: 'GST/VAT/sales tax calculation and invoice generation must be planned before checkout.',
    coveredBy: /\b(tax|gst|vat|invoice)\b/i,
  },
  {
    title: 'Inventory management',
    category: 'Inventory',
    whyItMatters: 'Tracks stock levels, out-of-stock states, and prevents overselling.',
    coveredBy: /\b(inventory|stock\s+level|out\s+of\s+stock)\b/i,
  },
  {
    title: 'Admin permissions',
    category: 'Admin',
    whyItMatters: 'Defines whether only one owner logs in or multiple staff roles need restricted access.',
    coveredBy: /\b(admin\s+permissions|staff\s+roles|rbac|role[-\s]based)\b/i,
  },
  {
    title: 'Refunds and cancellation',
    category: 'Payments',
    whyItMatters: 'Clarifies whether automated refunds or manual order cancellations are required.',
    coveredBy: /\b(refund|cancellation|return\s+policy)\b/i,
  },
  {
    title: 'Product images and descriptions',
    category: 'Content',
    whyItMatters: 'Clarifies who provides product photos, descriptions, and initial catalogue data entry.',
    coveredBy: /\b(product\s+images|product\s+photos|product\s+descriptions|csv\s+import)\b/i,
  },
];

const MOBILE_APP_CHECKLIST: ChecklistTemplate[] = [
  {
    title: 'Android / iOS platform',
    category: 'Platform',
    whyItMatters: 'Decides whether to build for Android, iOS, or cross-platform (React Native / Flutter).',
    coveredBy: /\b(ios\s+and\s+android|android\s+only|ios\s+only|react\s+native|flutter)\b/i,
  },
  {
    title: 'User registration',
    category: 'Auth',
    whyItMatters: 'Defines sign-up method (email, phone OTP, Apple/Google Sign-In) required by app stores.',
    coveredBy: /\b(login|registration|sign\s*up|otp|oauth)\b/i,
  },
  {
    title: 'Core features',
    category: 'Core',
    whyItMatters: 'Lists exact screens and user actions needed for v1 instead of open-ended expectations.',
    coveredBy: /\b(screens?|core\s+features?|user\s+flow)\b/i,
  },
  {
    title: 'Backend requirements',
    category: 'Backend',
    whyItMatters: 'Clarifies whether an API, database, and cloud storage need to be built from scratch.',
    coveredBy: /\b(backend|api|database|firebase|supabase)\b/i,
  },
  {
    title: 'Notifications',
    category: 'Engagement',
    whyItMatters: 'Push notifications require FCM/APNs setup and backend triggers.',
    coveredBy: /\b(push\s+notifications?|fcm|apns|alerts)\b/i,
  },
  {
    title: 'Device permissions',
    category: 'Platform',
    whyItMatters: 'Camera, location, or storage permissions require store review justification.',
    coveredBy: /\b(camera|location|gps|microphone|permissions)\b/i,
  },
  {
    title: 'Payment method',
    category: 'Payments',
    whyItMatters: 'Clarifies whether in-app payments (UPI, cards, wallets) or cash-on-delivery are required.',
    coveredBy: /\b(stripe|razorpay|paypal|upi|card\s+payments?|payment\s+method|in-app\s+purchase)\b/i,
  },
  {
    title: 'App publishing',
    category: 'Deployment',
    whyItMatters: 'Google Play and Apple App Store developer accounts, fees, and review times must be planned.',
    coveredBy: /\b(app\s+store|play\s+store|publishing|testflight)\b/i,
  },
  {
    title: 'Maintenance',
    category: 'Support',
    whyItMatters: 'Covers OS updates, crash monitoring, and post-launch fixes.',
    coveredBy: /\b(maintenance|support|post[-\s]launch)\b/i,
  },
];

const GENERAL_SOFTWARE_CHECKLIST: ChecklistTemplate[] = [
  {
    title: 'Users and roles',
    category: 'Auth',
    whyItMatters: 'Defines who uses the system and what permissions each role has.',
    coveredBy: /\b(roles?|permissions?|admin|user\s+types?|rbac)\b/i,
  },
  {
    title: 'Main functionality',
    category: 'Core',
    whyItMatters: 'Clarifies the primary workflows the software must automate or support.',
    coveredBy: /\b(workflow|main\s+feature|crud|dashboard)\b/i,
  },
  {
    title: 'Data requirements',
    category: 'Data',
    whyItMatters: 'Identifies what records, exports, backups, or retention rules are needed.',
    coveredBy: /\b(database|data\s+model|export|csv|backup)\b/i,
  },
  {
    title: 'Integrations',
    category: 'Integrations',
    whyItMatters: 'External APIs, webhooks, or legacy imports often drive hidden complexity.',
    coveredBy: /\b(api|webhook|integration|third[-\s]party)\b/i,
  },
  {
    title: 'Security',
    category: 'Security',
    whyItMatters: 'Clarifies authentication, encryption, audit logs, and compliance expectations.',
    coveredBy: /\b(security|encryption|audit\s+log|2fa|sso|gdpr)\b/i,
  },
  {
    title: 'Deployment',
    category: 'Deployment',
    whyItMatters: 'Determines cloud hosting, on-premise setup, or CI/CD requirements.',
    coveredBy: /\b(deploy|hosting|cloud|docker|aws|vercel|render)\b/i,
  },
  {
    title: 'Testing',
    category: 'QA',
    whyItMatters: 'Sets expectations for automated tests, staging environment, and bug-fix window.',
    coveredBy: /\b(testing|qa|staging|unit\s+test)\b/i,
  },
  {
    title: 'Acceptance criteria',
    category: 'Acceptance',
    whyItMatters: 'Defines objective checks to approve project completion.',
    coveredBy: /\b(acceptance\s+criteria|sign[-\s]?off|definition\s+of\s+done)\b/i,
  },
];

const OTHER_FALLBACK_CHECKLIST: ChecklistTemplate[] = [
  {
    title: 'Primary goal and target users',
    category: 'Core',
    whyItMatters: 'Clarifies who will use the solution and the main problem it solves.',
    coveredBy: /\b(target\s+users?|audience|customers?|employees?)\b/i,
  },
  {
    title: 'Core features and scope boundaries',
    category: 'Core',
    whyItMatters: 'Prevents scope creep by separating must-have v1 features from future ideas.',
    coveredBy: /\b(mvp|v1|must[-\s]have|out\s+of\s+scope)\b/i,
  },
  {
    title: 'Design and branding expectations',
    category: 'Design',
    whyItMatters: 'Clarifies whether wireframes, brand guidelines, or templates will be used.',
    coveredBy: /\b(figma|wireframe|brand\s+guidelines|logo)\b/i,
  },
  {
    title: 'Timeline and milestones',
    category: 'Timeline',
    whyItMatters: 'Sets realistic delivery dates and review checkpoints.',
    coveredBy: /\b(\d{4}-\d{2}-\d{2}|milestone|launch\s+date)\b/i,
  },
  {
    title: 'Hosting, deployment, and handover',
    category: 'Deployment',
    whyItMatters: 'Clarifies where the project will run and how source code/access is handed over.',
    coveredBy: /\b(hosting|deploy|handover|github|domain)\b/i,
  },
  {
    title: 'Acceptance criteria',
    category: 'Acceptance',
    whyItMatters: 'Establishes clear sign-off conditions before final delivery.',
    coveredBy: /\b(acceptance\s+criteria|sign[-\s]?off|completion\s+criteria)\b/i,
  },
];

function getChecklistForType(projectType: ProjectType): ChecklistTemplate[] {
  switch (projectType) {
    case 'website':
      return WEBSITE_CHECKLIST;
    case 'ecommerce':
      return ECOMMERCE_CHECKLIST;
    case 'mobile_app':
      return MOBILE_APP_CHECKLIST;
    case 'general_software':
      return GENERAL_SOFTWARE_CHECKLIST;
    case 'other':
    default:
      return OTHER_FALLBACK_CHECKLIST;
  }
}

/**
 * Deterministically identifies unmentioned project decisions for the given project type.
 * Never invents client quotes or claims the client requested these items.
 */
export function analyzeMissingDecisions(
  clientRequest: string,
  projectType: ProjectType,
  _extractedRequirements: RequirementItem[]
): MissingDecisionItem[] {
  const checklist = getChecklistForType(projectType);
  const missing: MissingDecisionItem[] = [];

  for (const item of checklist) {
    if (!item.coveredBy.test(clientRequest)) {
      missing.push({
        id: `miss_${crypto.randomUUID().slice(0, 8)}`,
        title: item.title,
        category: item.category,
        whyItMatters: item.whyItMatters,
        status: 'MISSING',
      });
    }
  }

  return missing;
}
