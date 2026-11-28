import { type ItemStat, itemRarity, statValue } from '@emberfall/core';
import type { BackpackItem } from '@emberfall/core/contracts';
import { rolledBadges } from './rolled-badges';

export function enchantBadge(item?: BackpackItem) {
  if (!item?.enchant) {
    return undefined;
  }

  const stat = item.enchant.stat as ItemStat;
  const [badge] = rolledBadges({ stats: { [stat]: statValue(stat, itemRarity(item)) } });

  return { ...badge, label: `Enchant · ${badge.label}` };
}
