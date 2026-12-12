import type {
  ClientApprovalDecision,
  DeliverableItem,
  DefinitionOfDoneItem,
  MissingDecisionItem,
  ProjectType,
  RequirementChangeRecord,
  RequirementItem,
  ScopeDraft,
} from '../types/scope';

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
const OWNER_SECRETS_KEY = 'scopex_owner_secrets_v1';

async function fetchWithTimeout(
  url: string,
  init?: RequestInit,
  timeoutMs = 20000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(
        'The server took too long to respond (free hosting may be waking up). Please try again.'
      );
    }
    throw new Error(
      'Unable to reach the ScopeX server. Please check your connection and try again.'
    );
  } finally {
    clearTimeout(timer);
  }
}

function saveOwnerSecret(shareId: string, secret: string): void {
  try {
    const raw = localStorage.getItem(OWNER_SECRETS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[shareId] = secret;
    localStorage.setItem(OWNER_SECRETS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota issues
  }
}

function getOwnerSecret(shareId: string): string | undefined {
  try {
    const raw = localStorage.getItem(OWNER_SECRETS_KEY);
    if (!raw) return undefined;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[shareId];
  } catch {
    return undefined;
  }
}

export interface AnalyzePayload {
  clientRequest: string;
  projectType: ProjectType;
  consentGiven: boolean;
  useAI: boolean;
}

export async function analyzeClientRequest(payload: AnalyzePayload): Promise<ScopeDraft> {
  const response = await fetchWithTimeout(
    `${API_BASE}/api/analyze`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    55000
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error ?? `Analysis failed (HTTP ${response.status}). Please try again.`
    );
  }

  const now = new Date().toISOString();
  const firstLine = payload.clientRequest.trim().split(/[.!?\n]/)[0]?.trim() ?? 'Untitled Scope';
  const title = firstLine.length > 52 ? `${firstLine.slice(0, 49)}...` : firstLine;

  return {
    ...data,
    title,
    scopeVersion: 1,
    changeHistory: [],
    definitionOfDone: [],
    assumptions: [],
    exclusions: [],
    updatedAt: now,
  };
}

export async function analyzeRequirementChangeAPI(payload: {
  previous: RequirementItem;
  updated: RequirementItem;
  allRequirements: RequirementItem[];
  deliverables: DeliverableItem[];
  missingDecisions: MissingDecisionItem[];
  definitionOfDone: DefinitionOfDoneItem[];
}): Promise<RequirementChangeRecord> {
  const response = await fetch(`${API_BASE}/api/impact-analysis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? 'Failed to run change-impact analysis.');
  }
  return data;
}

export async function generateDoDCriteriaAPI(
  requirements: RequirementItem[],
  existing: DefinitionOfDoneItem[]
): Promise<DefinitionOfDoneItem[]> {
  const response = await fetch(`${API_BASE}/api/dod/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requirements, existing }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? 'Failed to generate Definition of Done criteria.');
  }
  return data.criteria;
}

export interface ClientPortalView {
  shareId: string;
  snapshot: {
    projectTitle: string;
    projectType: ProjectType;
    scopeVersion: number;
    originalRequest: string;
    overview: string;
    confirmedRequirements: Array<{
      id: string;
      title: string;
      interpretation: string;
      exactQuote: string;
    }>;
    unresolvedRequirements: Array<{
      id: string;
      title: string;
      interpretation: string;
      status: string;
    }>;
    deliverables: Array<{ id: string; title: string; label: string }>;
    assumptions: string[];
    exclusions: string[];
    definitionOfDone: Array<{
      id: string;
      requirementTitle: string;
      criterion: string;
      approvalStatus: 'SUGGESTED' | 'APPROVED';
    }>;
    openQuestions: Array<{ id: string; question: string; priority: string }>;
  };
  createdAt: string;
  expiresAt: string;
  revoked: boolean;
  expired: boolean;
  outdated: boolean;
  decision: ClientApprovalDecision;
  clientName?: string;
  clientComment?: string;
  respondedAt?: string;
  approvedVersion?: number;
  latestScopeVersion: number;
}

