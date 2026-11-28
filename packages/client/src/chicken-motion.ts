// Existing decorative chicken reactions use hysteresis (70px start/100px stop) so a nearby player does not toggle panic every frame.
export const CHICKEN_MOTION = {
  maxStepMs: 100,
  panicExitRadius: 100,
  panicEnterRadius: 70,
  fleeSpeed: 80,
  returnSpeed: 10,
  panicStepMs: 70,
  walkingStepMs: 180,
  // Four painted poses alternate both feet at walk and panic speeds.
  walkFrames: 4,
  movingThreshold: 0.5,
} as const;
