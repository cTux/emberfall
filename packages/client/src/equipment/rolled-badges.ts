import type { BackpackItem } from '@emberfall/core/contracts';
import type { EquipmentBadgeView } from '@emberfall/ui';
import { itemStatMultiplier, ItemStat, itemStatWeight } from '@emberfall/core';
import { number } from './metadata';
import { rolledStatLabel } from './rolled-stat-label';

export function rolledBadges(item?: Pick<BackpackItem, 'stats' | 'stars'>): EquipmentBadgeView[] {
  return Object.entries(item?.stats ?? {}).map(([stat, original]) => {
    const value = original * itemStatMultiplier(item);
    const label = rolledStatLabel(stat);
    const flat =
      stat === ItemStat.Power ||
      stat === ItemStat.Armor ||
      stat === ItemStat.MaximumHealth ||
      itemStatWeight[stat as ItemStat] < 1;

    return {
      label,
      icon: 'magic',
      value: `+${number(value)}${flat ? '' : '%'}`,
      explanation:
        stat === ItemStat.Lifesteal
          ? `Adds ${number(value)} percentage points to the chance that a hit heals you for 1% of maximum HP.`
          : stat === ItemStat.DotSpeed
            ? 'Bleed, poison and burn tick faster: interval = base interval / (1 + DOT Speed / 100). Includes companion ailments; duration and damage per tick stay the same.'
            : stat === ItemStat.HealthRegen
              ? `Restores an additional ${number(value)}% of maximum HP every 5 seconds.`
              : stat === ItemStat.GoldIncrease || stat === ItemStat.ExpIncrease
                ? "Adds to the whole party's chance for additional drops. Each full 100% guarantees an extra copy."
                : stat === ItemStat.Range
                  ? 'Increases attack reach, projectile travel, bounce distance and area sizes such as explosion radius.'
                  : `${label}: +${number(value)}${flat ? '' : '%'}. Equipped bonuses add together.`,
    };
  });
}
