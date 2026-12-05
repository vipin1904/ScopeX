import crypto from 'node:crypto';
import type {
  DeliverableItem,
  DeliverableLabel,
  ProjectType,
  RequirementItem,
} from '../types/scope.js';

interface DeliverableTemplate {
  title: string;
  matchPattern?: RegExp;
}

const ECOMMERCE_DELIVERABLES: DeliverableTemplate[] = [
  { title: 'Home page', matchPattern: /e-?commerce|website|modern\s+design/i },
  { title: 'Product listing page', matchPattern: /e-?commerce|catalogue|product/i },
  { title: 'Product details page', matchPattern: /e-?commerce|product/i },
  { title: 'Shopping cart', matchPattern: /e-?commerce|cart/i },
  { title: 'Checkout flow', matchPattern: /e-?commerce|checkout|payment/i },
  { title: 'Payment integration', matchPattern: /payment|stripe|razorpay|paypal|upi/i },
  { title: 'Admin dashboard', matchPattern: /admin/i },
  { title: 'Product management (CRUD)', matchPattern: /admin|product/i },
  { title: 'Order management', matchPattern: /admin|order/i },
  { title: 'Testing & QA' },
  { title: 'Deployment & launch' },
];

const WEBSITE_DELIVERABLES: DeliverableTemplate[] = [
  { title: 'Home page', matchPattern: /website|home|design/i },
  { title: 'Core content pages (About, Services, etc.)', matchPattern: /website|page/i },
  { title: 'Contact / inquiry form', matchPattern: /contact|form/i },
  { title: 'Responsive mobile & tablet layout', matchPattern: /responsive|modern\s+design/i },
  { title: 'Testing & cross-browser QA' },
  { title: 'Deployment & domain setup', matchPattern: /host|deploy|vercel|netlify/i },
];

const MOBILE_APP_DELIVERABLES: DeliverableTemplate[] = [
  { title: 'Core mobile app screens & navigation', matchPattern: /mobile|app/i },
  { title: 'User authentication flow', matchPattern: /login|auth|registration/i },
  { title: 'Backend API & database setup', matchPattern: /backend|api|database/i },
  { title: 'Push notifications setup', matchPattern: /notification/i },
  { title: 'Device testing (Android / iOS)' },
  { title: 'App store build & submission', matchPattern: /store|publish/i },
];

const GENERAL_DELIVERABLES: DeliverableTemplate[] = [
  { title: 'Core application interface', matchPattern: /dashboard|app|software|tool/i },
  { title: 'User roles & authentication', matchPattern: /login|auth|admin|role/i },
  { title: 'Data storage & API endpoints', matchPattern: /data|database|api/i },
  { title: 'Automated & manual testing' },
  { title: 'Deployment & handover documentation', matchPattern: /deploy|host/i },
];

export function buildDeliverablesChecklist(
  clientRequest: string,
  projectType: ProjectType,
  requirements: RequirementItem[]
): DeliverableItem[] {
  let templates: DeliverableTemplate[];
  switch (projectType) {
    case 'ecommerce':
      templates = ECOMMERCE_DELIVERABLES;
      break;
    case 'website':
      templates = WEBSITE_DELIVERABLES;
      break;
    case 'mobile_app':
      templates = MOBILE_APP_DELIVERABLES;
      break;
    default:
      templates = GENERAL_DELIVERABLES;
  }

  return templates.map((tpl) => {
    let label: DeliverableLabel = 'To be confirmed';
    let relatedRequirementId: string | undefined;

    if (tpl.matchPattern) {
      const matchedReq = requirements.find(
        (r) =>
          r.evidence.verified &&
          (tpl.matchPattern!.test(r.exactQuote) || tpl.matchPattern!.test(r.title))
      );

      if (matchedReq) {
        label =
          matchedReq.status === 'STATED'
            ? 'Supported by client request'
            : 'To be confirmed';
        relatedRequirementId = matchedReq.id;
      } else if (tpl.matchPattern.test(clientRequest)) {
        label = 'To be confirmed';
      } else {
        label = 'Suggested';
      }
    } else {
      label = 'Suggested';
    }

    return {
      id: `del_${crypto.randomUUID().slice(0, 8)}`,
      title: tpl.title,
      label,
      completed: false,
      relatedRequirementId,
    };
  });
}
