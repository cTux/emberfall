export const druidAttackTuning = {
  // Vine Chain reserves some damage for its bounce, and Wild Tempest spreads the cast budget across three pulses.
  rank: {
    thornDamage: [3, 3.8],
    moonfallRadius: [120, 150],
    moonfallTargets: [4, 5],
    moonfallDamage: [2.8, 3.5],
    vinePrimary: [3.2, 4],
    vineBounce: [1.5, 1.9],
    tempestDamage: [1.35, 1.7],
    livingThorns: [0.1, 0.16],
    forkedGrowth: [0.35, 0.5],
    lunarBloom: [0.15, 0.25],
    overgrowth: [0.08, 0.14],
    naturalCycle: [0.08, 0.14],
    lunarFocus: [0.1, 0.18],
  },
  // Keep Nature's follow-up strikes local and short enough to require planned casts.
  nature: {
    primaryRadius: 125,
    spearFork: 90,
    chainRange: 90,
    tempests: 3,
    tempestRadius: 140,
    pulseMs: 1000,
    followupMs: 4000,
    thornsCooldownMs: 3000,
  },
} as const;
