import { statValue } from './stat-value.ts';
import type { Rarity, ItemStat } from './enums/items.ts';
import { randomSource } from './random.ts';
import { eligibleItemStats } from './eligible-item-stats.ts';
import { itemStatWeight } from './configs/itemStatWeight.ts';
import { rarityStatCount } from './configs/rarityStatCount.ts';

export function rollItemStats(gearType: string, rarity: Rarity, random = randomSource.next) {
  const pool = eligibleItemStats(gearType, rarity);
  const stats: Partial<Record<ItemStat, number>> = {};

  for (let i = 0; i < rarityStatCount[rarity] && pool.length; i++) {
    let roll =
      random() *
      pool.reduce((sum, stat) => {
        return sum + itemStatWeight[stat];
      }, 0);
    const index = pool.findIndex((stat) => {
      return (roll -= itemStatWeight[stat]) < 0;
    });
    const [stat] = pool.splice(index < 0 ? pool.length - 1 : index, 1);
    stats[stat] = statValue(stat, rarity);
  }

  return stats;
}
