import type { Enemy, Player } from '@emberfall/core/contracts';
import { attackTarget } from '../tactics.ts';
import { enemyHitbox } from '../hitboxes.ts';
import { forestDistance } from '../scene.ts';
import { game } from '../game.ts';
import type { Game } from './game.ts';

export function playerAttackTarget(
  player: Player,
  enemies: Enemy[],
  range: number,
  context: Game = game,
) {
  const attack = context.registries.classes.require(player.classId ?? 'warrior').attack;
  const melee = context.registries.abilities.require(attack).kind === 'slash';

  return attackTarget(
    player,
    enemies,
    melee
      ? (enemy) => {
          const body = enemyHitbox(enemy, context);

          return forestDistance(player, body) <= range + body.radius;
        }
      : range,
    player.tactics,
    player.attackTargetId,
  );
}
