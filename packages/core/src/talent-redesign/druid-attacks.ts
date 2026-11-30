import type { CombatCast } from './combat-cast.ts';

// Vine Chain reserves some damage for its bounce, and Wild Tempest spreads the cast budget across three pulses.
const RANK = {
  thornDamage: [3, 3.8],
  moonfallRadius: [120, 150],
  moonfallTargets: [4, 5],
  moonfallDamage: [2.8, 3.5],
  vinePrimary: [3.2, 4],
  vineBounce: [1.5, 1.9],
  tempestDamage: [1.35, 1.7],
  livingThorns: [0.1, 0.16],
  forkedGrowth: [0.35, 0.5],
  lunarBloom: [0.15, 0.25],
  overgrowth: [0.08, 0.14],
  naturalCycle: [0.08, 0.14],
  lunarFocus: [0.1, 0.18],
} as const;

// Keep Nature's follow-up strikes local and short enough to require planned casts.
const NATURE = {
  primaryRadius: 125,
  spearFork: 90,
  chainRange: 90,
  tempests: 3,
  tempestRadius: 140,
  pulseMs: 1000,
  followupMs: 4000,
  thornsCooldownMs: 3000,
} as const;

export const druidAttacks: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Thorn Spear',
    (cast) => {
      const enemy = cast.primary(NATURE.primaryRadius);

      if (!enemy) {
        return;
      }

      const cycle = cast.consumeMark(cast.player, 'natural-cycle');
      const thorns =
        cast.ailment(enemy, 'roots') && !cast.consumeMark(enemy, 'thorns-cooldown')
          ? cast.learned('Living Thorns', RANK.livingThorns, 0)
          : 0;
      const scale = cast.at(RANK.thornDamage) * (1 + cycle + thorns);
      cast.hit(enemy, scale);

      if (thorns) {
        cast.mark(
          enemy,
          'thorns-cooldown',
          1,
          cast.now + NATURE.thornsCooldownMs,
          Number.MAX_SAFE_INTEGER,
        );
      }

      const fork = cast.learned('Forked Growth', RANK.forkedGrowth, 0);
      const secondary = cast.targets(enemy, NATURE.spearFork).find((target) => {
        return target !== enemy;
      });

      if (secondary && fork) {
        cast.hit(secondary, scale * fork);
      }
    },
  ],
  [
    'Moonfall',
    (cast) => {
      const bloom = cast.learned('Lunar Bloom', RANK.lunarBloom, 0);
      const growth = cast.learned('Overgrowth', RANK.overgrowth, 0);
      let boosted = false;

      for (const enemy of cast
        .targets(cast.aim, cast.at(RANK.moonfallRadius))
        .slice(0, cast.at(RANK.moonfallTargets))) {
        const overgrowth: boolean = !boosted && !!cast.ailment(enemy, 'roots');
        cast.hit(enemy, cast.at(RANK.moonfallDamage) * (overgrowth ? 1 + growth : 1));
        boosted ||= overgrowth;
      }

      if (bloom) {
        cast.mark(cast.player, 'lunar-bloom', bloom, cast.now + NATURE.followupMs);
      }
    },
  ],
  [
    'Vine Chain',
    (cast) => {
      const enemy = cast.primary(NATURE.primaryRadius);

      if (!enemy) {
        return;
      }

      const second = cast.targets(enemy, NATURE.chainRange).find((target) => {
        return target !== enemy;
      });
      cast.hit(enemy, cast.at(RANK.vinePrimary));

      if (second) {
        cast.hit(second, cast.at(RANK.vineBounce));
      }

      const cycle = cast.learned('Natural Cycle', RANK.naturalCycle, 0);

      if (cycle) {
        cast.mark(cast.player, 'natural-cycle', cycle, cast.now + NATURE.followupMs);
      }
    },
  ],
  [
    'Wild Tempest',
    (cast) => {
      cast.repeat(NATURE.pulseMs, NATURE.tempests, (at) => {
        const targets = cast.targets(cast.aim, NATURE.tempestRadius);
        const first = at === cast.now + NATURE.pulseMs;
        const bloom = first ? cast.consumeMark(cast.player, 'lunar-bloom', at) : 0;
        const focus =
          first && targets.length === 1 ? cast.learned('Lunar Focus', RANK.lunarFocus, 0) : 0;

        for (const enemy of targets) {
          cast.hit(enemy, cast.at(RANK.tempestDamage) * (1 + bloom + focus), at);
        }
      });
    },
  ],
]);
