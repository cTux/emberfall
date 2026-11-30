import type { Game } from './game.ts';
import { playerAimAngle } from './player-aim-angle.ts';
import { playerAttackTarget } from './player-attack-target.ts';
import { castInputs } from './cast-inputs.ts';
import type { SceneState, Player } from '@emberfall/core/contracts';
import { game } from '../game.ts';
import { tickTalentEffects } from '../talent-effects.ts';
import { fireClassAttack, tickPlayerShots } from '../class-combat.ts';
import { inTrainingZone } from '../world.ts';
import { smoothAttackAngle } from './aim.ts';
import { swordHits, slash } from './melee.ts';

// Buffer two simulation ticks of early requests to tolerate normal command/tick phase differences.

export function tickPlayerCombat(
  scene: SceneState,
  alive: Player[],
  now: number,
  dt: number,
  context: Game = game,
) {
  tickTalentEffects(scene, alive, now);

  for (const player of alive) {
    const stats = context.rules.characterStats(player, now);
    const target =
      player.autoTarget === false
        ? undefined
        : playerAttackTarget(player, scene.enemies, stats.range, context);
    player.attackTargetId = target?.id;
    const ability = context.registries.abilities.require(
      context.registries.classes.require(player.classId ?? 'warrior').attack,
    );

    if (
      !stats.hasWeapon ||
      !Number.isFinite(stats.attackIntervalMs) ||
      (scene.training && !inTrainingZone(player))
    ) {
      player.attackAt = undefined;
      continue;
    }

    const attacking = player.autoAttack !== false;

    if (
      attacking &&
      (ability.kind === 'slash' || player.autoTarget === false || target) &&
      (player.attackAt === undefined || now - player.attackAt >= stats.attackIntervalMs)
    ) {
      player.attackAt =
        ability.kind === 'slash'
          ? now - ((now - (player.attackAt ?? now)) % stats.attackIntervalMs)
          : now;
      player.attackId = undefined;
    }

    const age = player.attackAt === undefined ? Infinity : now - player.attackAt;

    if (player.attackAt === undefined || age < 0 || age >= ability.durationMs) {
      player.attackAngle = smoothAttackAngle(
        player.attackAngle,
        playerAimAngle(player, scene.enemies, context),
        dt,
        ability.aimSmoothingSeconds,
      );
      continue;
    }

    let swing = swordHits.get(player);
    const freshSwing = !swing || swing.at !== player.attackAt || swing.sceneId !== scene.id;

    if (freshSwing) {
      swing = { sceneId: scene.id, at: player.attackAt, enemies: new Set() };
      swordHits.set(player, swing);
    }

    if (ability.kind !== 'slash') {
      if (freshSwing) {
        const request = castInputs.get(player);
        const angle = fireClassAttack(
          scene,
          request && request.id === player.attackId
            ? {
                ...player,
                autoTarget: request.autoTarget,
                aimX: request.aimX,
                aimY: request.aimY,
              }
            : player,
          now,
          context,
        );
        player.attackAngle = angle ?? player.attackAngle;
        castInputs.delete(player);
      }

      continue;
    }

    player.attackAngle = playerAimAngle(player, scene.enemies, context);
    slash(scene, player, player, now, context);

    if (!scene.training) {
      scene.enemies = scene.enemies.filter((e) => {
        return e.hitpoints > 0;
      });
    }
  }

  tickPlayerShots(scene, alive, now, dt, context);

  if (!scene.training) {
    scene.enemies = scene.enemies.filter((e) => {
      return e.hitpoints > 0;
    });
  }
}
