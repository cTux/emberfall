import { COLLISION } from '../definitions/collision.ts';

import { game, type createGame } from '../game.ts';
import { DEFAULT_TACTICS, PERCENT } from '@emberfall/core/contracts';
import { wrappedDelta, wrap } from '@emberfall/core/geometry';
import { BEAR_DEFINITION } from '../definitions/entities/companions.ts';
import { FOREST, forestDistance } from '../scene.ts';
import { ARENA, moveActor } from '../world.ts';
import { ENEMY_STATS, moveEnemies } from '../enemies.ts';
import type { Player, SceneState, Enemy } from '@emberfall/core/contracts';
import { companionDecisions, decideCompanion } from './companion-decision.ts';
import { PLAYER_ATTACK_DURATION } from './constants.ts';
import { nearestEnemyAngle } from './aim.ts';
import { slash } from './melee.ts';
import { partyTalentBuffs } from '../talent-redesign/party-talent-buffs.ts';
import { tickTalentCompanions } from '../talent-redesign/tick-talent-companions.ts';
import { redesignRank } from '../talent-redesign/redesign-rank.ts';

// Preserve the Bear's 48-unit damage body throughout Beastbond.
const BEAR_SIZE = 48;
// Existing distance presets map the tactics labels to increasing hundred-pixel hunt bands.
const COMPANION_HUNT_RADIUS = { close: 100, medium: 200, far: 300 } as const;
// Ignore sub-millipixel movement so numerical jitter does not play walking animations.
const COMPANION_MOVEMENT_EPSILON = 0.001;

type Game = ReturnType<typeof createGame>;
export function tickCompanion(
  player: Player,
  scene: SceneState | undefined,
  now: number,
  dt: number,
  context: Game = game,
) {
  if (redesignRank(player, 'Boar Bond') || redesignRank(player, 'Elemental Bond') || player.imp) {
    tickTalentCompanions(player, scene, now, dt, context);

    if (player.classId !== 'druid') {
      return;
    }
  }

  if (!context.registries.classes.require(player.classId ?? 'warrior').companion) {
    player.bear = undefined;

    return;
  }

  const bear = (player.bear ??= {
    id: `bear:${player.id}`,
    name: BEAR_DEFINITION.name,
    x: player.x,
    y: player.y,
    hitpoints: player.maxHitpoints * BEAR_DEFINITION.healthMultiplier,
    maxHitpoints: player.maxHitpoints * BEAR_DEFINITION.healthMultiplier,
    returning: false,
  });
  bear.moving = false;
  const stats = context.rules.companionStats(player, now);
  bear.range = stats.range;
  bear.size = BEAR_SIZE;
  const max = stats.maxHitpoints;

  if (bear.hitpoints > 0) {
    bear.hitpoints += Math.max(0, max - partyTalentBuffs.unbuffedMaximum(bear));
  }

  partyTalentBuffs.reconcileHealth(bear, now, scene, max);
  bear.hitpoints = Math.min(bear.hitpoints, bear.maxHitpoints);

  if (bear.hitpoints <= 0) {
    companionDecisions.delete(bear);
    bear.resurrectAt ??= now + BEAR_DEFINITION.resurrectionMs;

    if (now < bear.resurrectAt) {
      return;
    }

    bear.hitpoints = max;
    bear.x = player.x;
    bear.y = player.y;
    bear.resurrectAt = undefined;
    bear.hurtAt = undefined;
    bear.attackAt = undefined;
    bear.returning = false;
  }

  if (player.hitpoints <= 0) {
    return;
  }

  const forest = player.scene === 'forest';
  const tactics = player.tactics ?? DEFAULT_TACTICS;
  const preferredRadius = COMPANION_HUNT_RADIUS[tactics.distance];
  const huntRadius =
    tactics.stance === 'protect'
      ? Math.min(COMPANION_HUNT_RADIUS.close, preferredRadius)
      : tactics.stance === 'aggressive'
        ? preferredRadius
        : Math.min(BEAR_DEFINITION.huntRadius, preferredRadius);
  const distance = forestDistance(bear, player);

  if (distance > BEAR_DEFINITION.teleportRadius) {
    bear.x = player.x;
    bear.y = player.y;
    bear.returning = false;
    bear.attackAt = undefined;
    companionDecisions.delete(bear);

    return;
  }

  if (distance > huntRadius) {
    bear.returning = true;
  }

  if (bear.returning && distance <= BEAR_DEFINITION.returnRadius) {
    bear.returning = false;
  }

  const decision = decideCompanion(bear, player, scene, now, huntRadius);
  const target =
    decision.target &&
    decision.target.hitpoints > 0 &&
    scene?.phase === 'active' &&
    scene.enemies.includes(decision.target) &&
    forestDistance(decision.target, player) <= huntRadius &&
    tactics.stance !== 'passive'
      ? decision.target
      : undefined;
  const destination =
    bear.returning || decision.following || (decision.target && !target)
      ? player
      : decision.destination;
  const heading = Math.atan2(
    wrappedDelta(destination.y, bear.y, FOREST.height),
    wrappedDelta(destination.x, bear.x, FOREST.width),
  );
  const startX = bear.x,
    startY = bear.y;
  const destinationDistance = forestDistance(bear, destination);

  if (destination !== player || destinationDistance > BEAR_DEFINITION.returnRadius) {
    const speed =
      ARENA.speed * (1 + context.rules.characterStats(player).bonuses.movementSpeed / PERCENT);

    if (forest) {
      const body: Enemy = {
        id: 1,
        x: bear.x,
        y: bear.y,
        hitpoints: bear.hitpoints,
        angle: heading,
        archetype: 'runner',
      };
      moveEnemies([body], [destination], (dt * speed) / ENEMY_STATS.runner.speed, now);
      bear.x = body.x;
      bear.y = body.y;
    } else {
      const travel = Math.min(
        Math.max(
          0,
          destinationDistance - (destination === player ? BEAR_DEFINITION.returnRadius : 0),
        ),
        speed * Math.max(0, dt),
      );
      const next = moveActor(
        { x: bear.x, y: bear.y + COLLISION.feetOffset },
        Math.cos(heading) * travel,
        Math.sin(heading) * travel,
        COLLISION.companionRadius,
        true,
        false, // Follow through village fixtures, while retaining tree collision.
      );
      bear.x = next.x;
      bear.y = wrap(next.y - COLLISION.feetOffset, ARENA.height);
    }
  }

  bear.moving = Math.hypot(bear.x - startX, bear.y - startY) > COMPANION_MOVEMENT_EPSILON;

  if (bear.moving) {
    bear.attackAngle = heading;
  }

  if (target) {
    bear.attackAngle = nearestEnemyAngle(bear, [target], heading);
  }

  if (forestDistance(bear, player) > huntRadius && forest) {
    bear.returning = true;
  }

  if (!target || bear.returning || !scene) {
    bear.attackAt = undefined;

    return;
  }

  if (!stats.hasWeapon || !Number.isFinite(stats.attackIntervalMs)) {
    bear.attackAt = undefined;

    return;
  }

  if (bear.attackAt === undefined || now - bear.attackAt >= stats.attackIntervalMs) {
    bear.attackAt = now;
  }

  if (now - bear.attackAt < PLAYER_ATTACK_DURATION) {
    slash(scene, bear, player, now, context);
  }
}
