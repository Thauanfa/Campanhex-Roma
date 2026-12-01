export const NPC_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const MAX_NPC_COMMENT_LENGTH = 8000;
export const MAX_AUTHOR_NAME_LENGTH = 120;

export interface StoredNpcComment {
  npcId: string;
  content: string;
  updatedAt: string;
  updatedByName?: string;
}

export function isValidNpcCommentId(npcId: string): boolean {
  return (
    typeof npcId === 'string' &&
    npcId.length >= 1 &&
    npcId.length <= 128 &&
    NPC_ID_PATTERN.test(npcId)
  );
}

export function sanitizeNpcCommentContent(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const normalized = raw.replace(/\r\n/g, '\n');
  if (normalized.length <= MAX_NPC_COMMENT_LENGTH) {
    return normalized;
  }
  return normalized.slice(0, MAX_NPC_COMMENT_LENGTH);
}

export function sanitizeAuthorName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Participante';
  const trimmed = raw.trim();
  if (!trimmed) return 'Participante';
  return trimmed.slice(0, MAX_AUTHOR_NAME_LENGTH);
}

export function normalizeStoredCommentsMap(
  raw: unknown,
): Record<string, StoredNpcComment> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const result: Record<string, StoredNpcComment> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!isValidNpcCommentId(key)) continue;
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    const record = value as Record<string, unknown>;
    const content = sanitizeNpcCommentContent(record.content);
    const updatedAt =
      typeof record.updatedAt === 'string' && record.updatedAt.trim()
        ? record.updatedAt
        : new Date(0).toISOString();
    const entry: StoredNpcComment = {
      npcId: key,
      content,
      updatedAt,
    };
    if (typeof record.updatedByName === 'string' && record.updatedByName.trim()) {
      entry.updatedByName = sanitizeAuthorName(record.updatedByName);
    }
    result[key] = entry;
  }
  return result;
}
