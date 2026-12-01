export const mageFrostTuning = {
  // Ice Lance carries more single-target damage because Frost Nova also applies Chill and controls a group.
  rank: {
    novaDamage: [1.8, 2.3],
    novaRadius: [125, 150],
    novaStacks: [3, 4],
    novaSlow: [0.15, 0.2],
    lanceDamage: [3.8, 4.8],
    lanceStacks: [2, 3],
    wallTargets: [3, 4],
    wallSlow: [0.2, 0.25],
    coldReversal: [0.08, 0.12],
    frozenPerimeter: [1, 2],
    shatteringIce: [0.15, 0.25],
    fracturePoint: [0.1, 0.18],
    frostbite: [1, 2],
    iceShards: [1, 2],
  },
} as const;
