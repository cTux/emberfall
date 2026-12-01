export const rangerSupportTuning = {
  // Support shots deal less damage than focused shots because they also slow enemies or reduce incoming damage.
  rank: {
    repellingDamage: [1.6, 2.1],
    repellingSlow: [0.2, 0.3],
    coveringDamage: [2.4, 3],
    coveringReduction: [0.12, 0.18],
    screenRadius: [160, 180],
    screenReduction: [0.15, 0.22],
    windReading: [500, 1000],
    screenDrill: [500, 1000],
  },
} as const;
