export const COMPLETED_QUIZ_SETS_KEY = 'completed_quiz_sets';

export type CompletedQuizSetEntry = {
  documentId: number;
  subjectId: number;
  sessionId: number;
  completedAt: string;
};

function parseEntries(raw: string | null): CompletedQuizSetEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CompletedQuizSetEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CompletedQuizSetEntry).documentId === 'number' &&
        typeof (item as CompletedQuizSetEntry).subjectId === 'number' &&
        typeof (item as CompletedQuizSetEntry).sessionId === 'number'
    );
  } catch {
    return [];
  }
}

export function readCompletedQuizSets(): CompletedQuizSetEntry[] {
  if (typeof window === 'undefined') return [];
  return parseEntries(localStorage.getItem(COMPLETED_QUIZ_SETS_KEY));
}

export function markQuizSetCompleted(entry: {
  documentId: number;
  subjectId: number;
  sessionId: number;
}): void {
  if (typeof window === 'undefined') return;

  const completedAt = new Date().toISOString();
  const list = readCompletedQuizSets();
  const idx = list.findIndex(
    (e) =>
      e.documentId === entry.documentId && e.subjectId === entry.subjectId
  );

  const next: CompletedQuizSetEntry = {
    documentId: entry.documentId,
    subjectId: entry.subjectId,
    sessionId: entry.sessionId,
    completedAt,
  };

  if (idx >= 0) {
    list[idx] = next;
  } else {
    list.push(next);
  }

  localStorage.setItem(COMPLETED_QUIZ_SETS_KEY, JSON.stringify(list));
}

export function isQuizSetCompleted(
  documentId: number,
  subjectId: number
): boolean {
  return readCompletedQuizSets().some(
    (e) => e.documentId === documentId && e.subjectId === subjectId
  );
}
