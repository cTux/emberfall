import type { CombatCast } from './combat-cast.ts';
import { control } from '../talents/control.ts';
import { shield } from '../talents/shield.ts';
import { battlefieldControl } from './battlefield-control.ts';
import { combatMemory } from './combat-memory.ts';

// Shield Bash trades some burst for a stun, and percentage-based defenses scale with incoming threats.
const RANK = {
  bashDamage: [1.8, 2.4],
  bashStunMs: [500, 750],
  challengeMs: [2000, 3000],
  challengeBarrier: [0.08, 0.12],
  challengeTargets: [3, 4],
  braceReduction: [0.18, 0.25],
  wallReduction: [0.2, 0.3],
  warningMs: [2000, 3000],
  bannerRadius: [140, 170],
  bannerReduction: [0.12, 0.18],
  shieldFragments: [0.03, 0.05],
  lastingGuard: [500, 1000],
  unbroken: [0.05, 0.08],
  holdTheLine: [0.15, 0.2],
  coveringCounter: [0.1, 0.2],
  steadyOrders: [0.1, 0.15],
  clearTheLine: [0.06, 0.1],
  bannerReach: [10, 20],
} as const;

// Short defense windows distinguish blocking a single hit from surviving sustained damage.
const DEFENSE = {
  reach: 95,
  tauntRange: 125,
  wallMs: 3000,
  bashShieldMs: 2000,
  braceMs: 2000,
  bannerMs: 4000,
  repulseSlowMs: 1000,
  clearLineTargets: 2,
  repulseCounterMs: 3000,
} as const;

export const warriorDefense: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Shield Bash',
    (cast) => {
      const enemy = cast.forward(DEFENSE.reach)[0];

      if (enemy) {
        cast.hit(enemy, cast.at(RANK.bashDamage));

        if (enemy.kind !== 'elite') {
          control(enemy, cast.now, cast.at(RANK.bashStunMs));
        }

        const fragments = cast.learned('Shield Fragments', RANK.shieldFragments, 0);

        if (fragments) {
          shield(
            cast.player,
            cast.scene,
            cast.barrierAmount(cast.player.maxHitpoints, fragments),
            cast.now,
            cast.now + DEFENSE.bashShieldMs,
          );
        }
      }
    },
  ],
  [
    'Challenge',
    (cast) => {
      const duration = cast.at(RANK.challengeMs);
      const longer = cast.learned('Lasting Guard', RANK.lastingGuard, 0);
      shield(
        cast.player,
        cast.scene,
        cast.barrierAmount(cast.player.maxHitpoints, cast.at(RANK.challengeBarrier)),
        cast.now,
        cast.now + duration + longer,
      );
      const targets = cast.targets(cast.player, DEFENSE.tauntRange).filter((enemy) => {
        return !enemy.kind || enemy.kind === 'normal';
      });

      for (const enemy of targets.slice(0, cast.at(RANK.challengeTargets))) {
        enemy.challengedBy = cast.player.id;
        enemy.challengedUntil = cast.now + duration;
      }
    },
  ],
  [
    'Brace',
    (cast) => {
      combatMemory.set(cast.scene, cast.player, 'brace', {
        value: cast.at(RANK.braceReduction),
        until: cast.now + DEFENSE.braceMs,
        remaining: 1,
      });
    },
  ],
  [
    'Shield Wall',
    (cast) => {
      combatMemory.set(cast.scene, cast.player, 'shield-wall', {
        value: cast.at(RANK.wallReduction),
        until: cast.now + DEFENSE.wallMs,
        remaining: Infinity,
      });
      cast.after(DEFENSE.wallMs, (at) => {
        if (cast.consumeMark(cast.player, 'wall-prevented', at)) {
          const unbroken = cast.learned('Unbroken', RANK.unbroken, 0);

          if (unbroken) {
            shield(
              cast.player,
              cast.scene,
              cast.barrierAmount(cast.player.maxHitpoints, unbroken),
              at,
              at + DEFENSE.wallMs,
            );
          }
        }
      });
    },
  ],
  [
    'Repulse',
    (cast) => {
      const enemies = battlefieldControl.repulse(
        cast.scene,
        cast.player,
        cast.aim,
        cast.rank,
        cast.now,
      );
      const hold = cast.learned('Hold the Line', RANK.holdTheLine, 0);
      const counter = cast.learned('Covering Counter', RANK.coveringCounter, 0);
      const orders = cast.learned('Steady Orders', RANK.steadyOrders, 0);

      if (orders) {
        combatMemory.set(cast.scene, cast.player, 'brace', {
          value: orders,
          until: cast.now + DEFENSE.braceMs,
          remaining: 1,
        });
      }

      for (const enemy of enemies) {
        if (hold) {
          combatMemory.slow(enemy, hold, cast.now + DEFENSE.repulseSlowMs);
        }

        if (counter) {
          cast.mark(enemy, 'covering-counter', counter, cast.now + DEFENSE.repulseCounterMs);
        }
      }

      if (enemies.length >= DEFENSE.clearLineTargets) {
        const speed = cast.learned('Clear the Line', RANK.clearTheLine, 0);
        combatMemory.speed(cast.scene, cast.player, speed, cast.now + DEFENSE.braceMs);
      }
    },
  ],
  [
    'Warning Call',
    (cast) => {
      const enemy = cast.targets(cast.aim, DEFENSE.tauntRange).find((target) => {
        return !!target.attack && target.kind !== 'boss' && target.kind !== 'elite';
      });

      if (enemy?.attack) {
        cast.visual(enemy, Math.min(cast.at(RANK.warningMs), enemy.attack.endsAt - cast.now));
      }
    },
  ],
  [
    'Rallying Banner',
    (cast) => {
      const radius = cast.at(RANK.bannerRadius) + cast.learned('Banner Reach', RANK.bannerReach, 0);
      const center = { x: cast.player.x, y: cast.player.y };
      const source = cast.player;
      combatMemory.field(cast.scene, {
        source,
        center,
        radius,
        kind: 'banner',
        until: cast.now + DEFENSE.bannerMs,
        value: cast.at(RANK.bannerReduction),
      });
      cast.visual(center, DEFENSE.bannerMs);
    },
  ],
]);
