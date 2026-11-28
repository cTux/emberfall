import { randomSource } from '../random.ts';
import { z } from 'zod';
import { inventoryItemSchema } from '@emberfall/core/contracts';
import {
  type ItemStat,
  Rarity,
  itemRarity,
  itemStatBaseValue,
  rarityStatMultiplier,
  itemTypeStats,
  itemStatWeight,
  rarityStatCount,
  statValue,
  rollRarity,
  rollItemStats,
} from '../item-stats.ts';
import type { Registries } from './contracts.ts';
import { RESOURCE_STACK_LIMIT } from './inventory-limits.ts';
import { eligibleItemStats } from '../eligible-item-stats.ts';

// Five gold per normalized rolled-stat unit preserves the existing gear resale balance.
const ROLLED_STAT_PRICE = 5;

export function createItemRules(
  content: Registries,
  roll = () => {
    return randomSource.next();
  },
) {
  const CONSUMABLES = Object.freeze(
    Object.fromEntries(
      content.items
        .values()
        .filter((item) => {
          return item.kind === 'consumable';
        })
        .map((item) => {
          return [item.id, item];
        }),
    ),
  );

  function itemDefinition(id: string) {
    return content.items.require(id);
  }

  const itemSchema = inventoryItemSchema.refine((item) => {
    const definition = content.items.get(item.itemId);

    if (
      !definition ||
      (item.rarity !== undefined && !Object.values(Rarity).includes(item.rarity as Rarity))
    ) {
      return false;
    }

    const rarity = itemRarity(item);
    const entries = Object.entries(item.stats ?? {});

    if (definition.kind !== 'gear') {
      return (
        rarity === Rarity.Common &&
        (item.stars ?? 0) === 0 &&
        !item.enchant &&
        entries.length === 0 &&
        (definition.kind === 'consumable' || item.quantity <= RESOURCE_STACK_LIMIT)
      );
    }

    const pool = eligibleItemStats(definition.gearType, rarity);

    if (item.quantity !== 1 || (item.enchant && !pool.includes(item.enchant.stat as ItemStat))) {
      return false;
    }

    if (item.stats === undefined) {
      return rarity === Rarity.Common;
    }

    return (
      entries.length === rarityStatCount[rarity] &&
      entries.every(([stat, value]) => {
        return pool.includes(stat as ItemStat) && value === statValue(stat as ItemStat, rarity);
      })
    );
  }, 'Invalid item definition, rarity or rolled stats');
  const backpackSchema = z.array(itemSchema).refine((items) => {
    return (
      new Set(
        items.map((item) => {
          return item.id;
        }),
      ).size === items.length
    );
  }, 'Duplicate item identity');
  type BackpackItem = z.infer<typeof backpackSchema>[number];

  function rollItem(itemId: string, random = roll, rarityMultiplier = 1): BackpackItem {
    const definition = itemDefinition(itemId);

    if (definition.kind !== 'gear' || !itemTypeStats[definition.gearType]) {
      return { id: crypto.randomUUID(), itemId, quantity: 1 };
    }

    const rarity = rollRarity(random, rarityMultiplier);

    return {
      id: crypto.randomUUID(),
      itemId,
      quantity: 1,
      rarity,
      stats: rollItemStats(definition.gearType, rarity, random),
    };
  }

  function itemPrice(item: { itemId: string; rarity?: string; stats?: Record<string, number> }) {
    const definition = itemDefinition(item.itemId);
    const base = definition.price ?? 1;

    if (definition.kind !== 'gear') {
      return base;
    }

    const statPrice = Object.entries(item.stats ?? {}).reduce((sum, [stat, value]) => {
      return sum + value / itemStatBaseValue[stat as ItemStat] / itemStatWeight[stat as ItemStat];
    }, 0);

    return Math.ceil(base * rarityStatMultiplier[itemRarity(item)] + ROLLED_STAT_PRICE * statPrice);
  }

  return { itemDefinition, itemPrice, rollItem, CONSUMABLES, backpackSchema, itemSchema };
}

export type BackpackItem = ReturnType<ReturnType<typeof createItemRules>['rollItem']>;
