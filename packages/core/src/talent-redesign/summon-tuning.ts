// Boar and Elemental hit close to Bear's baseline; Imp trades lower damage per bolt for ranged volleys.
export const SUMMON_TUNING = {
  boar: { name: 'Boar', hp: 1, range: 65, size: 40, power: 0.85 },
  elemental: { name: 'Fire Elemental', hp: 0.75, range: 75, size: 43, power: 0.9, auraRadius: 90 },
  imp: { name: 'Imp', hp: 0.3, range: 250, size: 32, power: 0.85 },
  // Three aura damage budgets cover the unlocked aura and its two upgrade ranks.
  auraPower: [0.4, 0.55, 0.7],
  huntRadius: 300,
  followDistance: 45,
  teleportDistance: 500,
  respawnMs: 5000,
  // A short cadence leaves several volleys even when the Imp has to approach first.
  impAttackMs: 1250,
  impDurationMs: [14000, 20000],
  maxImpProjectiles: 3,
  baseImpProjectiles: 2,
  recallMs: 2000,
} as const;
