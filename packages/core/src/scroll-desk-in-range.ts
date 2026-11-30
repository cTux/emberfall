import { SCROLL_DESK } from './scroll-desk.ts';
import { forestDistance } from './forest-distance.ts';
import { COLLISION } from './definitions/collision.ts';
import { INTERACTION_RADIUS } from './definitions/worlds/forest.ts';

export function scrollDeskInRange(player: {
  x: number;
  y: number;
  scene?: string;
  hitpoints: number;
}) {
  return (
    !player.scene &&
    player.hitpoints > 0 &&
    !!SCROLL_DESK &&
    forestDistance({ x: player.x, y: player.y + COLLISION.feetOffset }, SCROLL_DESK) <
      INTERACTION_RADIUS
  );
}
