import { ENCHANTING_STATION } from './enchanting-station.ts';
import { forestDistance } from './forest-distance.ts';
import { COLLISION } from './definitions/collision.ts';
import { INTERACTION_RADIUS } from './definitions/worlds/forest.ts';

export function enchantingStationInRange(player: {
  x: number;
  y: number;
  scene?: string;
  hitpoints: number;
}) {
  return (
    !player.scene &&
    player.hitpoints > 0 &&
    !!ENCHANTING_STATION &&
    forestDistance({ x: player.x, y: player.y + COLLISION.feetOffset }, ENCHANTING_STATION) <
      INTERACTION_RADIUS
  );
}
