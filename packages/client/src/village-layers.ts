import type { Player, SceneState } from '@emberfall/core/contracts';
import type { Scenery } from './village';
import type { createCritterMotion } from './critter-motion';

export function villageLayers(
  visibleScenery: Scenery[],
  players: Player[],
  critters: ReturnType<ReturnType<typeof createCritterMotion>>,
  training: SceneState | undefined,
  portal: { x: number; y: number },
) {
  return [
    {
      y: portal.y + 8,
      object: null,
      player: null,
      bear: null,
      critter: null,
      portal,
      dummy: null,
    },
    ...visibleScenery.map((object) => {
      return {
        y: object.y,
        object,
        player: null,
        bear: null,
        critter: null,
        portal: null,
        dummy: null,
      };
    }),
    ...players.map((player) => {
      return {
        y: player.y + 15,
        object: null,
        player,
        bear: null,
        critter: null,
        portal: null,
        dummy: null,
      };
    }),
    ...players.flatMap((p) => {
      return [p.bear, p.imp].flatMap((body) => {
        return body
          ? [
              {
                y: body.y + 18,
                object: null,
                player: null,
                bear: body,
                critter: null,
                portal: null,
                dummy: null,
              },
            ]
          : [];
      });
    }),
    ...critters.map((critter) => {
      return {
        y: critter.y,
        object: null,
        player: null,
        bear: null,
        critter,
        portal: null,
        dummy: null,
      };
    }),
    ...(training?.enemies ?? []).map((dummy) => {
      return {
        y: dummy.y + 15,
        object: null,
        player: null,
        bear: null,
        critter: null,
        portal: null,
        dummy,
      };
    }),
  ].sort((a, b) => {
    return a.y - b.y;
  });
}

export type VillageLayer = ReturnType<typeof villageLayers>[number];
