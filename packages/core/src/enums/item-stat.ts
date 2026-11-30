export const ItemStat = {
  AttackSpeed: 'attackSpeed',
  DotSpeed: 'dotSpeed',
  CriticalChance: 'criticalChance',
  CriticalDamage: 'criticalDamage',
  Power: 'power',
  Armor: 'armor',
  MaximumHealth: 'maximumHealth',
  HealthRegen: 'healthRegen',
  GoldIncrease: 'goldIncrease',
  ExpIncrease: 'expIncrease',
  MovementSpeed: 'movementSpeed',
  MoreProjectiles: 'moreProjectiles',
  ProjectilesBounce: 'projectilesBounce',
  ProjectilePierce: 'projectilePierce',
  AdditionalAttack: 'additionalAttack',
  Range: 'range',
} as const;
export type ItemStat = (typeof ItemStat)[keyof typeof ItemStat];
