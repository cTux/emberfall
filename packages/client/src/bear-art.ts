// Bear sheet rows/columns and display bounds preserve the packaged cub's existing foot anchor and scale.
export const BEAR_ART = {
  fallenFrame: 7,
  windupFrame: 5,
  releaseFrame: 6,
  stepMs: 120,
  walkFrames: 4,
  baseSize: 48,
  cell: 64,
  footOffset: 15,
  shadowFootOffset: 3,
  width: 42.5,
  height: 40,
  // Offset from the companion's simulation point to the top of its 40-unit canvas.
  verticalOffset: 22,
  deadOpacity: 0.3,
  healthOffset: 53,
  claws: 3,
  clawStroke: 3,
} as const;
