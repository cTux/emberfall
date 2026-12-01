export const warriorDefenseTuning = {
  // Shield Bash trades some burst for a stun, and percentage-based defenses scale with incoming threats.
  rank: {
    bashDamage: [1.8, 2.4],
    bashStunMs: [500, 750],
    challengeMs: [2000, 3000],
    challengeBarrier: [0.08, 0.12],
    challengeTargets: [3, 4],
    braceReduction: [0.18, 0.25],
    wallReduction: [0.2, 0.3],
    warningMs: [2000, 3000],
    bannerRadius: [140, 170],
    bannerReduction: [0.12, 0.18],
    shieldFragments: [0.03, 0.05],
    lastingGuard: [500, 1000],
    unbroken: [0.05, 0.08],
    holdTheLine: [0.15, 0.2],
    coveringCounter: [0.1, 0.2],
    steadyOrders: [0.1, 0.15],
    clearTheLine: [0.06, 0.1],
    bannerReach: [10, 20],
  },
  // Rewards counterattacking after a barrier fully absorbs damage.
  reprisal: [0.03, 0.05],
} as const;
