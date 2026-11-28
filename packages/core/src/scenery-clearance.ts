// Existing margins leave entrances, training space and torch flames free of scenery.
export const SCENERY_CLEARANCE = {
  training: 35,
  path: 55,
  buildingX: 100,
  buildingAbove: 130,
  buildingBelow: 65,
  // Keep the eastern desk and the canopy-height approach around Iona visible at the remote tower.
  mageTower: { width: 120, below: 156 },
  torch: 45,
  separation: 48,
} as const;
