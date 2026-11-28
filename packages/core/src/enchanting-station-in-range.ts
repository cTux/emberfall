import { ENCHANTING_STATION } from './enchanting-station.ts';
import { forestDistance } from './forest-distance.ts';
import { COLLISION } from './definitions/collision.ts';
import { INTERACTION_RADIUS } from './definitions/worlds/forest.ts';
import { MAGE_TOWER } from './mage-tower.ts';
import { buildingDoorway } from './building-doorway.ts';

export function enchantingStationInRange(player: {
  x: number;
  y: number;
  scene?: string;
  hitpoints: number;
}) {
  if (player.scene || player.hitpoints <= 0) {
    return false;
  }

  const feet = { x: player.x, y: player.y + COLLISION.feetOffset };

  return [buildingDoorway(MAGE_TOWER), ENCHANTING_STATION].some((point) => {
    return !!point && forestDistance(feet, point) < INTERACTION_RADIUS;
  });
}
