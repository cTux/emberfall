export const restorationTuning = {
  // Two rank values start at the reviewed playtest baseline for each named effect.
  rank: {
    // On 100 Max HP at 3 Power, the hybrid heals 12.5 and 18 HP, close to the original 12 and 18.
    seedHealthFraction: [0.08, 0.12],
    seedPowerMultiplier: [1.5, 2],
    renewalHealing: [0.03, 0.04],
    groveHealing: [0.04, 0.06],
    buddingLife: [0.1, 0.2],
    overflowConversion: [0.2, 0.35],
    overflowCap: [0.03, 0.05],
    sharedRoots: [0.15, 0.25],
    thornShelter: [0.05, 0.09],
    steadyGrowth: [0.08, 0.14],
    graspingSanctuary: [0.02, 0.035],
  },
} as const;
