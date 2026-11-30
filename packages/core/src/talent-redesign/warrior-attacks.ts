import type { CombatCast } from './combat-cast.ts';

// Wide swings spread damage across a pack, while Execution and wound consumption reward focused targets.
const RANK = {
  cleaveDamage: [2.6, 3.2],
  cleaveTargets: [3, 4],
  whirlwindDamage: [1.5, 1.9],
  earthshatterDamage: [3.4, 4.2],
  earthshatterTargets: [3, 4],
  executeDamage: [4.2, 5.2],
  executeBonus: [1.25, 1.4],
  rendingDamage: [2, 2.6],
  rendingStacks: [2, 3],
  cycloneDamage: [2.1, 2.7],
  cycloneStacks: [1, 2],
  offeringBonus: [0.65, 0.9],
  offeringTicks: [2, 3],
  ruptureStacks: [2, 3],
  ruptureDamage: [1.6, 1.8],
  serratedPrimary: [1, 1],
  serratedSecondary: [0, 1],
  secondImpact: [0.25, 0.4],
  advancingStorm: [0.1, 0.18],
  faultLines: [0.1, 0.2],
  killingMomentum: [0.1, 0.18],
  trailingBlood: [3000, 4000],
  contagiousWounds: [1, 2],
} as const;

// First playtest sizes keep the sword arc and line shorter than ranged talent spells.
const WEAPON = {
  arc: 125,
  radius: 140,
  lineRange: 185,
  lineHalfWidth: 65,
  executeThreshold: 0.25,
  delayedImpactMs: 300,
  spinIntervalMs: 400,
  momentumMs: 4000,
} as const;
// The four-second mark gives up to three Bleed ticks time to land; contagion stays local.
const BLOOD = { offeringMs: 4000, contagionRange: 90, hitRange: 125, cycloneTargets: 4 } as const;

export const warriorAttacks: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Cleaving Strike',
    (cast) => {
      const primary = cast.forward(WEAPON.arc)[0];
      const rankScale = cast.at(RANK.cleaveDamage);
      const rhythm = cast.consumeMark(cast.player, 'battle-rhythm');

      for (const [i, enemy] of cast
        .forward(WEAPON.arc)
        .slice(0, cast.at(RANK.cleaveTargets))
        .entries()) {
        cast.hit(enemy, rankScale * (1 + rhythm));
        const stacks =
          i === 0
            ? cast.learned('Serrated Edge', RANK.serratedPrimary, 0)
            : cast.learned('Serrated Edge', RANK.serratedSecondary, 0);

        if (i <= 1 && stacks) {
          cast.addAilment(enemy, 'bleed', stacks);
        }
      }

      const echo = cast.learned('Second Impact', RANK.secondImpact, 0);

      if (primary && echo) {
        cast.after(WEAPON.delayedImpactMs, (at) => {
          if (cast.scene.enemies.includes(primary)) {
            cast.hit(primary, echo, at, 'Second Impact');
          }
        });
      }
    },
  ],
  [
    'Whirlwind',
    (cast) => {
      const scale =
        cast.at(RANK.whirlwindDamage) * (1 + cast.consumeMark(cast.player, 'battle-rhythm'));

      for (const enemy of cast.targets(cast.player, WEAPON.radius)) {
        cast.hit(enemy, scale);
      }

      cast.after(WEAPON.spinIntervalMs, (at) => {
        const ahead = cast.forward(WEAPON.radius)[0];

        for (const enemy of cast.targets(cast.player, WEAPON.radius)) {
          const advance =
            enemy === ahead ? cast.learned('Advancing Storm', RANK.advancingStorm, 0) : 0;
          cast.hit(enemy, scale * (1 + advance), at);
        }
      });
    },
  ],
  [
    'Earthshatter',
    (cast) => {
      const scale = cast.at(RANK.earthshatterDamage);

      for (const [i, enemy] of cast
        .forward(WEAPON.lineRange, WEAPON.lineHalfWidth)
        .slice(0, cast.at(RANK.earthshatterTargets))
        .entries()) {
        cast.hit(
          enemy,
          scale * (i === 1 ? 1 + cast.learned('Fault Lines', RANK.faultLines, 0) : 1),
        );
      }
    },
  ],
  [
    'Execution',
    (cast) => {
      const enemy = cast.primary(WEAPON.arc);

      if (!enemy) {
        return;
      }

      const low =
        enemy.hitpoints < (enemy.maxHitpoints ?? enemy.hitpoints) * WEAPON.executeThreshold;
      cast.hit(enemy, cast.at(RANK.executeDamage) * (low ? cast.at(RANK.executeBonus) : 1));
      const momentum = cast.learned('Killing Momentum', RANK.killingMomentum, 0);

      if (enemy.hitpoints <= 0 && momentum) {
        cast.mark(cast.player, 'killing-momentum', momentum, cast.now + WEAPON.momentumMs);
      }
    },
  ],
  [
    'Rending Slash',
    (cast) => {
      const enemy = cast.primary(BLOOD.hitRange);

      if (enemy) {
        cast.hit(enemy, cast.at(RANK.rendingDamage));
        cast.addAilment(enemy, 'bleed', cast.at(RANK.rendingStacks));
      }
    },
  ],
  [
    'Crimson Cyclone',
    (cast) => {
      const refresh = cast.learned('Trailing Blood', RANK.trailingBlood, 0);

      for (const [i, enemy] of cast
        .targets(cast.player, WEAPON.radius)
        .slice(0, BLOOD.cycloneTargets)
        .entries()) {
        cast.hit(enemy, cast.at(RANK.cycloneDamage));
        const existing = cast.ailment(enemy, 'bleed');
        const expiration = existing?.expiresAt;
        cast.addAilment(enemy, 'bleed', cast.at(RANK.cycloneStacks));

        if (i === 0 && expiration && refresh) {
          const entry = cast.ailment(enemy, 'bleed');

          if (entry) {
            entry.expiresAt = Math.max(expiration, cast.now + refresh);
          }
        }
      }
    },
  ],
  [
    'Blood Offering',
    (cast) => {
      const enemy = cast.primary(BLOOD.hitRange);

      if (enemy && cast.ailment(enemy, 'bleed')) {
        cast.mark(
          enemy,
          'bleed-tick',
          cast.at(RANK.offeringBonus),
          cast.now + BLOOD.offeringMs,
          cast.at(RANK.offeringTicks),
        );
      }
    },
  ],
  [
    'Rupture',
    (cast) => {
      const enemy = cast.primary(BLOOD.hitRange);
      const bleed = enemy && cast.ailment(enemy, 'bleed');

      if (!enemy || !bleed) {
        return;
      }

      const stacks = Math.min(bleed.stacks, cast.at(RANK.ruptureStacks));
      bleed.stacks -= stacks;

      if (bleed.stacks === 0) {
        enemy.debuffs = enemy.debuffs?.filter((entry) => {
          return entry !== bleed;
        });
      }

      cast.hit(enemy, stacks * cast.at(RANK.ruptureDamage));
      const infected = cast.learned('Contagious Wounds', RANK.contagiousWounds, 0);

      if (enemy.hitpoints <= 0 && infected) {
        for (const neighbor of cast.targets(enemy, BLOOD.contagionRange).slice(0, infected)) {
          cast.addAilment(neighbor, 'bleed', 1);
        }
      }
    },
  ],
]);
