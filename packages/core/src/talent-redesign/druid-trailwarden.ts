import type { CombatCast } from './combat-cast.ts';
import type { Enemy, Player } from '@emberfall/core/contracts';
import { wrap, wrappedDelta } from '@emberfall/core/geometry';
import { FOREST, forestDistance } from '../scene.ts';
import { combatMemory } from './combat-memory.ts';

// Two rank values start at the reviewed playtest baseline for each named effect.
const RANK = {
  passageLength: [250, 300],
  passageSpeed: [0.1, 0.15],
  gateTargets: [3, 4],
  gateSlow: [0.15, 0.2],
  rallyRange: [300, 400],
  rallyMs: [3000, 4000],
  clearRange: [250, 320],
  clearTargets: [2, 3],
  clearSpeed: [0.1, 0.15],
  routeMemory: [0.2, 0.35],
  openTrail: [0.06, 0.1],
  trailSense: [500, 1000],
  tailwind: [750, 1250],
  gateMarkers: [0.1, 0.2],
} as const;

// A short movement corridor gives time to reposition through an enemy telegraph.
const TRAIL = {
  passageWidth: 60,
  trailMs: 4000,
  pulseMs: 250,
  gateLength: 135,
  gateWidth: 30,
  gateMs: 3000,
  gateSlowMs: 1500,
  clearMs: 1500,
} as const;

function allies(cast: CombatCast) {
  return cast.players.filter((player) => {
    return (
      player.hitpoints > 0 &&
      !player.reconnecting &&
      player.scene === cast.player.scene &&
      player.runId === cast.player.runId &&
      (player === cast.player || (!!cast.player.partyId && player.partyId === cast.player.partyId))
    );
  });
}

function bounds(
  start: Player | { x: number; y: number },
  end: { x: number; y: number },
  length: number,
  width: number,
) {
  const angle = Math.atan2(
    wrappedDelta(end.y, start.y, FOREST.height),
    wrappedDelta(end.x, start.x, FOREST.width),
  );
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);

  return (point: { x: number; y: number }) => {
    const x = wrappedDelta(point.x, start.x, FOREST.width);
    const y = wrappedDelta(point.y, start.y, FOREST.height);
    const along = x * dx + y * dy;

    return along >= 0 && along <= length && Math.abs(x * dy - y * dx) <= width;
  };
}

export const druidTrailwarden: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Safe Passage',
    (cast) => {
      const duration = TRAIL.trailMs + cast.learned('Trail Sense', RANK.trailSense, 0);
      const linger = TRAIL.pulseMs + cast.learned('Tailwind', RANK.tailwind, 0);
      const inside = bounds(
        { ...cast.player },
        cast.aim,
        cast.at(RANK.passageLength),
        TRAIL.passageWidth,
      );
      const refresh = (at: number) => {
        for (const ally of allies(cast).filter(inside)) {
          combatMemory.speed(cast.scene, ally, cast.at(RANK.passageSpeed), at + linger);
        }
      };

      refresh(cast.now);
      cast.repeat(TRAIL.pulseMs, duration / TRAIL.pulseMs, refresh);
      cast.visual(cast.player, duration);
    },
  ],
  [
    'Bramble Gate',
    (cast) => {
      const inside = bounds(
        cast.aim,
        cast.player,
        TRAIL.gateLength,
        TRAIL.gateWidth * (1 + cast.learned('Gate Markers', RANK.gateMarkers, 0)),
      );
      const crossed = new Set<Enemy>();
      const cap = cast.at(RANK.gateTargets);
      cast.repeat(TRAIL.pulseMs, TRAIL.gateMs / TRAIL.pulseMs, (at) => {
        for (const enemy of cast.scene.enemies) {
          if (crossed.size >= cap) {
            return;
          }

          if (
            enemy.hitpoints > 0 &&
            enemy.kind !== 'boss' &&
            !crossed.has(enemy) &&
            inside(enemy)
          ) {
            crossed.add(enemy);
            combatMemory.slow(enemy, cast.at(RANK.gateSlow), at + TRAIL.gateSlowMs);
          }
        }
      });
      cast.visual(cast.aim, TRAIL.gateMs);
    },
  ],
  [
    'Rally Point',
    (cast) => {
      const reach = cast.at(RANK.rallyRange);
      const distance = forestDistance(cast.player, cast.aim);
      const ratio = distance > reach ? reach / distance : 1;
      const x = wrap(
        cast.player.x + wrappedDelta(cast.aim.x, cast.player.x, FOREST.width) * ratio,
        FOREST.width,
      );
      const y = wrap(
        cast.player.y + wrappedDelta(cast.aim.y, cast.player.y, FOREST.height) * ratio,
        FOREST.height,
      );
      cast.visual({ x, y }, cast.at(RANK.rallyMs));
    },
  ],
  [
    'Clear Path',
    (cast) => {
      // Current PvE has no taggable slow on players. Use the reviewed group speed fallback.
      const reach = cast.at(RANK.clearRange);
      const cap = cast.at(RANK.clearTargets);
      const speed = cast.at(RANK.clearSpeed);
      const duration = TRAIL.clearMs * (1 + cast.learned('Route Memory', RANK.routeMemory, 0));
      const targets = allies(cast).filter((ally) => {
        return ally !== cast.player && forestDistance(ally, cast.player) <= reach;
      });
      combatMemory.speed(
        cast.scene,
        cast.player,
        speed + cast.learned('Open Trail', RANK.openTrail, 0),
        cast.now + duration,
      );

      for (const ally of targets.slice(0, cap)) {
        combatMemory.speed(cast.scene, ally, speed, cast.now + duration);
      }
    },
  ],
]);
