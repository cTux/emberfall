import type { Game } from './game.ts';
import type { Player, Enemy } from '@emberfall/core/contracts';
import { game } from '../game.ts';
import { playerAttackTarget } from './player-attack-target.ts';
import { wrappedDelta } from '@emberfall/core/geometry';
import { FOREST } from '../scene.ts';
import { nearestEnemyAngle } from './aim.ts';

export function playerAimAngle(player: Player, enemies: Enemy[], context: Game = game) {
  if (player.autoTarget === false) {
    return player.aimX !== undefined && player.aimY !== undefined
      ? Math.atan2(
          wrappedDelta(player.aimY, player.y, FOREST.height),
          wrappedDelta(player.aimX, player.x, FOREST.width),
        )
      : (player.attackAngle ?? 0);
  }

  const target = playerAttackTarget(
    player,
    enemies,
    context.rules.characterStats(player).range,
    context,
  );

  return target
    ? nearestEnemyAngle(player, [target], player.attackAngle)
    : (player.attackAngle ?? 0);
}
