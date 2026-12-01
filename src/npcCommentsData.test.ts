import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_NPC_COMMENT_LENGTH,
  isValidNpcCommentId,
  normalizeStoredCommentsMap,
  sanitizeAuthorName,
  sanitizeNpcCommentContent,
} from './npcCommentsData';

test('isValidNpcCommentId enforces slug pattern and bounds matching Firestore rules', () => {
  assert.equal(isValidNpcCommentId('caio-valerio'), true);
  assert.equal(isValidNpcCommentId('npc_01'), true);
  assert.equal(isValidNpcCommentId(''), false);
  assert.equal(isValidNpcCommentId('caio$valerio'), false);
  assert.equal(isValidNpcCommentId('a'.repeat(129)), false);
});

test('sanitizeNpcCommentContent normalizes line endings and enforces MAX_NPC_COMMENT_LENGTH', () => {
  assert.equal(sanitizeNpcCommentContent('Linha 1\r\nLinha 2'), 'Linha 1\nLinha 2');
  assert.equal(sanitizeNpcCommentContent(null), '');
  const oversized = 'x'.repeat(MAX_NPC_COMMENT_LENGTH + 250);
  assert.equal(sanitizeNpcCommentContent(oversized).length, MAX_NPC_COMMENT_LENGTH);
});

test('sanitizeAuthorName falls back cleanly and truncates long names', () => {
  assert.equal(sanitizeAuthorName('   '), 'Participante');
  assert.equal(sanitizeAuthorName('Ana'), 'Ana');
  assert.equal(sanitizeAuthorName('a'.repeat(200)).length, 120);
});

test('normalizeStoredCommentsMap filters invalid keys and keeps valid stored records', () => {
  const normalized = normalizeStoredCommentsMap({
    'caio-valerio': {
      npcId: 'caio-valerio',
      content: 'Observação sobre o senador.',
      updatedAt: '2026-11-30T12:00:00.000Z',
      updatedByName: 'Mestre',
    },
    'invalid$id': {
      npcId: 'invalid$id',
      content: 'Ignorado',
    },
  });

  assert.deepEqual(Object.keys(normalized), ['caio-valerio']);
  assert.equal(normalized['caio-valerio'].content, 'Observação sobre o senador.');
  assert.equal(normalized['caio-valerio'].updatedByName, 'Mestre');
});
