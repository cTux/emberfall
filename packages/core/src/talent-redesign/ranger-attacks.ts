import type { CombatCast } from './combat-cast.ts';
import { combatMemory } from './combat-memory.ts';

// Heartseeker concentrates the damage of a long cooldown, while volleys and ground pulses spread their output.
const RANK = {
  volleyTargets: [2, 3],
  volleyPrimary: [3.2, 4],
  volleyPierced: [1.8, 2.3],
  rainDamage: [1.8, 2.3],
  ricochetPrimary: [3.3, 4.1],
  ricochetSecondary: [1.6, 2],
  heartseekerDamage: [5.5, 6.8],
  venomDamage: [2.4, 3],
  flaskDamage: [0.85, 0.95],
  nestDamage: [2.7, 3.5],
  venomStacks: [2, 3],
  flaskTicks: [2, 3],
  flaskRadius: [100, 130],
  nestStacks: [1, 2],
  catalystStacks: [2, 3],
  catalystDamage: [1.9, 2.1],
  markedQuarry: [0.1, 0.2],
  crossfire: [0.08, 0.14],
  clearSkies: [0.1, 0.18],
  perfectSequence: [0.08, 0.14],
  cleanFinish: [0.1, 0.18],
  leakingQuiver: [3000, 4000],
  toxicGround: [3000, 4000],
  virulentReaction: [0.08, 0.14],
} as const;

// Range and windows support aiming ahead of follow-ups without adding projectile copies.
const SHOT = {
  range: 1000,
  width: 55,
  aimRadius: 125,
  rainRadius: 130,
  ricochet: 110,
  markMs: 4000,
  finishMs: 5000,
  rainPulses: 2,
  requiredCombo: 2,
} as const;
const VENOM = {
  aimRadius: 125,
  pulseMs: 1000,
  nestRadius: 75,
  nestMs: 2000,
  flaskTargets: 4,
  nestTargets: 3,
  reactionStacks: 3,
} as const;

