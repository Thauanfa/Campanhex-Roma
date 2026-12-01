import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NPCS_LIST,
  computePartyRelationship,
  getAdjacentNpc,
  getNpcById,
  normalizeNpcEntries,
  normalizeStance,
  stanceToScore,
} from './npcsData';

test('NPCS_LIST normalizes cleanly with all 6 Roman NPCs and portraits', () => {
  const npcs = normalizeNpcEntries(NPCS_LIST);
  assert.equal(npcs.length, 6);
  for (const npc of npcs) {
    assert.ok(npc.id.length > 0);
    assert.ok(npc.name.length > 0);
    assert.ok(npc.image.startsWith('/src/assets/images/'));
    assert.ok(npc.description.length >= 3);
  }
});

test('stanceToScore and normalizeStance handle variations accurately', () => {
  assert.equal(normalizeStance('amigavel'), 'Amigável');
  assert.equal(normalizeStance('Hostil'), 'Hostil');
  assert.equal(normalizeStance('desconhecido'), 'Neutra');
  assert.equal(stanceToScore('Amigável'), 1);
  assert.equal(stanceToScore('Neutra'), 0);
  assert.equal(stanceToScore('Hostil'), -1);
});

test('computePartyRelationship averages the three player stances accurately', () => {
  assert.equal(
    computePartyRelationship({
      player1: 'Amigável',
      player2: 'Amigável',
      player3: 'Neutra',
    }),
    'Amigável',
  );

  assert.equal(
    computePartyRelationship({
      player1: 'Amigável',
      player2: 'Neutra',
      player3: 'Hostil',
    }),
    'Neutra',
  );

  assert.equal(
    computePartyRelationship({
      player1: 'Neutra',
      player2: 'Neutra',
      player3: 'Amigável',
    }),
    'Neutra',
  );

  assert.equal(
    computePartyRelationship({
      player1: 'Hostil',
      player2: 'Hostil',
      player3: 'Neutra',
    }),
    'Hostil',
  );
});

test('normalizeNpcEntries generates slug id and splits string descriptions automatically', () => {
  const normalized = normalizeNpcEntries([
    {
      name: 'Tibério Cláudio',
      image: '/src/assets/images/npc_caio_valerio_1796082487973.jpg',
      relationships: { player1: 'Amigável', player2: 'Amigável', player3: 'Amigável' },
      description: 'Primeiro parágrafo.\n\nSegundo parágrafo.',
    },
  ]);

  assert.equal(normalized[0].id, 'tiberio-claudio');
  assert.equal(normalized[0].partyRelationship, 'Amigável');
  assert.deepEqual(normalized[0].description, [
    'Primeiro parágrafo.',
    'Segundo parágrafo.',
  ]);
  assert.ok(getNpcById(normalized, 'tiberio-claudio'));
});

test('getAdjacentNpc navigates between characters and respects list bounds', () => {
  const npcs = normalizeNpcEntries(NPCS_LIST);
  assert.equal(getAdjacentNpc(npcs, npcs[0].id, -1), undefined);
  assert.equal(getAdjacentNpc(npcs, npcs[0].id, 1)?.id, npcs[1].id);
  assert.equal(getAdjacentNpc(npcs, npcs[1].id, -1)?.id, npcs[0].id);
  assert.equal(getAdjacentNpc(npcs, npcs[npcs.length - 1].id, 1), undefined);
});
