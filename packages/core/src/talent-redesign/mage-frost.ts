import type { CombatCast } from './combat-cast.ts';
import type { Enemy } from '@emberfall/core/contracts';
import { frostControl } from './frost-control.ts';
import { combatMemory } from './combat-memory.ts';
import { FOREST, forestDistance } from '../scene.ts';
import { wrappedDelta } from '@emberfall/core/geometry';
import { redesignRank } from './redesign-rank.ts';

// Ice Lance carries more single-target damage because Frost Nova also applies Chill and controls a group.
const RANK = {
  novaDamage: [1.8, 2.3],
  novaRadius: [125, 150],
  novaStacks: [3, 4],
  novaSlow: [0.15, 0.2],
  lanceDamage: [3.8, 4.8],
  lanceStacks: [2, 3],
  wallTargets: [3, 4],
  wallSlow: [0.2, 0.25],
  coldReversal: [0.08, 0.12],
  frozenPerimeter: [1, 2],
  shatteringIce: [0.15, 0.25],
  fracturePoint: [0.1, 0.18],
  frostbite: [1, 2],
  iceShards: [1, 2],
} as const;

// Chill and its short slows are separately timed so stacks never imply permanent movement loss.
const FROST = {
  maxNovaTargets: 5,
  aimRadius: 125,
  perimeterMs: 1000,
  slowMs: 2000,
  wallRadius: 115,
  wallHalfWidth: 24,
  wallPulseMs: 250,
  wallPulses: 12,
  wallSlowMs: 1500,
  shatterStacks: 6,
  fractureStacks: 10,
  fractureIntervalMs: 8000,
} as const;

function chill(cast: CombatCast, enemy: Enemy, stacks: number, now = cast.now) {
  frostControl.apply(enemy, cast.player, stacks, now, redesignRank(cast.player, 'Deep Freeze'));
}

export const mageFrost: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Frost Nova',
    (cast) => {
      const radius = cast.at(RANK.novaRadius);
      const reach = cast.reach(radius);
      const targets = cast.targets(cast.aim, radius).slice(0, FROST.maxNovaTargets);
      const defense = cast.learned('Cold Reversal', RANK.coldReversal, 0);

      for (const enemy of targets) {
        cast.hit(enemy, cast.at(RANK.novaDamage));
        chill(cast, enemy, cast.at(RANK.novaStacks));

        if (enemy.kind !== 'boss') {
          combatMemory.slow(enemy, cast.at(RANK.novaSlow), cast.now + FROST.slowMs);

          if (defense && enemy.kind !== 'elite') {
            cast.mark(enemy, 'cold-reversal', defense, cast.now + FROST.slowMs);
          }
        }
      }

      const perimeter = cast.learned('Frozen Perimeter', RANK.frozenPerimeter, 0);

      if (perimeter) {
        cast.after(FROST.perimeterMs, (at) => {
          for (const target of targets) {
            if (forestDistance(target, cast.aim) <= reach) {
              chill(cast, target, perimeter, at);
            }
          }
        });
      }

      cast.mark(cast.player, 'nova', reach, cast.now + FROST.slowMs);
      combatMemory.set(cast.scene, cast.player, 'nova-x', {
        until: cast.now + FROST.slowMs,
        value: cast.aim.x,
        remaining: 1,
      });
      combatMemory.set(cast.scene, cast.player, 'nova-y', {
        until: cast.now + FROST.slowMs,
        value: cast.aim.y,
        remaining: 1,
      });
    },
  ],
  [
    'Ice Lance',
    (cast) => {
      const enemy = cast.primary(FROST.aimRadius);

      if (!enemy) {
        return;
      }

      const current = frostControl.stacks(enemy, cast.player, cast.now);
      const shatter =
        current >= FROST.shatterStacks || frostControl.isOwnFreeze(enemy, cast.player, cast.now)
          ? cast.learned('Shattering Ice', RANK.shatteringIce, 0)
          : 0;
      const fracture = cast.learned('Fracture Point', RANK.fracturePoint, 0);
      const canFracture =
        fracture > 0 &&
        current >= FROST.fractureStacks &&
        (enemy.kind === 'boss' || enemy.kind === 'elite') &&
        !combatMemory.get(cast.scene, enemy, `${cast.player.id}:fracture`, cast.now);
      cast.hit(enemy, cast.at(RANK.lanceDamage) * (1 + shatter + (canFracture ? fracture : 0)));

      if (canFracture) {
        cast.mark(enemy, 'fracture', 1, cast.now + FROST.fractureIntervalMs);
      }

      const now = cast.now;
      const nova = combatMemory.get(cast.scene, cast.player, `${cast.player.id}:nova`, now);
      const x = combatMemory.get(cast.scene, cast.player, 'nova-x', now)?.value;
      const y = combatMemory.get(cast.scene, cast.player, 'nova-y', now)?.value;
      const frostbite =
        nova && x !== undefined && y !== undefined && forestDistance(enemy, { x, y }) <= nova.value
          ? cast.learned('Frostbite', RANK.frostbite, 0)
          : 0;
      chill(
        cast,
        enemy,
        cast.at(RANK.lanceStacks) + cast.learned('Ice Shards', RANK.iceShards, 0) + frostbite,
      );
    },
  ],
  [
    'Glacial Wall',
    (cast) => {
      const crossed = new Set<Enemy>();
      const cap = cast.at(RANK.wallTargets);
      const width = cast.reach(FROST.wallHalfWidth);
      const heading = Math.atan2(
        wrappedDelta(cast.aim.y, cast.player.y, FOREST.height),
        wrappedDelta(cast.aim.x, cast.player.x, FOREST.width),
      );
      const dx = Math.cos(heading);
      const dy = Math.sin(heading);
      cast.repeat(FROST.wallPulseMs, FROST.wallPulses, (at) => {
        const candidates = cast.targets(cast.aim, FROST.wallRadius).filter((enemy) => {
          const x = wrappedDelta(enemy.x, cast.aim.x, FOREST.width);
          const y = wrappedDelta(enemy.y, cast.aim.y, FOREST.height);

          return Math.abs(x * dx + y * dy) <= width;
        });

        for (const enemy of candidates) {
          if (crossed.size >= cap) {
            return;
          }

          if (!crossed.has(enemy) && enemy.kind !== 'boss') {
            crossed.add(enemy);
            combatMemory.slow(enemy, cast.at(RANK.wallSlow), at + FROST.wallSlowMs);
          }
        }
      });
    },
  ],
]);
