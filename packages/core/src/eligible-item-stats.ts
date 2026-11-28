import { itemTypeStats } from './configs/itemTypeStats.ts';
import { itemStatWeight } from './configs/itemStatWeight.ts';
import { Rarity } from './enums/items.ts';

export function eligibleItemStats(gearType: string, rarity: Rarity) {
  return (itemTypeStats[gearType] ?? []).filter((stat) => {
    return rarity === Rarity.Legendary || itemStatWeight[stat] === 1;
  });
}
