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
  const nextBase = improvedItemStats(gear.stats, item);
  const previousBase = improvedItemStats(
    equipped?.stats ?? {},
    instance?.itemId === equippedId ? instance : undefined,
  );
  const rows: NonNullable<BackpackItemView['comparison']>['rows'] = [];

  for (const [bonus, next, previous] of [
    [false, nextBase, previousBase],
    [true, itemBonuses(item), itemBonuses(instance?.itemId === equippedId ? instance : undefined)],
  ] as const) {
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
          ? stat === ItemStat.DotSpeed
            ? 'DOT Speed'
            : `${stat[0].toUpperCase()}${stat
                .slice(1)
                .replace(/([A-Z])/g, ' $1')
                .toLowerCase()}`
          : stat === 'manualRange'
            ? 'Range'
            : (metadata?.label ?? stat),
        value: `${number(value * scale)}${unit}`,
        delta: comparisonDelta(change, unit, change > 0),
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
