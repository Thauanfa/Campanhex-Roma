export const NOTE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const MAX_NOTE_HTML_LENGTH = 24000;
export const MAX_CHARACTER_NAME_LENGTH = 120;

export interface PlayerNoteCharacter {
  id: string;
  name: string;
  subtitle: string;
}

export interface StoredPlayerNote {
  noteId: string;
  characterName: string;
  contentHtml: string;
  updatedAt: string;
  updatedByName?: string;
}

export const PLAYER_NOTE_CHARACTERS: PlayerNoteCharacter[] = [
  {
    id: 'ulrich-baltazar',
    name: 'Ulrich Baltazar',
    subtitle: 'Caderno de Campanha',
  },
  {
    id: 'aurelia-pazzi',
    name: 'Aurelia Pazzi',
    subtitle: 'Caderno de Campanha',
  },
];

const ALLOWED_HTML_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'del',
  'ul',
  'ol',
  'li',
  'blockquote',
]);

const STRIP_CONTENT_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'noscript',
  'template',
]);

export function isValidPlayerNoteId(noteId: string): boolean {
  return (
    typeof noteId === 'string' &&
    noteId.length >= 1 &&
    noteId.length <= 128 &&
    NOTE_ID_PATTERN.test(noteId)
  );
}

export function getPlayerNoteCharacterById(
  noteId: string,
): PlayerNoteCharacter | undefined {
  return PLAYER_NOTE_CHARACTERS.find((entry) => entry.id === noteId);
}

function normalizeTagName(rawTag: string): string {
  const lower = rawTag.toLowerCase();
  if (lower === 'div') return 'p';
  return lower;
}

export function sanitizeRichNoteHtml(raw: unknown): string {
  if (typeof raw !== 'string') return '';

  const normalizedInput = raw
    .replace(/\r\n/g, '\n')
    .replace(/<!--[\s\S]*?-->/g, '');

  let result = '';
  let index = 0;
  let hiddenTagDepth = 0;
  let activeHiddenTag = '';

  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^>]*)?\/?>/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(normalizedInput)) !== null) {
    const matchStart = match.index;
    if (hiddenTagDepth === 0 && matchStart > index) {
      result += normalizedInput.slice(index, matchStart);
    }

    const fullMatch = match[0];
    const isClosing = fullMatch.startsWith('</');
    const rawName = match[1].toLowerCase();

    if (STRIP_CONTENT_TAGS.has(rawName)) {
      if (!isClosing && !fullMatch.endsWith('/>')) {
        if (hiddenTagDepth === 0) {
          activeHiddenTag = rawName;
        }
        if (rawName === activeHiddenTag) {
          hiddenTagDepth += 1;
        }
      } else if (isClosing && rawName === activeHiddenTag && hiddenTagDepth > 0) {
        hiddenTagDepth -= 1;
        if (hiddenTagDepth === 0) {
          activeHiddenTag = '';
        }
      }
      index = tagRegex.lastIndex;
      continue;
    }

    if (hiddenTagDepth === 0) {
      const mapped = normalizeTagName(rawName);
      if (ALLOWED_HTML_TAGS.has(mapped)) {
        if (mapped === 'br') {
          if (!isClosing) {
            result += '<br>';
          }
        } else if (isClosing) {
          result += `</${mapped}>`;
        } else {
          result += `<${mapped}>`;
        }
      }
    }

    index = tagRegex.lastIndex;
  }

  if (hiddenTagDepth === 0 && index < normalizedInput.length) {
    result += normalizedInput.slice(index);
  }

  const trimmed = result.trim();
  const plainCheck = extractPlainTextPreview(trimmed);
  if (!plainCheck) {
    return '';
  }

  if (trimmed.length <= MAX_NOTE_HTML_LENGTH) {
    return trimmed;
  }
  return trimmed.slice(0, MAX_NOTE_HTML_LENGTH);
}

export function extractPlainTextPreview(
  rawHtml: unknown,
  maxLength = 140,
): string {
  if (typeof rawHtml !== 'string') return '';
  const withoutTags = rawHtml
    .replace(/<\/(p|h1|h2|h3|li|div|blockquote)>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();

  if (!withoutTags) return '';
  if (withoutTags.length <= maxLength) return withoutTags;
  return `${withoutTags.slice(0, maxLength - 1).trimEnd()}…`;
}

export function normalizeStoredNotesMap(
  raw: unknown,
): Record<string, StoredPlayerNote> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const result: Record<string, StoredPlayerNote> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!isValidPlayerNoteId(key)) continue;
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    const record = value as Record<string, unknown>;
    const charProfile = getPlayerNoteCharacterById(key);
    const characterName =
      typeof record.characterName === 'string' && record.characterName.trim()
        ? record.characterName.trim().slice(0, MAX_CHARACTER_NAME_LENGTH)
        : charProfile?.name || key;
    const contentHtml = sanitizeRichNoteHtml(record.contentHtml);
    const updatedAt =
      typeof record.updatedAt === 'string' && record.updatedAt.trim()
        ? record.updatedAt
        : new Date(0).toISOString();
    result[key] = {
      noteId: key,
      characterName,
      contentHtml,
      updatedAt,
      updatedByName:
        typeof record.updatedByName === 'string' && record.updatedByName.trim()
          ? record.updatedByName.trim().slice(0, MAX_CHARACTER_NAME_LENGTH)
          : undefined,
    };
  }
  return result;
}
