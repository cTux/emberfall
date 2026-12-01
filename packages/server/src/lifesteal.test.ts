import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Enemy } from '@emberfall/core/contracts';
import {
  createGame,
  castTalentAbility,
  equipTalent,
  GAME_MODS,
  hitWithWeapon,
  ItemStat,
  itemTypeStats,
  learnTalent,
  Rarity,
  statValue,
  TALENT_TREE,
} from '@emberfall/core';
import { arena, equip, hero, instance } from './item-rolls.fixture.ts';
import { tickTalentEffects } from '../../core/src/talents/tick-talent-effects.ts';

test('Lifesteal is a regular roll and enchant on eligible gear only', () => {
  const game = createGame(GAME_MODS);
  const eligible = [
    'sword',
    'bow',
    'fireStaff',
    'natureStaff',
    'shield',
    'quiver',
    'orb',
    'natureFocus',
    'gloves',
    'ring',
    'amulet',
  ].sort();
  const types = Object.keys(itemTypeStats).filter((type) => {
    return itemTypeStats[type].includes(ItemStat.Lifesteal);
  });
  assert.deepEqual(types.sort(), eligible);
  assert.equal(statValue(ItemStat.Lifesteal, Rarity.Common), 0.5);
  assert.equal(statValue(ItemStat.Lifesteal, Rarity.Legendary), 1);

  const rolled = instance('loot-ring', ItemStat.Lifesteal, Rarity.Common);
  const enchanted = {
    ...rolled,
    enchant: { stat: ItemStat.Lifesteal, revision: crypto.randomUUID() },
  };
  assert.equal(game.rules.backpackSchema.safeParse([enchanted]).success, true);
  assert.equal(
    game.rules.backpackSchema.safeParse([{ ...rolled, itemId: 'loot-boots' }]).success,
    false,
  );
  assert.equal(
    game.rules.backpackSchema.safeParse([{ ...enchanted, itemId: 'loot-boots', stats: undefined }])
      .success,
    false,
  );
});

test('equipped Lifesteal adds proc chance while healing a fixed share of maximum HP', () => {
  let roll = 0;
  const game = createGame(GAME_MODS, () => {
    return roll;
  });
  const player = hero();
  const scene = arena();
  player.maxHitpoints = 250;
  player.hitpoints = 200;
  const hit = (hitpoints = 100, companion = false) => {
    const enemy: Enemy = { id: 1, x: 2420, y: 1280, hitpoints, angle: 0 };
    const stats = game.rules.characterStats(player, 1000);
    hitWithWeapon(scene, enemy, player, 1000, undefined, 1, stats, companion, game);
  };

  assert.equal(game.rules.characterStats(player).bonuses.lifesteal, 0);
  hit();
  assert.equal(player.hitpoints, 200);

  player.equipment = { ...player.equipment, ring: 'loot-ring' };
  player.equipmentItems = { ring: instance('loot-ring', ItemStat.Lifesteal, Rarity.Common) };
  roll = 0.005;
  hit();
  assert.equal(player.hitpoints, 200);
  roll = 0.00499;
  hit();
  assert.equal(player.hitpoints, 202.5);

  const amulet = equip(player, 'amulet', 'loot-amulet', ItemStat.Lifesteal);
  amulet.stars = 5;
  assert.equal(game.rules.characterStats(player).bonuses.lifesteal, 2);
  roll = 0.0075;
  hit(1);
  assert.equal(player.hitpoints, 205);
  assert.equal(player.healingMeter?.total, 5);
  assert.equal(scene.damage.at(-1)?.killed, true);

  hit(100, true);
  hit(0);
  assert.equal(player.hitpoints, 205);
  player.hitpoints = 249;
  hit();
  hit();
  assert.equal(player.hitpoints, 250);
  assert.equal(player.healingMeter?.total, 6);
  player.hitpoints = 0;
  hit();
  assert.equal(player.hitpoints, 0);
});

test('delayed talent hits use the Lifesteal equipped when damage lands', () => {
  const game = createGame(GAME_MODS, () => {
    return 0;
  });
  const meteor = TALENT_TREE.find((node) => {
    return node.name === 'Meteor';
  })!;

  for (const equipAtImpact of [false, true]) {
    const player = hero('mage');
    const scene = arena();
    const enemy: Enemy = { id: 1, x: player.x + 50, y: player.y, hitpoints: 100, angle: 0 };
    scene.enemies = [enemy];
    player.hitpoints = 50;
    learnTalent(player, meteor.id);
    equipTalent(player, 0, meteor.id);

    if (!equipAtImpact) {
      equip(player, 'ring', 'loot-ring', ItemStat.Lifesteal);
    }

    const command = { slot: 0, classId: 'mage', epoch: scene.id, aimX: enemy.x, aimY: enemy.y };
    assert.equal(castTalentAbility(scene, player, command, 1000, game), true);

    if (equipAtImpact) {
      equip(player, 'ring', 'loot-ring', ItemStat.Lifesteal);
    } else {
      game.rules.unequipItem(player, 'ring');
    }

    tickTalentEffects(scene, [player], 1750);
    assert.ok(enemy.hitpoints < 100);
    assert.equal(player.hitpoints, equipAtImpact ? 51 : 50);
  }
});