export const rangerAttacks: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Piercing Volley',
    (cast) => {
      const finish = cast.consumeMark(cast.player, 'clean-finish');
      const mark = cast.learned('Marked Quarry', RANK.markedQuarry, 0);

      for (const [i, enemy] of cast
        .forward(SHOT.range, SHOT.width)
        .slice(0, cast.at(RANK.volleyTargets))
        .entries()) {
        const scale = i === 0 ? cast.at(RANK.volleyPrimary) : cast.at(RANK.volleyPierced);
        const cross = i === 1 ? cast.learned('Crossfire', RANK.crossfire, 0) : 0;
        cast.hit(enemy, scale * (1 + finish + cross));

        if (i === 0 && mark) {
          cast.mark(enemy, 'marked-quarry', mark, cast.now + SHOT.markMs);
        }
      }
    },
  ],
  [
    'Rain of Arrows',
    (cast) => {
      const scale = cast.at(RANK.rainDamage);
      const skies =
        cast.player.inputX || cast.player.inputY
          ? 0
          : cast.learned('Clear Skies', RANK.clearSkies, 0);
      cast.repeat(VENOM.pulseMs, SHOT.rainPulses, (at) => {
        const first = at === cast.now + VENOM.pulseMs;

        for (const enemy of cast.targets(cast.aim, SHOT.rainRadius)) {
          cast.hit(enemy, scale * (1 + (first ? skies : 0)), at);
        }
      });
    },
  ],
  [
    'Ricochet Shot',
    (cast) => {
      const enemy = cast.primary(SHOT.aimRadius);

      if (enemy) {
        const second = cast.targets(enemy, SHOT.ricochet).find((target) => {
          return target !== enemy;
        });
        cast.hit(enemy, cast.at(RANK.ricochetPrimary));

        if (second) {
          cast.hit(second, cast.at(RANK.ricochetSecondary));
        }
      }
    },
  ],
  [
    'Heartseeker',
    (cast) => {
      const enemy = cast.primary(SHOT.aimRadius);

      if (!enemy) {
        return;
      }

      const sequence = cast.learned('Perfect Sequence', RANK.perfectSequence, 0);
      const state = ['Piercing Volley', 'Rain of Arrows', 'Ricochet Shot'].filter((name) => {
        return !!combatMemory.get(cast.scene, cast.player, `cast:${name}`, cast.now);
      });
      const quarry = cast.consumeMark(enemy, 'marked-quarry');
      cast.hit(
        enemy,
        cast.at(RANK.heartseekerDamage) *
          (1 + quarry + (state.length >= SHOT.requiredCombo ? sequence : 0)),
      );
      const finish = cast.learned('Clean Finish', RANK.cleanFinish, 0);

      if (enemy.hitpoints <= 0 && finish) {
        cast.mark(cast.player, 'clean-finish', finish, cast.now + SHOT.finishMs);
      }

      for (const name of state) {
        combatMemory.consume(cast.scene, cast.player, `cast:${name}`, cast.now);
      }
    },
  ],
  [
    'Venom Volley',
    (cast) => {
      const enemy = cast.primary(VENOM.aimRadius);

      if (enemy) {
        cast.hit(enemy, cast.at(RANK.venomDamage));
        const previous = cast.ailment(enemy, 'poison')?.expiresAt;
        cast.addAilment(enemy, 'poison', cast.at(RANK.venomStacks));
        const quiver = cast.learned('Leaking Quiver', RANK.leakingQuiver, 0);
        const entry = cast.ailment(enemy, 'poison');

        if (previous && quiver && entry) {
          entry.expiresAt = Math.max(previous, cast.now + quiver);
        }
      }
    },
  ],
  [
    'Poison Flask',
    (cast) => {
      const ticks = cast.at(RANK.flaskTicks);
      const radius = cast.at(RANK.flaskRadius);
      const refresh = cast.learned('Toxic Ground', RANK.toxicGround, 0);
      cast.repeat(VENOM.pulseMs, ticks, (at) => {
        for (const enemy of cast.targets(cast.aim, radius).slice(0, VENOM.flaskTargets)) {
          cast.hit(enemy, cast.at(RANK.flaskDamage), at);
          const previous = cast.ailment(enemy, 'poison', at)?.expiresAt;
          cast.addAilment(enemy, 'poison', 1, at);
          const entry = cast.ailment(enemy, 'poison', at);

          if (entry && previous && refresh && at === cast.now + ticks * VENOM.pulseMs) {
            entry.expiresAt = Math.max(previous, at + refresh);
          }
        }
      });
    },
  ],
  [
    'Serpent Nest',
    (cast) => {
      cast.after(VENOM.nestMs, (at) => {
        const affected = cast.targets(cast.aim, VENOM.nestRadius).filter((enemy) => {
          return !!cast.ailment(enemy, 'poison', at);
        });

        for (const enemy of affected.slice(0, VENOM.nestTargets)) {
          cast.hit(enemy, cast.at(RANK.nestDamage), at);
          cast.addAilment(enemy, 'poison', cast.at(RANK.nestStacks), at);
        }
      });
    },
  ],
  [
    'Catalyst',
    (cast) => {
      const enemy = cast.primary(VENOM.aimRadius);
      const poison = enemy && cast.ailment(enemy, 'poison');

      if (!enemy || !poison) {
        return;
      }

      const count = Math.min(poison.stacks, cast.at(RANK.catalystStacks));
      const reaction =
        poison.stacks >= VENOM.reactionStacks
          ? cast.learned('Virulent Reaction', RANK.virulentReaction, 0)
          : 0;
      poison.stacks -= count;

      if (poison.stacks === 0) {
        enemy.debuffs = enemy.debuffs?.filter((entry) => {
          return entry !== poison;
        });
      }

      cast.hit(enemy, count * cast.at(RANK.catalystDamage) * (1 + reaction));
    },
  ],
]);
