import type { Enemy, Player, PlayerShot, SceneState } from '@emberfall/core/contracts';
import { hitEnemy } from '../combat/hit-enemy.ts';
import { applyTalentAilment } from '../apply-talent-ailment.ts';
import type { Game } from '../talent-combat-game.ts';

const appliedVolleys = new WeakMap<Enemy, Map<string, number>>();

export function impImpact(
  scene: SceneState,
  enemy: Enemy,
  owner: Player,
  shot: PlayerShot,
  now: number,
  context: Game,
) {
  if (!shot.imp) {
    return;
  }

  hitEnemy(
    scene,
    enemy,
    shot.imp.damage,
    owner,
    now,
    undefined,
    'fire',
    false,
    'Imp',
    undefined,
    context,
  );
  const volley = shot.castAt ?? now;
  const casters = appliedVolleys.get(enemy) ?? new Map<string, number>();

  if (
    enemy.hitpoints > 0 &&
    casters.get(owner.id) !== volley &&
    context.random() < shot.imp.igniteChance
  ) {
    casters.set(owner.id, volley);
    appliedVolleys.set(enemy, casters);
    applyTalentAilment(
      enemy,
      owner,
      'burn',
      1,
      now,
      undefined,
      context.rules.characterStats(owner, now),
    );
  }
}
