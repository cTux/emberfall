import {
  itemDefinition,
  GEAR_DEFINITIONS,
  CONSUMABLES,
  EQUIPMENT_SLOTS,
  canEquip,
  itemRarity,
  rarityColor,
  itemPrice,
  itemStatMultiplier,
} from '@emberfall/core';
import { MILLISECONDS_PER_SECOND, type BackpackItem, type Player } from '@emberfall/core/contracts';
import { itemComparison } from '../item-comparison';
import { number, capitalize, GEAR_LABELS, ITEM_CLASSES } from './metadata';
import { weaponBadges, rolledBadges } from './badges';
import { itemIcon } from './item-icon';
import { enchantBadge } from './enchant-badge';

// Tooltip durations display whole minutes for the current ten-minute scroll.
const SECONDS_PER_MINUTE = 60;

export function backpackViews(
  items: BackpackItem[],
  player: Pick<Player, 'autoTarget' | 'classId' | 'equipment' | 'equipmentItems'>,
  compareWithEquipped = true,
) {
  return items.map((item) => {
    const definition = itemDefinition(item.itemId);
    const gear = GEAR_DEFINITIONS[item.itemId];
    const consumable = CONSUMABLES[item.itemId];
    const enchant = enchantBadge(item);
    const equipRestriction =
      gear &&
      !EQUIPMENT_SLOTS.some((slot) => {
        return canEquip(slot, gear, player.classId ?? 'warrior');
      })
        ? 'Your class cannot equip this item.'
        : undefined;

    return {
      ...item,
      stackable: definition.kind !== 'gear',
      name: definition.name,
      rarity: capitalize(itemRarity(item)),
      rarityColor: rarityColor[itemRarity(item)],
      icon: itemIcon(item.itemId),
      price: itemPrice(item),
      subtitle: gear
        ? `${GEAR_LABELS[gear.gearType]} · ${item.stars ?? 0}/5 stars`
        : capitalize(definition.kind),
      comparison: compareWithEquipped ? itemComparison(item, player) : undefined,
      primary: gear?.stats.armor
        ? { label: 'Armor', value: number(gear.stats.armor * itemStatMultiplier(item)) }
        : undefined,
      stats: [
        ...(gear && ITEM_CLASSES[item.itemId]
          ? weaponBadges(player, ITEM_CLASSES[item.itemId], gear.id, item)
          : []),
        ...rolledBadges(item),
        ...(enchant ? [enchant] : []),
      ],
      equipRestriction,
      useAction: gear ? (equipRestriction ? undefined : 'Equip') : consumable ? 'Use' : undefined,
      details: consumable?.buff
        ? `+${consumable.buff.amount} ${capitalize(consumable.buff.stat)} for ${consumable.buff.durationMs / MILLISECONDS_PER_SECOND / SECONDS_PER_MINUTE} min`
        : consumable
          ? `Restores ${consumable.healing} health`
          : '',
    };
  });
}
