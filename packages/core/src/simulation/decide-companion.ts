import { companionDecisions } from './companion-decisions.ts';
import type { Bear, Player, SceneState } from '@emberfall/core/contracts';

// Existing hazard margins start avoidance before contact and move the bear beyond the telegraph edge.
import { DEFAULT_TACTICS, MILLISECONDS_PER_SECOND } from '@emberfall/core/contracts';
import { wrappedDelta, wrap } from '@emberfall/core/geometry';
import { BEAR_DEFINITION } from '../definitions/entities/companions.ts';
import { forestDistance, FOREST } from '../scene.ts';
import { attackTarget } from '../tactics.ts';

// Existing hazard margins start avoidance before contact and move the bear beyond the telegraph edge.
const HAZARD_CLEARANCE = { warning: 12, destination: 16 } as const;

// Existing 350 ms lookahead and thirty-pixel corridor balance useful prediction against distant dodges.
const PROJECTILE_DODGE = { lookaheadSeconds: 0.35, corridorRadius: 30, sideStep: 40 } as const;

export function decideCompanion(
  bear: Bear,
  player: Player,
  scene: SceneState | undefined,
  now: number,
  huntRadius: number,
) {
  const tactics = player.tactics ?? DEFAULT_TACTICS;
  const forest = player.scene === 'forest';
  let decision = companionDecisions.get(bear);

  if (
    !decision ||
    now - decision.at >= BEAR_DEFINITION.decisionMs ||
    decision.scene !== scene ||
    decision.forest !== forest ||
    decision.tactics !== tactics
  ) {
    const candidates =
      scene?.enemies.filter((e) => {
        return forestDistance(e, player) <= huntRadius;
      }) ?? [];
    const assist =
      tactics.companionTarget === 'assist'
        ? candidates.find((e) => {
            return e.id === player.attackTargetId && e.hitpoints > 0;
          })
        : undefined;
    const target =
      tactics.stance !== 'passive' &&
      (forest || scene?.training) &&
      scene?.phase === 'active' &&
      !bear.returning
        ? (assist ??
          attackTarget(
            tactics.companionTarget === 'nearOwner' ? player : bear,
            candidates,
            Infinity,
            tactics.companionTarget === 'nearOwner' ? DEFAULT_TACTICS : tactics,
            decision?.target?.id,
          ))
        : undefined;
    let destination: { x: number; y: number; hitpoints: number } = target ?? player;
    let stoppingDistance = 0;
    const heading = Math.atan2(
      wrappedDelta(destination.y, bear.y, FOREST.height),
      wrappedDelta(destination.x, bear.x, FOREST.width),
    );
    bear.attackAngle = heading;

    if (target) {
      const spacing = BEAR_DEFINITION.spacing;

      if (forestDistance(bear, target) >= spacing) {
        // A detour may reach claw range from another side of the target.
        stoppingDistance = spacing;
      } else {
        destination = {
          x: wrap(target.x - Math.cos(heading) * spacing, FOREST.width),
          y: wrap(target.y - Math.sin(heading) * spacing, FOREST.height),
          hitpoints: 1,
        };
      }
    }

    const danger =
      tactics.avoidHazards && forest && scene?.phase === 'active'
        ? scene.enemies.find((e) => {
            return (
              e.hitpoints > 0 &&
              e.attack &&
              e.attack.endsAt >= now &&
              forestDistance(bear, e.attack) < e.attack.radius + HAZARD_CLEARANCE.warning
            );
          })?.attack
        : undefined;

    if (danger) {
      stoppingDistance = 0;
      const away =
        forestDistance(bear, danger) < 1
          ? heading + Math.PI
          : Math.atan2(
              wrappedDelta(bear.y, danger.y, FOREST.height),
              wrappedDelta(bear.x, danger.x, FOREST.width),
            );
      destination = {
        x: wrap(
          danger.x + Math.cos(away) * (danger.radius + HAZARD_CLEARANCE.destination),
          FOREST.width,
        ),
        y: wrap(
          danger.y + Math.sin(away) * (danger.radius + HAZARD_CLEARANCE.destination),
          FOREST.height,
        ),
        hitpoints: 1,
      };
    }

    if (tactics.avoidHazards && forest && scene?.phase === 'active') {
      const shot = scene.projectiles?.find((s) => {
        const dx = wrappedDelta(bear.x, s.x, FOREST.width),
          dy = wrappedDelta(bear.y, s.y, FOREST.height);
        const speedSquared = s.vx * s.vx + s.vy * s.vy;

        if (s.expiresAt <= now || speedSquared === 0) {
          return false;
        }

        const time = (dx * s.vx + dy * s.vy) / speedSquared;

        return (
          time >= 0 &&
          time <=
            Math.min(
              PROJECTILE_DODGE.lookaheadSeconds,
              (s.expiresAt - now) / MILLISECONDS_PER_SECOND,
            ) &&
          Math.hypot(dx - s.vx * time, dy - s.vy * time) < PROJECTILE_DODGE.corridorRadius
        );
      });

      if (shot) {
        stoppingDistance = 0;
        const speed = Math.hypot(shot.vx, shot.vy);
        const side =
          wrappedDelta(bear.x, shot.x, FOREST.width) * -shot.vy +
            wrappedDelta(bear.y, shot.y, FOREST.height) * shot.vx >=
          0
            ? 1
            : -1;
        destination = {
          x: wrap(bear.x - (shot.vy / speed) * PROJECTILE_DODGE.sideStep * side, FOREST.width),
          y: wrap(bear.y + (shot.vx / speed) * PROJECTILE_DODGE.sideStep * side, FOREST.height),
          hitpoints: 1,
        };
      }
    }

    decision = {
      at: now,
      scene,
      forest,
      tactics,
      target,
      following: destination === player,
      stoppingDistance,
      destination: { ...destination },
    };
    companionDecisions.set(bear, decision);
  }

  return decision;
}
