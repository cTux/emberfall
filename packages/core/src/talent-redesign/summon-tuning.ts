// Give each summon an independent health, speed and range budget; the Bear remains the reference.
export const SUMMON_TUNING = {
  boar: { name: 'Boar', hp: 1, range: 65, size: 40, power: 0.7 },
  elemental: { name: 'Fire Elemental', hp: 0.75, range: 75, size: 43, power: 0.5 },
  imp: { name: 'Imp', hp: 0.3, range: 250, size: 32, power: 0.3 },
  huntRadius: 300,
  followDistance: 45,
  teleportDistance: 500,
  respawnMs: 5000,
  impAttackMs: 2000,
  impDurationMs: [10000, 20000],
  maxImpProjectiles: 3,
  baseImpProjectiles: 2,
  recallMs: 2000,
} as const;
