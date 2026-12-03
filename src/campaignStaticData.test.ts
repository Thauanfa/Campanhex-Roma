import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NPCS_LIST,
  PLAYER_NOTE_CHARACTERS,
  SESSION_DAYS,
  normalizeNpcEntries,
  normalizeSessionDays,
  resolveStaticAssetUrl,
} from './campaignStaticData';

test('resolveStaticAssetUrl converts root-relative paths to relative paths for GitHub Pages subpaths', () => {
  assert.equal(
    resolveStaticAssetUrl('/src/assets/images/npc_caio_valerio_1796082487973.jpg'),
    './src/assets/images/npc_caio_valerio_1796082487973.jpg',
  );
  assert.equal(resolveStaticAssetUrl('./src/assets/images/x.jpg'), './src/assets/images/x.jpg');
  assert.equal(resolveStaticAssetUrl('../img/x.jpg'), '../img/x.jpg');
  assert.equal(resolveStaticAssetUrl('https://example.com/img.jpg'), 'https://example.com/img.jpg');
  assert.equal(resolveStaticAssetUrl('data:image/png;base64,abc'), 'data:image/png;base64,abc');
  assert.equal(resolveStaticAssetUrl('assets/portrait.jpg'), './assets/portrait.jpg');
  assert.equal(resolveStaticAssetUrl('   '), '');
});

test('campaignStaticData exports normalized static campaign collections', () => {
  assert.equal(normalizeSessionDays(SESSION_DAYS).length, SESSION_DAYS.length);
  assert.ok(SESSION_DAYS.length >= 1);
  assert.equal(normalizeNpcEntries(NPCS_LIST).length, NPCS_LIST.length);
  assert.equal(PLAYER_NOTE_CHARACTERS.length, 2);
});
