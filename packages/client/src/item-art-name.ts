import { CONSUMABLES, game } from '@emberfall/core';

const itemArt: Partial<Record<string, string>> = {
  ...Object.fromEntries(
    [
      'loot-gloves',
      'loot-helmet',
      'loot-bodyArmor',
      'loot-leggings',
      'loot-boots',
      'loot-amulet',
      'loot-ring',
      'loot-shield',
      'loot-quiver',
      'loot-orb',
      'loot-natureFocus',
      'log',
      'stick',
      'leaf',
      'rock',
      'stone',
    ].map((id) => {
      return [id, `item-${id}`];
    }),
  ),
  ...Object.fromEntries(
    game.registries.classes.values().map((definition) => {
      return [definition.starterWeapon, `${definition.art}-weapon`];
    }),
  ),
  'health-potion': 'health-potion',
  'empty-bottle': 'empty-bottle',
};

export const itemArtName = (id: string) => {
  return itemArt[id] ?? (CONSUMABLES[id]?.buff ? id : undefined);
};
