export type ProjectType =
  | 'website'
  | 'ecommerce'
  | 'mobile_app'
  | 'general_software'
  | 'other';

export type RequirementStatus = 'STATED' | 'UNCLEAR' | 'MISSING' | 'SUGGESTED';

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface EvidenceVerification {
  verified: boolean;
  matchType: 'exact' | 'normalized' | 'none';
  reason?: string;
  startIndex?: number;
  endIndex?: number;
}

export interface RequirementItem {
  id: string;
  title: string;
  exactQuote: string;
  interpretation: string;
  status: RequirementStatus;
  approvalStatus: ApprovalStatus;
  humanEdited: boolean;
  ambiguityReason?: string;
  relatedMissingDecisionId?: string;
  evidence: EvidenceVerification;
  category?: string;
  relatedIds?: string[];
}

export type AmbiguityKind =
  | 'vague_word'
  | 'ambiguous_requirement'
  | 'possible_conflict'
  | 'relative_date'
  | 'incomplete_spec';

export interface AmbiguityFinding {
  id: string;
  kind: AmbiguityKind;
  phrase: string;
  startIndex: number;
  endIndex: number;
  explanation: string;
  suggestedQuestion: string;
  priority: QuestionPriority;
}

export interface MissingDecisionItem {
  id: string;
  title: string;
  category: string;
  whyItMatters: string;
  status: 'MISSING' | 'ADDRESSED' | 'DISMISSED';
  convertedRequirementId?: string;
}

export type QuestionPriority = 'High' | 'Medium' | 'Low';

export interface ClientQuestionItem {
  id: string;
  question: string;
  relatedRequirement: string;
  relatedRequirementId?: string;
  whyItMatters: string;
  priority: QuestionPriority;
}

export type DeliverableLabel =
  | 'Supported by client request'
  | 'Suggested'
  | 'To be confirmed';

export interface DeliverableItem {
  id: string;
  title: string;
  label: DeliverableLabel;
  completed: boolean;
  relatedRequirementId?: string;
}

/* ---------------- Round 3 Types ---------------- */

export type ImpactSeverity =
  | 'Direct impact'
  | 'Possible impact — review required'
  | 'No identified impact';

export type ImpactCategory =
  | 'Functional requirement'
  | 'Technical requirement'
  | 'Integration'
  | 'Deliverable'
  | 'Client decision'
  | 'Definition of Done';

export type ImpactDecision = 'pending' | 'accepted' | 'dismissed' | 'investigating';

export interface ImpactItem {
  id: string;
  targetId?: string;
  targetTitle: string;
  category: ImpactCategory;
  severity: ImpactSeverity;
  reason: string;
  decision: ImpactDecision;
}

export interface RequirementChangeRecord {
  id: string;
  requirementId: string;
  requirementTitle: string;
  previousTitle: string;
  previousInterpretation: string;
  previousStatus: RequirementStatus;
  newTitle: string;
  newInterpretation: string;
  newStatus: RequirementStatus;
  changedAt: string;
  impacts: ImpactItem[];
}

export type DoDStatus = 'pending' | 'completed';
export type DoDApproval = 'SUGGESTED' | 'APPROVED';

export interface DefinitionOfDoneItem {
  id: string;
  requirementId: string;
  requirementTitle: string;
  criterion: string;
  status: DoDStatus;
  approvalStatus: DoDApproval;
  humanEdited: boolean;
}

export type ClientApprovalDecision = 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';

export interface ClientApprovalLinkInfo {
  shareId: string;
  shareUrl: string;
  scopeVersion: number;
  createdAt: string;
  expiresAt: string;
  revoked: boolean;
  decision: ClientApprovalDecision;
  clientName?: string;
  clientComment?: string;
  respondedAt?: string;
  approvedVersion?: number;
}

export interface ScopeDraft {
  id: string;
  title: string;
  projectType: ProjectType;
  originalRequest: string;
  engineUsed: 'ai' | 'deterministic';
  fallbackNotice?: string;
  warnings: string[];
  ambiguityFindings?: AmbiguityFinding[];
  requirements: RequirementItem[];
  missingDecisions: MissingDecisionItem[];
  questions: ClientQuestionItem[];
  deliverables: DeliverableItem[];
  customBriefMarkdown?: string;
  /* Round 3 state */
  scopeVersion?: number;
  changeHistory?: RequirementChangeRecord[];
  definitionOfDone?: DefinitionOfDoneItem[];
  assumptions?: string[];
  exclusions?: string[];
  clientName?: string;
  developerName?: string;
  clientApproval?: ClientApprovalLinkInfo;
  createdAt: string;
  updatedAt: string;
}

export const PROJECT_TYPE_OPTIONS: Array<{ value: ProjectType; label: string }> = [
  { value: 'website', label: 'Website' },
  { value: 'ecommerce', label: 'E-commerce website' },
  { value: 'mobile_app', label: 'Mobile application' },
  { value: 'general_software', label: 'General software project' },
  { value: 'other', label: 'Other' },
];

export interface DemoScenario {
  id: string;
  label: string;
  projectType: ProjectType;
  text: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'ecommerce',
    label: 'Sample 1: E-commerce Website',
    projectType: 'ecommerce',
    text: 'I want an online clothing store with a modern design. Customers should be able to browse products, purchase online and track their orders. I also need an admin panel. Please finish it within two weeks.',
  },
  {
    id: 'mobile_app',
    label: 'Sample 2: Mobile Application',
    projectType: 'mobile_app',
    text: 'I need a food delivery application like popular food delivery apps. Users should order food and restaurants should manage their orders. The app should work smoothly.',
  },
  {
    id: 'business_website',
    label: 'Sample 3: Business Website',
    projectType: 'website',
    text: 'Create a professional website for my consultancy. I need information about services, contact details and a way for customers to contact us. Make it look premium.',
  },
];

export const SAMPLE_CLIENT_REQUEST = DEMO_SCENARIOS[0].text;
