import type { BackpackItem } from '@emberfall/core/contracts';
import type { ItemStat } from './enums/items.ts';
import { improvedItemStats } from './improved-item-stats.ts';
import { itemRarity } from './item-rarity.ts';
import { statValue } from './stat-value.ts';

export function itemBonuses(item?: BackpackItem) {
  const bonuses = improvedItemStats(item?.stats ?? {}, item);

  if (item?.enchant) {
    const stat = item.enchant.stat as ItemStat;
    bonuses[stat] = (bonuses[stat] ?? 0) + statValue(stat, itemRarity(item));
  }

  return bonuses;
}
