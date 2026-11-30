import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  backpackSchema,
  characterStats,
  itemTypeStats,
  ItemStat,
  Rarity,
  statValue,
  useBackpackItem,
} from '@emberfall/core';
import { hero, instance } from './item-rolls.fixture.ts';
import { tickHealthRegen } from './runtime/health-regen.ts';

test('Health Regen rolls on the specified gear and adds percentage points to the innate rate', () => {
  const gearTypes = Object.entries(itemTypeStats)
    .filter(([, stats]) => {
      return stats.includes(ItemStat.HealthRegen);
    })
    .map(([type]) => {
      return type;
    })
    .sort();
  assert.deepEqual(gearTypes, ['bodyArmor', 'boots', 'helmet', 'leggings', 'shield']);
  assert.equal(statValue(ItemStat.HealthRegen, Rarity.Common), 0.5);
  assert.equal(statValue(ItemStat.HealthRegen, Rarity.Legendary), 1);

  const player = hero();
  const helmet = instance('loot-helmet', ItemStat.HealthRegen, Rarity.Common);
  const boots = instance('loot-boots', ItemStat.HealthRegen, Rarity.Uncommon);
  assert(backpackSchema.safeParse([helmet, boots]).success);
  assert(!backpackSchema.safeParse([{ ...helmet, itemId: 'loot-gloves' }]).success);
  assert.equal(characterStats(player).healthRegen, 0.01);

  player.backpack = [helmet, boots];
  useBackpackItem(player, helmet.id);
  assert.equal(characterStats(player).healthRegen, 0.015);
  useBackpackItem(player, boots.id);
  assert.equal(characterStats(player).healthRegen, 0.021);
});

test('regeneration ticks every five seconds using current max HP and never revives players', () => {
  const player = hero();
  player.hitpoints = 50;
  tickHealthRegen(player, 1000);
  tickHealthRegen(player, 5999);
  assert.equal(player.hitpoints, 50);
  tickHealthRegen(player, 6000);
  assert.equal(player.hitpoints, 51);

  const helmet = instance('loot-helmet', ItemStat.HealthRegen, Rarity.Common);
  player.backpack = [helmet];
  useBackpackItem(player, helmet.id);
  player.maxHitpoints = 150;
  tickHealthRegen(player, 11000);
  assert.equal(player.hitpoints, 53.25);
  player.hitpoints = 149;
  tickHealthRegen(player, 16000);
  assert.equal(player.hitpoints, 150);

  player.hitpoints = 0;
  tickHealthRegen(player, 21000);
  assert.equal(player.hitpoints, 0);
  player.hitpoints = 50;
  tickHealthRegen(player, 22000);
  tickHealthRegen(player, 26999);
  assert.equal(player.hitpoints, 50);
  tickHealthRegen(player, 27000);
  assert.equal(player.hitpoints, 52.25);
});
