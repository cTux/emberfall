import assert from 'node:assert/strict';
import test from 'node:test';
import { castTalentAbility } from '@emberfall/core';
import { tickTalentEffects } from '../../core/src/talent-effects.ts';
import { hero, arena, ability } from './talents.fixture.ts';

test('Range gear extends the actual reach of Mending Seed and Renewal for manual and auto-casts', () => {
  for (const [row, automatic] of [
    [1, false],
    [1, true],
    [5, false],
    [5, true],
  ] as const) {
    const player = hero('druid');
    const scene = arena();
    player.partyId = 'party';
    player.equipmentItems = {
      weapon: {
        id: 'range-test-staff',
        itemId: player.equipment!.weapon!,
        quantity: 1,
        stats: { range: 10 },
      },
    };
    const ally = { ...player, id: 'ally', x: player.x + 770, hitpoints: 10 };
    const outside = { ...ally, id: 'outside', x: player.x + 771, hitpoints: 1 };
    const players = [player, ally, outside];
    const request = {
      slot: 0,
      classId: 'druid',
      epoch: scene.id,
      aimX: player.x,
      aimY: player.y,
      automatic,
    };
    ability(player, 2, row);
    assert(castTalentAbility(scene, player, request, 1000, undefined, players));
    tickTalentEffects(scene, players, 4000);
    assert(ally.hitpoints > 10);
    assert.equal(outside.hitpoints, 1);
  }
});
