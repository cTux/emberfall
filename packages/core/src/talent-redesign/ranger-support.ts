import type { CombatCast } from './combat-cast.ts';
import { combatMemory } from './combat-memory.ts';

// Two rank values start at the reviewed playtest baseline for each named effect.
const RANK = {
  repellingSlow: [0.2, 0.3],
  coveringDamage: [0.8, 0.95],
  coveringReduction: [0.12, 0.18],
  screenRadius: [160, 180],
  screenReduction: [0.15, 0.22],
  windReading: [500, 1000],
  screenDrill: [500, 1000],
} as const;

// Support slows leave the prepared enemy attack intact; cover only mitigates shots.
const SUPPORT = { range: 130, slowMs: 2000, warningMs: 3000, screenMs: 4000 } as const;

export const rangerSupport: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Repelling Shot',
    (cast) => {
      const target = cast.primary(SUPPORT.range);

      if (target && target.kind !== 'boss') {
        const extension = target.attack?.ranged
          ? cast.learned('Wind Reading', RANK.windReading, 0)
          : 0;
        combatMemory.slow(
          target,
          cast.at(RANK.repellingSlow),
          cast.now + SUPPORT.slowMs + extension,
        );
      }
    },
  ],
  [
    'Covering Fire',
    (cast) => {
      const target = cast.primary(SUPPORT.range);

      if (target) {
        cast.hit(target, cast.at(RANK.coveringDamage));

        if (target.kind !== 'boss') {
          combatMemory.set(cast.scene, target, 'covering-fire', {
            until: cast.now + SUPPORT.warningMs,
            remaining: 1,
            value: cast.at(RANK.coveringReduction),
          });
        }
      }
    },
  ],
  [
    'Wind Screen',
    (cast) => {
      const duration = SUPPORT.screenMs + cast.learned('Screen Drill', RANK.screenDrill, 0);
      combatMemory.field(cast.scene, {
        kind: 'wind-screen',
        center: { ...cast.aim },
        source: cast.player,
        radius: cast.at(RANK.screenRadius),
        value: cast.at(RANK.screenReduction),
        until: cast.now + duration,
      });
      cast.visual(cast.aim, duration);
    },
  ],
]);
