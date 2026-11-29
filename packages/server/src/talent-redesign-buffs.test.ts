import assert from 'node:assert/strict';
import test from 'node:test';
import { FOREST, forestDistance } from '@emberfall/core';
import { partyTalentBuffs } from '../../core/src/talent-redesign/party-talent-buffs.ts';
import { player } from './player.fixture.ts';
import { arena } from './talents-arena.fixture.ts';

test('party buffs include nearby living allies across a seam and do not stack', () => {
  const caster = { ...player(10, 100), partyId: 'party' };
  const ally = { ...player(FOREST.width - 20, 100), id: 'ally', partyId: 'party' };
  const outsider = { ...player(10, 100), id: 'outsider' };
  const scene = arena();

  partyTalentBuffs.cast(caster, [ally, outsider], scene, 'power', 2, 1000, forestDistance);
  partyTalentBuffs.cast(ally, [caster], scene, 'power', 1, 5000, forestDistance);
  assert.equal(partyTalentBuffs.value(caster, 'power', 7000), 2);
  assert.equal(partyTalentBuffs.value(ally, 'power', 7000), 2);
  assert.equal(partyTalentBuffs.value(outsider, 'power', 7000), 0);
  assert.equal(partyTalentBuffs.value(ally, 'power', 16000), 0);
});

test('maximum health upgrades apply only the difference and expiry cannot kill', () => {
  const caster = player(100, 100);
  const scene = arena();
  caster.hitpoints = 50;
  partyTalentBuffs.cast(caster, [], scene, 'maximumHealth', 1, 1000, forestDistance);
  assert.deepEqual([caster.hitpoints, caster.maxHitpoints], [60, 110]);
  partyTalentBuffs.cast(caster, [], scene, 'maximumHealth', 2, 2000, forestDistance);
  assert.deepEqual([caster.hitpoints, caster.maxHitpoints], [70, 120]);
  partyTalentBuffs.cast(caster, [], scene, 'maximumHealth', 2, 3000, forestDistance);
  assert.deepEqual([caster.hitpoints, caster.maxHitpoints], [70, 120]);
  caster.hitpoints = 10;
  partyTalentBuffs.reconcileHealth(caster, 18000, scene);
  assert.deepEqual([caster.hitpoints, caster.maxHitpoints], [1, 100]);
});

test('party change removes a buff and maximum health expiry does not revive a dead player', () => {
  const caster = { ...player(100, 100), partyId: 'party' };
  const ally = { ...player(120, 100), id: 'ally', partyId: 'party' };
  const scene = arena();
  partyTalentBuffs.cast(caster, [ally], scene, 'experience', 1, 1000, forestDistance);
  partyTalentBuffs.cast(caster, [ally], scene, 'maximumHealth', 2, 1000, forestDistance);
  ally.partyId = 'different';
  assert.equal(partyTalentBuffs.value(ally, 'experience', 1001), 0);
  ally.hitpoints = 0;
  partyTalentBuffs.reconcileHealth(ally, 1001, scene);
  assert.deepEqual([ally.hitpoints, ally.maxHitpoints], [0, 100]);
});
