import type { EquipmentSlot, Player } from '@emberfall/core/contracts';
import { eligibleItemStats } from '../eligible-item-stats.ts';
import { itemRarity } from '../item-rarity.ts';
import { ITEM_ENCHANT_PRICE } from '../item-enchant-price.ts';
import type { createEquipmentRules } from './equipment-rules.ts';
import type { createImprovementRules } from './improvement-rules.ts';

export function createEnchantRules(
  equipment: ReturnType<typeof createEquipmentRules>,
  improvement: ReturnType<typeof createImprovementRules>,
  random: () => number,
) {
  const { GEAR_DEFINITIONS, equippedItems, syncEquipmentVitals } = equipment;

  return function enchantItem(
    player: Player,
    id: string,
    revision: string | null,
    slot?: EquipmentSlot,
  ) {
    const entry = improvement.improvableItems(player).find((entry) => {
      return entry.item.id === id && entry.slot === slot;
    });

    if (!entry || (entry.item.enchant?.revision ?? null) !== revision) {
      throw new Error('Item changed. Choose it again.');
    }

    const pool = eligibleItemStats(
      GEAR_DEFINITIONS[entry.item.itemId].gearType,
      itemRarity(entry.item),
    );

    if (!pool.length) {
      throw new Error('This item cannot be enchanted.');
    }

    if ((player.coins ?? 0) < ITEM_ENCHANT_PRICE) {
      throw new Error('Not enough gold.');
    }

    const enchant = {
      stat: pool[Math.floor(random() * pool.length)],
      revision: crypto.randomUUID(),
    };

    if (slot !== undefined) {
      player.equipment = { ...equippedItems(player) };
      player.equipmentItems = {
        ...player.equipmentItems,
        [slot]: {
          ...entry.item,
          id: player.equipmentItems?.[slot]?.id ?? crypto.randomUUID(),
          enchant,
        },
      };
    } else {
      entry.item.enchant = enchant;
    }

    player.coins = (player.coins ?? 0) - ITEM_ENCHANT_PRICE;
    syncEquipmentVitals(player);
  };
}