export async function createClientApprovalLinkAPI(
  draft: ScopeDraft,
  expiresInDays = 7
): Promise<{
  shareId: string;
  shareUrl: string;
  createdAt: string;
  expiresAt: string;
  scopeVersion: number;
}> {
  const scopeVersion = draft.scopeVersion ?? 1;
  const confirmedRequirements = draft.requirements
    .filter(
      (r) =>
        r.approvalStatus !== 'REJECTED' &&
        (r.approvalStatus === 'APPROVED' || r.status === 'STATED')
    )
    .map((r) => ({
      id: r.id,
      title: r.title,
      interpretation: r.interpretation,
      exactQuote: r.exactQuote,
    }));

  const unresolvedRequirements = draft.requirements
    .filter((r) => r.status === 'UNCLEAR' && r.approvalStatus !== 'REJECTED')
    .map((r) => ({
      id: r.id,
      title: r.title,
      interpretation: r.interpretation,
      status: r.status,
    }));

  const snapshot = {
    projectTitle: draft.title,
    projectType: draft.projectType,
    scopeVersion,
    originalRequest: draft.originalRequest,
    overview: `Scope review for "${draft.title}" (Version ${scopeVersion}). Confirmed items are separated from unresolved items requiring clarification.`,
    confirmedRequirements,
    unresolvedRequirements,
    deliverables: draft.deliverables.map((d) => ({
      id: d.id,
      title: d.title,
      label: d.label,
    })),
    assumptions: draft.assumptions ?? [
      'Client will provide brand assets, content, and third-party account access before build begins.',
    ],
    exclusions: draft.exclusions ?? [
      'Unapproved suggestions and unresolved items are excluded until confirmed.',
    ],
    definitionOfDone: (draft.definitionOfDone ?? []).map((d) => ({
      id: d.id,
      requirementTitle: d.requirementTitle,
      criterion: d.criterion,
      approvalStatus: d.approvalStatus,
    })),
    openQuestions: draft.questions.map((q) => ({
      id: q.id,
      question: q.question,
      priority: q.priority,
    })),
  };

  const response = await fetch(`${API_BASE}/api/approvals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresInDays, snapshot }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? 'Failed to create client approval link.');
  }

  saveOwnerSecret(data.shareId, data.ownerSecret);
  const shareUrl = `${window.location.origin}/approve/${data.token}`;

  return {
    shareId: data.shareId,
    shareUrl,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
    scopeVersion: data.scopeVersion,
  };
}

export async function fetchClientApprovalViewAPI(
  token: string
): Promise<ClientPortalView> {
  const response = await fetch(
    `${API_BASE}/api/approvals/view/${encodeURIComponent(token)}`
  );
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? 'Unable to load approval link.');
  }
  return data;
}

export async function submitClientApprovalDecisionAPI(
  token: string,
  payload: {
    decision: 'APPROVED' | 'CHANGES_REQUESTED';
    clientName: string;
    clientComment?: string;
  }
): Promise<ClientPortalView> {
  const response = await fetch(
    `${API_BASE}/api/approvals/view/${encodeURIComponent(token)}/respond`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  );
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? 'Failed to submit decision.');
  }
  return data;
}

export async function fetchDeveloperApprovalStatusAPI(
  shareId: string
): Promise<ClientPortalView> {
  const secret = getOwnerSecret(shareId);
  const response = await fetch(
    `${API_BASE}/api/approvals/${encodeURIComponent(shareId)}/status`,
    {
      headers: secret ? { 'x-owner-secret': secret } : {},
    }
  );
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? 'Could not refresh approval status.');
  }
  return data;
}

export async function revokeClientApprovalLinkAPI(
  shareId: string
): Promise<ClientPortalView> {
  const secret = getOwnerSecret(shareId);
  const response = await fetch(
    `${API_BASE}/api/approvals/${encodeURIComponent(shareId)}/revoke`,
    {
      method: 'POST',
      headers: secret ? { 'x-owner-secret': secret } : {},
    }
  );
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? 'Could not revoke approval link.');
  }
  return data;
}

export async function notifyScopeUpdatedAPI(
  shareId: string,
  scopeVersion: number
): Promise<void> {
  await fetch(
    `${API_BASE}/api/approvals/${encodeURIComponent(shareId)}/outdate`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scopeVersion }),
    }
  ).catch(() => {
    // Non-blocking if backend is offline
  });
}
