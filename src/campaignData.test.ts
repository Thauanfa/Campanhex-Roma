import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPAIGN_NPCS,
  CAMPAIGN_SESSIONS,
  LORE_CODICES,
  filterNpcsByFaction,
  filterSessionsByStatus,
  getLoreById,
} from './campaignData';

test('filterSessionsByStatus filters sessions accurately', () => {
  assert.equal(filterSessionsByStatus(CAMPAIGN_SESSIONS, 'Todas').length, 3);
  assert.equal(filterSessionsByStatus(CAMPAIGN_SESSIONS, 'Concluída').length, 2);
  assert.equal(filterSessionsByStatus(CAMPAIGN_SESSIONS, 'Em Curso').length, 1);
});

test('filterNpcsByFaction filters NPCs by faction', () => {
  assert.equal(filterNpcsByFaction(CAMPAIGN_NPCS, 'Todos').length, 4);
  assert.equal(filterNpcsByFaction(CAMPAIGN_NPCS, 'Senado').length, 2);
  assert.equal(filterNpcsByFaction(CAMPAIGN_NPCS, 'Legião').length, 1);
  assert.equal(filterNpcsByFaction(CAMPAIGN_NPCS, 'Culto').length, 1);
});

test('getLoreById returns requested codex or falls back to first', () => {
  assert.equal(getLoreById(LORE_CODICES, 'legioes').romanNumeral, 'II');
  assert.equal(getLoreById(LORE_CODICES, 'inexistente').id, 'imperio');
});
