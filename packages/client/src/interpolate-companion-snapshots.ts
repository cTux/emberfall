import type { Bear, Player } from '@emberfall/core/contracts';

// Keep established companion terrain steering and ignore fractional render jitter.
const COMPANION = { radius: 8, movementEpsilon: 0.001 } as const;

export function interpolateCompanionSnapshots(
  players: Player[],
  newer: Player[],
  interpolate: (
    previous: Bear,
    next: Bear,
    forest: boolean,
    radius: number,
  ) => { x: number; y: number; dx: number; dy: number },
) {
  const byId = new Map(
    newer.map((player) => {
      return [player.id, player];
    }),
  );

  for (const player of players) {
    const next = byId.get(player.id);

    for (const key of ['bear', 'imp'] as const) {
      const body = player[key];
      const nextBody = next?.[key];

      if (
        !body ||
        !nextBody ||
        body.id !== nextBody.id ||
        body.hitpoints <= 0 ||
        nextBody.hitpoints <= 0
      ) {
        continue;
      }

      const point = interpolate(body, nextBody, player.scene === 'forest', COMPANION.radius);
      body.x = point.x;
      body.y = point.y;
      body.moving = Math.hypot(point.dx, point.dy) > COMPANION.movementEpsilon;
    }
  }
}
