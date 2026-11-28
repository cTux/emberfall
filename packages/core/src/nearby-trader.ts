import { TRADER_IDS } from '@emberfall/core/contracts';
import { COLLISION } from './definitions/collision.ts';
import { INTERACTION_RADIUS } from './definitions/worlds/forest.ts';
import { VILLAGE_DEFINITION } from './definitions/worlds/village.ts';
import { forestDistance } from './forest-distance.ts';

type Trader = { id: string; name: string; x: number; y: number };

export function nearbyTrader(
  player: { x: number; y: number; scene?: string; hitpoints: number },
  npcs: readonly Trader[] = VILLAGE_DEFINITION.villagers,
) {
  if (player.scene || player.hitpoints <= 0) {
    return undefined;
  }

  const feet = { x: player.x, y: player.y + COLLISION.feetOffset };
  let nearest: Trader | undefined;
  let nearestDistance: number = INTERACTION_RADIUS;

  for (const npc of npcs) {
    const distance = forestDistance(feet, npc);

    if (
      distance < nearestDistance &&
      TRADER_IDS.some((id) => {
        return id === npc.id;
      })
    ) {
      nearest = npc;
      nearestDistance = distance;
    }
  }

  return nearest;
}
