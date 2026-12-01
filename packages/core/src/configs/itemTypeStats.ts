import { ItemStat } from '../enums/items.ts';
import { legendaryItemStat } from './legendaryItemStat.ts';
const offensive = [
  ItemStat.Power,
  ItemStat.AttackSpeed,
  ItemStat.DotSpeed,
  ItemStat.CriticalChance,
  ItemStat.CriticalDamage,
  ItemStat.Lifesteal,
];
const reward = [ItemStat.GoldIncrease, ItemStat.ExpIncrease];
const regular: Record<string, ItemStat[]> = {
  sword: [...offensive, ItemStat.Range],
  bow: [...offensive, ItemStat.Range],
  fireStaff: [...offensive, ItemStat.Range],
  natureStaff: [...offensive, ItemStat.Range],
  shield: [
    ItemStat.Armor,
    ItemStat.MaximumHealth,
    ItemStat.Power,
    ItemStat.AttackSpeed,
    ItemStat.DotSpeed,
    ItemStat.Range,
    ItemStat.HealthRegen,
    ItemStat.Lifesteal,
  ],
  quiver: [...offensive, ItemStat.Range],
  orb: [...offensive, ItemStat.Range],
  natureFocus: [...offensive, ItemStat.Range],
  gloves: [
    ItemStat.Armor,
    ItemStat.MaximumHealth,
    ItemStat.Power,
    ItemStat.AttackSpeed,
    ItemStat.DotSpeed,
    ItemStat.CriticalChance,
    ItemStat.Lifesteal,
  ],
  helmet: [
    ItemStat.Armor,
    ItemStat.MaximumHealth,
    ItemStat.CriticalChance,
    ItemStat.CriticalDamage,
    ItemStat.Range,
    ItemStat.HealthRegen,
  ],
  bodyArmor: [ItemStat.Armor, ItemStat.MaximumHealth, ItemStat.HealthRegen],
  leggings: [ItemStat.Armor, ItemStat.MaximumHealth, ItemStat.MovementSpeed, ItemStat.HealthRegen],
  boots: [
    ItemStat.Armor,
    ItemStat.MaximumHealth,
    ItemStat.MovementSpeed,
    ItemStat.Range,
    ItemStat.HealthRegen,
  ],
  amulet: [
    ItemStat.Power,
    ItemStat.MaximumHealth,
    ItemStat.CriticalDamage,
    ItemStat.Range,
    ItemStat.Lifesteal,
  ],
  ring: [...offensive, ItemStat.Armor],
};
export const itemTypeStats: Readonly<Record<string, readonly ItemStat[]>> = Object.freeze(
  Object.fromEntries(
    Object.entries(regular).map(([type, stats]) => {
      return [
        type,
        Object.freeze([
          ...stats,
          ...reward,
          ...(legendaryItemStat[type] ? [legendaryItemStat[type]] : []),
        ]),
      ];
    }),
  ),
);
