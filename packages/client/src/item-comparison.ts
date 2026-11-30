import { PERCENT, type BackpackItem, type Player } from '@emberfall/core/contracts';
import type { BackpackItemView } from '@emberfall/ui';
import {
  game,
  GEAR_DEFINITIONS,
  EQUIPMENT_SLOTS,
  canEquip,
  equippedItems,
  itemStatWeight,
  ItemStat,
  improvedItemStats,
  itemBonuses,
} from '@emberfall/core';
import { number } from './equipment/number.ts';
import { rolledStatLabel } from './equipment/rolled-stat-label.ts';

function comparisonDelta(change: number, unit: string, improved: boolean) {
  return change
    ? { value: `${change > 0 ? '+' : ''}${number(change)}${unit}`, improved }
    : undefined;
}

/** Compare item contributions, including bonuses lost when replacing the equipped instance. */
export function itemComparison(
  item: BackpackItem,
  player: Pick<Player, 'classId' | 'equipment' | 'equipmentItems' | 'autoTarget'>,
) {
  const gear = GEAR_DEFINITIONS[item.itemId];

  if (!gear) {
    return undefined;
  }

  const slot = EQUIPMENT_SLOTS.find((slot) => {
    return canEquip(slot, gear, player.classId ?? 'warrior');
  });

  if (!slot) {
    return undefined;
  }

  const equippedId = equippedItems(player)[slot];
  const equipped = GEAR_DEFINITIONS[equippedId ?? ''];
  const instance = player.equipmentItems?.[slot];
  const previousItem = instance?.itemId === equippedId ? instance : undefined;
  const nextBase = improvedItemStats(gear.stats, item);
  const previousBase = improvedItemStats(equipped?.stats ?? {}, previousItem);
  const rows: NonNullable<BackpackItemView['comparison']>['rows'] = [];

  for (const [source, next, previous] of [
    ['base', nextBase, previousBase],
    [
      'roll',
      improvedItemStats(item.stats ?? {}, item),
      improvedItemStats(previousItem?.stats ?? {}, previousItem),
    ],
    [
      'enchant',
      itemBonuses({ ...item, stats: undefined }),
      previousItem ? itemBonuses({ ...previousItem, stats: undefined }) : {},
    ],
  ] as const) {
    const bonus = source !== 'base';

    for (const stat of new Set([...Object.keys(next), ...Object.keys(previous)])) {
      if (
        !bonus &&
        (stat === 'attacksPerSecond' ||
          stat === (player.autoTarget === false ? 'range' : 'manualRange'))
      ) {
        continue;
      }

      const metadata = game.registries.stats.get(stat);
      const percentage = bonus
        ? ![ItemStat.Power, ItemStat.Armor, ItemStat.MaximumHealth].includes(
            stat as typeof ItemStat.Power,
          ) && !(itemStatWeight[stat as ItemStat] < 1)
        : metadata?.format === 'percent';
      const scale = !bonus && percentage ? PERCENT : 1;
      const unit = percentage ? '%' : '';
      const value = next[stat] ?? 0;
      const change = (value - (previous[stat] ?? 0)) * scale;
      rows.push({
        label: bonus
          ? rolledStatLabel(stat)
          : stat === 'manualRange'
            ? 'Range'
            : (metadata?.label ?? stat),
        value: `${number(value * scale)}${unit}`,
        delta: comparisonDelta(change, unit, change > 0),
        ...(source === 'enchant' && next[stat] !== undefined ? { enchanted: true } : {}),
      });
    }
  }

  const nextRate = nextBase.attacksPerSecond ?? 0;
  const previousRate = previousBase.attacksPerSecond ?? 0;

  if (nextRate > 0) {
    const cooldown = 1 / nextRate;
    const change = previousRate > 0 ? cooldown - 1 / previousRate : 0;
    rows.push({
      label: 'Cooldown',
      value: `${number(cooldown)} sec`,
      delta: comparisonDelta(change, ' sec', change < 0),
    });
  }

  return { rows };
}
