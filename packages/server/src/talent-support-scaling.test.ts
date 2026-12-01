import assert from 'node:assert/strict';
import test from 'node:test';
import {
  baseMod,
  createGame,
  forestDistance,
  learnTalent,
  talentNodeId,
  tickCompanion,
} from '@emberfall/core';
import { state } from '../../core/src/talents/fighter-state-access.ts';
import { redesignIncomingDamage } from '../../core/src/talent-redesign/redesign-incoming-damage.ts';
import { partyTalentBuffs } from '../../core/src/talent-redesign/party-talent-buffs.ts';
import { tickTalentEffects } from '../../core/src/talent-effects.ts';
import { ability, arena, cast, hero } from './talents.fixture.ts';

test('Renewal rolls for critical healing on each pulse and credits effective healing to the caster', () => {
  const player = hero('druid');
  const ally = { ...player, id: 'ally', partyId: 'party', hitpoints: 50 };
  player.partyId = 'party';
  const scene = arena();
  const draws = [0, 0.99, 0];
  const game = createGame([baseMod], () => {
    assert(draws.length);

    return draws.shift()!;
  });
  ability(player, 2, 5);

  assert(cast(player, scene, 1000, [player, ally], game));
  tickTalentEffects(scene, [player, ally], 4000);

  assert.equal(ally.hitpoints, 62);
  assert.equal(player.healingMeter?.total, 12);
  assert.equal(draws.length, 0);
});

test('Mending Seed caps critical healing at missing HP and Overflow can independently crit', () => {
  const player = hero('druid');
  const scene = arena();
  const game = createGame([baseMod], () => {
    return 0;
  });
  player.hitpoints = 99;
  ability(player, 2, 1, 2);
  learnTalent(player, talentNodeId('druid', 2, 0));

  assert(cast(player, scene, 1000, [player], game));

  assert.equal(player.hitpoints, 100);
  assert.equal(player.healingMeter?.total, 1);
  assert(Math.abs(state(player, scene).barrier - 7.2) < 1e-9);
});

test('Challenge scales with Power Shout and uses the caster’s critical multiplier', () => {
  const player = hero('warrior');
  const scene = arena();
  let draw = 0.99;
  const game = createGame([baseMod], () => {
    return draw;
  });
  ability(player, 2, 2);

  assert(cast(player, scene, 1000, [player], game));
  assert.equal(state(player, scene).barrier, 16);

  partyTalentBuffs.cast(player, [], scene, 'power', 2, 20000, forestDistance);
  draw = 0;
  assert(cast(player, scene, 20000, [player], game));
  assert(Math.abs(state(player, scene).barrier - 28.8) < 1e-9);

  draw = 0.99;
  assert(cast(player, scene, 40000, [player], game));
  assert.equal(state(player, scene).barrier, 16);
});

test('Pack Howl uses its owner’s Power and crit stats to absorb companion damage', () => {
  const player = hero('druid');
  const scene = arena();
  const game = createGame([baseMod], () => {
    return 0;
  });
  tickCompanion(player, scene, 1000, 0);
  ability(player, 1, 2);

  assert(cast(player, scene, 1000, [player], game));
  const bear = player.bear!;

  assert.equal(redesignIncomingDamage(scene, player, bear, 25, 1001, false), 0);
  assert(Math.abs(redesignIncomingDamage(scene, player, bear, 21, 1002, false) - 20.8) < 1e-9);
});
