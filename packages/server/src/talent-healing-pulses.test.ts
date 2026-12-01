import assert from 'node:assert/strict';
import test from 'node:test';
import { randomSource } from '@emberfall/core';

import { tickTalentEffects } from '../../core/src/talent-effects.ts';

import { hero, arena, ability, cast } from './talents.fixture.ts';

test.beforeEach((t) => {
  assert('mock' in t);
  t.mock.method(randomSource, 'next', () => {
    return 0.99;
  });
});

test('grove pulses reselect Bears and stop healing after their owner leaves', () => {
  const player = hero('druid'),
    scene = arena();
  player.partyId = 'party';
  player.maxHitpoints = 100;
  player.hitpoints = 100;
  const ally = { ...player, id: 'ally' };
  ally.bear = {
    id: 'bear',
    name: 'Bear',
    x: player.x + 200,
    y: player.y,
    hitpoints: 10,
    maxHitpoints: 150,
    returning: false,
  };
  ability(player, 2, 6, 2);
  assert(cast(player, scene, 1000, [player, ally]));
  tickTalentEffects(scene, [player, ally], 2000);
  assert.equal(ally.bear.hitpoints, 19);
  player.hitpoints = 1;
  tickTalentEffects(scene, [player, ally], 3000);
  assert.equal(player.hitpoints, 7);
  player.hitpoints = 100;
  tickTalentEffects(scene, [player], 4000);
  assert.equal(ally.bear.hitpoints, 19);
});

test('Healing Grove reselects one injured party member per pulse within its fixed radius', () => {
  const player = hero('druid'),
    scene = arena();
  player.partyId = 'party';
  player.maxHitpoints = 100;
  player.hitpoints = 100;
  const first = { ...player, id: 'first', hitpoints: 10, x: player.x + 250 };
  const second = { ...player, id: 'second', hitpoints: 11 };
  const outside = { ...player, id: 'outside', hitpoints: 1, x: player.x + 251 };
  const stranger = { ...player, id: 'stranger', hitpoints: 1, partyId: undefined };
  ability(player, 2, 6, 2);
  assert(cast(player, scene, 1000, [player, second, outside, stranger, first]));
  tickTalentEffects(scene, [player, second, outside, stranger, first], 2000);
  assert.equal(first.hitpoints, 16);
  assert.equal(second.hitpoints, 11);
  player.x += 500;
  tickTalentEffects(scene, [player, second, first], 3000);
  assert.equal(second.hitpoints, 17);
  first.partyId = 'left';
  tickTalentEffects(scene, [player, second, first], 4000);
  assert.equal(first.hitpoints, 16);
  assert.equal(second.hitpoints, 23);
  assert.equal(outside.hitpoints, 1);
  assert.equal(stranger.hitpoints, 1);
});

test('Healing Grove never revives a dead party member', () => {
  const player = { ...hero('druid'), partyId: 'party' };
  const dead = { ...player, id: 'dead', hitpoints: 0 };
  const scene = arena();
  ability(player, 2, 6, 2);
  assert(cast(player, scene, 1000, [player, dead]));
  tickTalentEffects(scene, [player, dead], 2000);
  assert.equal(dead.hitpoints, 0);
});
