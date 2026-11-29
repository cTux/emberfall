import type { Enemy } from '@emberfall/core/contracts';
import { wrap, wrappedDelta } from '@emberfall/core/geometry';
import { game, type createGame } from '../game.ts';
import { FOREST, moveForestActor } from '../scene.ts';
import { COLLISION } from '../definitions/collision.ts';

// Elites resist half the displacement. Bosses and frozen enemies keep their position.
const ELITE_DISTANCE_FACTOR = 0.5;

export function applyTalentDisplacement({
  enemy,
  origin,
  distance,
  now,
  context = game,
}: {
  enemy: Enemy;
  origin: { x: number; y: number };
  distance: number;
  now: number;
  context?: ReturnType<typeof createGame>;
}) {
  if (enemy.hitpoints <= 0 || enemy.kind === 'boss' || (enemy.controlledUntil ?? 0) > now) {
    return false;
  }

  const dx = wrappedDelta(enemy.x, origin.x, FOREST.width);
  const dy = wrappedDelta(enemy.y, origin.y, FOREST.height);
  const length = Math.hypot(dx, dy);

  if (length === 0) {
    return false;
  }

  const resisted = enemy.kind === 'elite' ? distance * ELITE_DISTANCE_FACTOR : distance;
  const stride = resisted > 0 ? resisted : Math.max(-length, resisted);
  const radius = context.registries.enemies.require(enemy.archetype ?? 'skeleton').radius;
  const next = moveForestActor(
    { x: enemy.x, y: enemy.y + COLLISION.feetOffset },
    (dx / length) * stride,
    (dy / length) * stride,
    radius,
  );
  const y = wrap(next.y - COLLISION.feetOffset, FOREST.height);
  const moved = next.x !== enemy.x || y !== enemy.y;
  enemy.x = next.x;
  enemy.y = y;

  return moved;
}
