// Existing pickup artwork is baked at forty pixels; its small coin/mote drawing is authored in that space.
export const LOOT_STYLE = {
  spritePixels: 40,
  goldRadius: 4,
  moteRadius: 3.5,
  // Retain the authored shadow and sprite anchors relative to the drop feet.
  shadowOffset: 2,
  // A 50-unit beam clears the item silhouette while its 8-unit width leaves space for nearby loot.
  beamHeight: 50,
  beamWidth: 8,
  // Bring the color in after the top third and let it peak just above the pickup.
  beamUpperStop: 0.35,
  beamPeakStop: 0.8,
  // The 26-by-12 ring extends past the 20-unit icon and reads as a footprint on the ground.
  ringRadiusX: 13,
  ringRadiusY: 6,
  // A 4-unit outline leaves a 1-unit dark edge outside each side of the 2-unit rarity stroke.
  ringOutlineWidth: 4,
  ringStrokeWidth: 2,
  ringOutline: '#11150f',
  iconHalfWidth: 10,
  itemOffset: 18,
  pickupOffset: 16,
  fallbackHalfWidth: 20,
  fallbackOffset: 24,
  // Keep drops below the viewport until the top of their beam also leaves it.
  cullMargin: 50,
  feetOffset: 15,
  // Preserve the original decaying drop bounce and event-dependent phase.
  bouncePeriodMs: 190,
  phasePerDrop: 0.7,
  idleBounce: 4,
  initialBounce: 7,
  bounceDecayMs: 650,
  // The pickup atlas has four animation columns and separate gold/experience rows.
  frames: 4,
  frameMs: 170,
  phaseMsPerDrop: 70,
  goldRow: 1,
  experienceRow: 2,
} as const;
