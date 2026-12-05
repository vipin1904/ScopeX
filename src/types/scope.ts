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

export interface ScopeDraft {
  id: string;
  title: string;
  projectType: ProjectType;
  originalRequest: string;
  engineUsed: 'ai' | 'deterministic';
  fallbackNotice?: string;
  warnings: string[];
  requirements: RequirementItem[];
  missingDecisions: MissingDecisionItem[];
  questions: ClientQuestionItem[];
  deliverables: DeliverableItem[];
  customBriefMarkdown?: string;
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

export const SAMPLE_CLIENT_REQUEST =
  'I need an e-commerce website with a modern design, online payment and admin panel. Please complete it next week.';
