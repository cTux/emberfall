import assert from 'node:assert/strict';
import test from 'node:test';

import { randomSource, talentNodeId, learnTalent } from '@emberfall/core';

import { tickTalentEffects } from '../../core/src/talent-effects.ts';
import { redesignIncomingDamage } from '../../core/src/talent-redesign/redesign-incoming-damage.ts';

import { hero, arena, ability, cast } from './talents.fixture.ts';

test('Rupture consumes only its owner wounds and leaves nearby enemies untouched without contagion', (t) => {
  t.mock.method(randomSource, 'next', () => {
    return 0.5;
  });
  const player = hero(),
    scene = arena();
  ability(player, 1, 6, 2);
  const target = scene.enemies[0];
  target.debuffs = [
    { kind: 'bleed', ownerId: player.id, stacks: 3, nextTick: 2000, expiresAt: 6000 },
    { kind: 'bleed', ownerId: 'teammate', stacks: 2, nextTick: 2000, expiresAt: 6000 },
  ];
  scene.enemies.push({ id: 2, x: 1100, y: 1000, hitpoints: 1000, angle: 0 });
  assert(cast(player, scene));
  assert.equal(target.hitpoints, 994.75);
  assert.equal(scene.enemies[1].hitpoints, 1000);
  assert.equal(target.debuffs.length, 1);
  assert.equal(target.debuffs[0].ownerId, 'teammate');
});

test('Rupture pays out from stacks independently of remaining DOT time', (t) => {
  t.mock.method(randomSource, 'next', () => {
    return 0.5;
  });
  const player = hero(),
    scene = arena();
  ability(player, 1, 6, 2);
  const target = scene.enemies[0];
  target.debuffs = [
    {
      kind: 'bleed',
      ownerId: player.id,
      stacks: 3,
      nextTick: 1500,
      tickIntervalMs: 500,
      expiresAt: 6000,
    },
  ];
  assert(cast(player, scene));
  assert.equal(target.hitpoints, 994.75);
  assert.equal(target.debuffs.length, 0);
});

test('Second Impact repeats once, and clearing a reset invalidates queued effects even after relearning', async (t) => {
  t.mock.method(randomSource, 'next', () => {
    return 0;
  });
  const { clearTalentEffects } = await import('@emberfall/core');
  const player = hero(),
    scene = arena();
  ability(player, 0, 1);
  learnTalent(player, talentNodeId('warrior', 0, 4));
  assert(cast(player, scene));
  assert.equal(scene.damage.length, 1);
  tickTalentEffects(scene, [player], 1300);
  assert.equal(scene.damage.length, 2);
  tickTalentEffects(scene, [player], 100000);
  assert.equal(scene.damage.length, 2);
  player.talentCooldowns = {};
  assert(cast(player, scene, 200000));
  clearTalentEffects(player);
  tickTalentEffects(scene, [player], 200300);
  assert.equal(scene.damage.length, 3);
});

test('Rallying Banner reduces only the first direct melee hit on a nearby party member', () => {
  const player = { ...hero(), partyId: 'group' };
  const ally = { ...hero(), id: 'ally', partyId: 'group' };
  const scene = arena();
  ability(player, 3, 6, 2);
  assert(cast(player, scene, 1000, [player, ally]));
  assert.equal(redesignIncomingDamage(scene, ally, ally, 50, 1001, true), 50);
  assert.equal(redesignIncomingDamage(scene, ally, ally, 50, 1001, false), 41);
  assert.equal(redesignIncomingDamage(scene, ally, ally, 50, 1002, false), 50);
});
