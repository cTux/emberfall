import {
  appendSceneEntities,
  type Bear,
  type Enemy,
  type Player,
  type SceneState,
} from '@emberfall/core/contracts';
import { wrappedDelta } from '@emberfall/core/geometry';
import { FOREST } from '../scene.ts';
import { projectileAngle } from '../combat/projectile-angle.ts';
import { summonMemory } from './summon-memory.ts';
import { enemyHitbox } from '../hitboxes.ts';
import type { Game } from '../talent-combat-game.ts';

// Keep both bolts near the target's body at maximum range, including small enemies.
const IMP_SPREAD_RADIANS = 0.045;

export function launchImpVolley(
  scene: SceneState,
  owner: Player,
  imp: Bear,
  enemy: Enemy,
  now: number,
  context: Game,
) {
  const state = summonMemory.get(imp);

  if (!state?.impDamage || !state.projectiles) {
    return;
  }

  const target = enemyHitbox(enemy, context);
  const heading = Math.atan2(
    wrappedDelta(target.y, imp.y, FOREST.height),
    wrappedDelta(target.x, imp.x, FOREST.width),
  );
  const damage = state.impDamage * (1 + (state.firstVolley ?? 0));
  const count = state.projectiles;
  state.firstVolley = 0;

  for (let index = 0; index < count; index++) {
    appendSceneEntities(scene, 'playerShots', {
      id: ++scene.sequence,
      ownerId: owner.id,
      castAt: now,
      kind: 'fireball',
      imp: { damage, igniteChance: state.igniteChance ?? 0 },
      x: imp.x,
      y: imp.y,
      angle: projectileAngle(heading, index, count, IMP_SPREAD_RADIANS),
      remaining: imp.range ?? 0,
      hitIds: [],
    });
  }
}
