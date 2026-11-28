// The approach is 24 world units in front of the building's sprite anchor.
const DOOR_APPROACH_OFFSET = 24;

export function buildingDoorway(building: { doorX: number; y: number }) {
  return { x: building.doorX, y: building.y + DOOR_APPROACH_OFFSET };
}
