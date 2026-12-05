import type { ProjectType, ScopeDraft } from '../types/scope';

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export interface AnalyzePayload {
  clientRequest: string;
  projectType: ProjectType;
  consentGiven: boolean;
  useAI: boolean;
}

export async function analyzeClientRequest(payload: AnalyzePayload): Promise<ScopeDraft> {
  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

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
    updatedAt: now,
  };
}
