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

export interface ClientScopeSnapshot {
  projectTitle: string;
  projectType: ProjectType;
  scopeVersion: number;
  originalRequest: string;
  overview: string;
  confirmedRequirements: Array<{ id: string; title: string; interpretation: string; exactQuote: string }>;
  unresolvedRequirements: Array<{ id: string; title: string; interpretation: string; status: RequirementStatus }>;
  deliverables: Array<{ id: string; title: string; label: DeliverableLabel }>;
  assumptions: string[];
  exclusions: string[];
  definitionOfDone: Array<{ id: string; requirementTitle: string; criterion: string; approvalStatus: DoDApproval }>;
  openQuestions: Array<{ id: string; question: string; priority: QuestionPriority }>;
}

export interface AnalysisResult {
  id: string;
  projectType: ProjectType;
  originalRequest: string;
  engineUsed: 'ai' | 'deterministic';
  fallbackNotice?: string;
  warnings: string[];
  ambiguityFindings: AmbiguityFinding[];
  requirements: RequirementItem[];
  missingDecisions: MissingDecisionItem[];
  questions: ClientQuestionItem[];
  deliverables: DeliverableItem[];
  createdAt: string;
}
