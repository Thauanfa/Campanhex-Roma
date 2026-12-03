export { SESSION_DAYS, normalizeSessionDays } from './sessionsData';
export { NPCS_LIST, normalizeNpcEntries } from './npcsData';
export { PLAYER_NOTE_CHARACTERS } from './playerNotesData';
export { renderRichContentHtml } from './richContent';

export function resolveStaticAssetUrl(rawPath: string): string {
  const trimmed = typeof rawPath === 'string' ? rawPath.trim() : '';
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:|\.?\.\/)/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `.${trimmed}`;
  }
  return `./${trimmed}`;
}
