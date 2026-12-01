import type { CombatCast } from './combat-cast.ts';
import { combatMemory } from './combat-memory.ts';
import { rangerAttackTuning } from './ranger-attacks-tuning.ts';

const RANK = rangerAttackTuning.rank;
const SHOT = rangerAttackTuning.shot;
const VENOM = rangerAttackTuning.venom;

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
