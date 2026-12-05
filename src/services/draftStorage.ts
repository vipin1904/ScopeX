import type { ScopeDraft } from '../types/scope';

const STORAGE_KEY = 'scopex_drafts_v1';

export function loadAllDrafts(): ScopeDraft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function getDraftById(id: string): ScopeDraft | undefined {
  return loadAllDrafts().find((d) => d.id === id);
}

export function saveDraft(draft: ScopeDraft): ScopeDraft {
  const drafts = loadAllDrafts();
  const updated: ScopeDraft = {
    ...draft,
    updatedAt: new Date().toISOString(),
  };
  const index = drafts.findIndex((d) => d.id === updated.id);
  if (index >= 0) {
    drafts[index] = updated;
  } else {
    drafts.unshift(updated);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
  return updated;
}

export function deleteDraft(id: string): void {
  const drafts = loadAllDrafts().filter((d) => d.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
}
