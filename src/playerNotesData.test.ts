import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_NOTE_HTML_LENGTH,
  PLAYER_NOTE_CHARACTERS,
  extractPlainTextPreview,
  getPlayerNoteCharacterById,
  isValidPlayerNoteId,
  normalizeStoredNotesMap,
  sanitizeRichNoteHtml,
} from './playerNotesData';

test('PLAYER_NOTE_CHARACTERS contains Ulrich Baltazar and Aurelia Pazzi', () => {
  assert.equal(PLAYER_NOTE_CHARACTERS.length, 2);
  assert.equal(getPlayerNoteCharacterById('ulrich-baltazar')?.name, 'Ulrich Baltazar');
  assert.equal(getPlayerNoteCharacterById('aurelia-pazzi')?.name, 'Aurelia Pazzi');
});

test('isValidPlayerNoteId enforces slug format and bounds', () => {
  assert.equal(isValidPlayerNoteId('ulrich-baltazar'), true);
  assert.equal(isValidPlayerNoteId('aurelia-pazzi'), true);
  assert.equal(isValidPlayerNoteId(''), false);
  assert.equal(isValidPlayerNoteId('ulrich$baltazar'), false);
  assert.equal(isValidPlayerNoteId('a'.repeat(129)), false);
});

test('sanitizeRichNoteHtml preserves safe headings and inline formatting without attributes', () => {
  const input =
    '<h1 class="x" onclick="alert(1)">Título</h1><h2>Sub</h2><h3>Nota</h3><p>Texto <strong style="color:red">negrito</strong>, <em>itálico</em> e <u>sublinhado</u></p><ul><li>Item 1</li></ul>';
  const sanitized = sanitizeRichNoteHtml(input);
  assert.equal(
    sanitized,
    '<h1>Título</h1><h2>Sub</h2><h3>Nota</h3><p>Texto <strong>negrito</strong>, <em>itálico</em> e <u>sublinhado</u></p><ul><li>Item 1</li></ul>',
  );
});

test('sanitizeRichNoteHtml strips dangerous scripts, iframes, and event-bearing elements', () => {
  const input =
    '<p>Seguro</p><script>alert("xss")</script><img src="x" onerror="alert(1)"><iframe src="https://evil.test"></iframe><style>body{display:none}</style><p>Fim</p>';
  const sanitized = sanitizeRichNoteHtml(input);
  assert.equal(sanitized, '<p>Seguro</p><p>Fim</p>');
});

test('sanitizeRichNoteHtml collapses whitespace-only markup to empty string and enforces max length', () => {
  assert.equal(sanitizeRichNoteHtml('<p><br></p>   '), '');
  const oversized = `<p>${'a'.repeat(MAX_NOTE_HTML_LENGTH + 500)}</p>`;
  assert.equal(sanitizeRichNoteHtml(oversized).length, MAX_NOTE_HTML_LENGTH);
});

test('extractPlainTextPreview extracts clean readable summary text', () => {
  assert.equal(
    extractPlainTextPreview('<h1>Pistas do Senado</h1><p>Encontro às <strong>nove horas</strong>.</p>'),
    'Pistas do Senado Encontro às nove horas.',
  );
  assert.equal(extractPlainTextPreview('<p><br></p>'), '');
});

test('normalizeStoredNotesMap sanitizes records and ignores invalid keys', () => {
  const normalized = normalizeStoredNotesMap({
    'ulrich-baltazar': {
      noteId: 'ulrich-baltazar',
      characterName: 'Ulrich Baltazar',
      contentHtml: '<h2>Diário</h2><script>bad()</script><p>Entrada</p>',
      updatedAt: '2026-12-01T10:00:00.000Z',
    },
    'invalid$key': {
      noteId: 'invalid$key',
      contentHtml: '<p>Ignorar</p>',
    },
  });

  assert.deepEqual(Object.keys(normalized), ['ulrich-baltazar']);
  assert.equal(
    normalized['ulrich-baltazar'].contentHtml,
    '<h2>Diário</h2><p>Entrada</p>',
  );
});
