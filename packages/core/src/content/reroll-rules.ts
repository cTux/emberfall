import type { EquipmentSlot, Player } from '@emberfall/core/contracts';
import { eligibleItemStats } from '../eligible-item-stats.ts';
import { ITEM_REROLL_PRICE } from '../item-reroll-price.ts';
import { itemRarity } from '../item-rarity.ts';
import { rollItemStats } from '../roll-item-stats.ts';
import type { createEquipmentRules } from './equipment-rules.ts';
import type { createImprovementRules } from './improvement-rules.ts';

export function createRerollRules(
  equipment: ReturnType<typeof createEquipmentRules>,
  improvement: ReturnType<typeof createImprovementRules>,
  random: () => number,
) {
  const { GEAR_DEFINITIONS, equippedItems, syncEquipmentVitals } = equipment;

  return function rerollItem(player: Player, id: string, slot?: EquipmentSlot) {
    const entry = improvement.improvableItems(player).find((entry) => {
      return entry.item.id === id && entry.slot === slot;
    });

    if (!entry) {
      throw new Error('Item changed. Choose it again.');
    }

    const { gearType } = GEAR_DEFINITIONS[entry.item.itemId];
    const rarity = itemRarity(entry.item);

    if (!eligibleItemStats(gearType, rarity).length) {
      throw new Error('This item cannot be rerolled.');
    }

    if ((player.coins ?? 0) < ITEM_REROLL_PRICE) {
      throw new Error('Not enough gold.');
    }

    const stats = rollItemStats(gearType, rarity, random);

    if (slot !== undefined) {
      player.equipment = { ...equippedItems(player) };
      player.equipmentItems = {
        ...player.equipmentItems,
        [slot]: {
          ...entry.item,
          id: player.equipmentItems?.[slot]?.id ?? crypto.randomUUID(),
          stats,
        },
      };
    } else {
      entry.item.stats = stats;
    }

    player.coins = (player.coins ?? 0) - ITEM_REROLL_PRICE;
    syncEquipmentVitals(player);
  };
}
