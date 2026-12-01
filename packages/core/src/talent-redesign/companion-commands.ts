import type { CombatCast } from './combat-cast.ts';
import { forestDistance } from '../scene.ts';
import { control } from '../talents/control.ts';
import { companionStrike } from './companion-strike.ts';
import { partyTalentBuffs } from './party-talent-buffs.ts';
import { applyTalentDisplacement } from './apply-talent-displacement.ts';
import { SUMMON_TUNING } from './summon-tuning.ts';
import { summonMemory } from './summon-memory.ts';
import { spawnTalentCompanion } from './spawn-talent-companion.ts';
import { combatMemory } from './combat-memory.ts';
import { TALENT_MAX_RANK } from '../talent-max-rank.ts';
import { AILMENT_DEFINITIONS } from '../definitions/effects/ailments.ts';

// Damage commands earn their cooldown through bigger hits, while taunts and recall protect the companion.
const RANK = {
  recallSpeed: [0.2, 0.3],
  bashDamage: [2.1, 2.7],
  bashStunMs: [600, 900],
  sweepTargets: [2, 3],
  sweepDamage: [2.6, 3.3],
  flareTargets: [4, 5],
  flareDamage: [2.8, 3.6],
  pounceDamage: [3.3, 4.3],
  tauntMs: [2000, 3000],
  howlTargets: [3, 4],
  howlBarrier: [0.08, 0.12],
  maulDamage: [3.2, 4],
  maulBleed: [1, 2],
  savageTargets: [3, 4],
  savageDamage: [2.8, 3.6],
  savageBleed: [1, 2],
  closingTusk: [0.15, 0.25],
  tuskDiscipline: [0.12, 0.2],
  impFocus: [0.15, 0.25],
  kindling: [0.1, 0.18],
  flareReach: [12, 22],
  rakingClaws: [1, 2],
  sharedPrey: [0.08, 0.15],
} as const;

// Melee commands use the companion's actual position and a short owner command reach.
const COMMAND = {
  reach: 140,
  chargeReach: 350,
  tauntReach: 125,
  stunComboMs: 4000,
  maulFollowupMs: 3000,
  eliteStunFactor: 0.5,
  recallBarrier: 0.05,
} as const;

function recall(cast: CombatCast) {
  const body = cast.player.bear;

  if (!body || body.hitpoints <= 0) {
    return;
  }

  const state = summonMemory.get(body) ?? { scene: cast.scene };
  state.recallUntil = cast.now + SUMMON_TUNING.recallMs;
  state.recallSpeed = cast.at(RANK.recallSpeed);
  body.attackAt = undefined;
  body.returning = true;
  summonMemory.set(body, state);

  if (body.species === 'boar') {
    combatMemory.set(cast.scene, cast.player, 'boar-recall-defense', {
      until: state.recallUntil,
      remaining: 1,
      value: 1,
    });

    if (cast.rank === TALENT_MAX_RANK) {
      combatMemory.set(cast.scene, cast.player, 'boar-recall-barrier', {
        until: state.recallUntil,
        remaining: 1,
        value: cast.barrierAmount(body.maxHitpoints, COMMAND.recallBarrier),
      });
    }
  }
}

export const companionCommands: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Tusk Bash',
    (cast) => {
      const body = cast.player.bear;
      const enemy = cast.primary(COMMAND.reach);

      if (!body || !enemy || forestDistance(body, enemy) > SUMMON_TUNING.boar.range) {
        return;
      }

      body.attackAt = cast.now;
      companionStrike(cast, body, enemy, cast.at(RANK.bashDamage));

      if (enemy.kind === 'boss') {
        return;
      }

      const duration =
        cast.at(RANK.bashStunMs) * (enemy.kind === 'elite' ? COMMAND.eliteStunFactor : 1);
      control(enemy, cast.now, duration);
      cast.mark(enemy, 'boar-stunned', 1, cast.now + COMMAND.stunComboMs);
      const closing = cast.learned('Closing Tusk', RANK.closingTusk, 0);

      if (closing) {
        combatMemory.set(cast.scene, cast.player, 'closing-tusk', {
          until: cast.now + COMMAND.stunComboMs,
          value: closing,
          remaining: 1,
        });
      }
    },
  ],
  ['Recall Boar', recall],
  [
    'Tusk Sweep',
    (cast) => {
      const body = cast.player.bear;

      if (body) {
        body.attackAt = cast.now;

        for (const enemy of cast
          .targets(body, SUMMON_TUNING.boar.range)
          .slice(0, cast.at(RANK.sweepTargets))) {
          const discipline = cast.consumeMark(enemy, 'boar-stunned')
            ? cast.learned('Tusk Discipline', RANK.tuskDiscipline, 0)
            : 0;
          companionStrike(cast, body, enemy, cast.at(RANK.sweepDamage) * (1 + discipline));
        }
      }
    },
  ],
  [
    'Summon Imp',
    (cast) => {
      const imp = spawnTalentCompanion(cast.player, 'imp');
      const bonus = cast.learned('Imp Focus', RANK.impFocus, 0);
      summonMemory.set(imp, {
        scene: cast.scene,
        expiresAt: cast.now + cast.at(SUMMON_TUNING.impDurationMs),
        impDamage:
          (cast.stats.power - partyTalentBuffs.value(cast.player, 'power', cast.now, cast.scene)) *
          SUMMON_TUNING.imp.power,
        projectiles: Math.min(
          SUMMON_TUNING.maxImpProjectiles,
          SUMMON_TUNING.baseImpProjectiles + cast.stats.bonuses.moreProjectiles,
        ),
        igniteChance: AILMENT_DEFINITIONS.burn.chance + cast.learned('Kindling', RANK.kindling, 0),
        firstVolley: bonus,
      });
      cast.player.imp = imp;
      combatMemory.set(cast.scene, cast.player, 'elemental-conjuring-defense', {
        until: cast.now + COMMAND.maulFollowupMs,
        remaining: 1,
        value: 1,
      });
    },
  ],
  ['Recall Elemental', recall],
  [
    'Elemental Flare',
    (cast) => {
      const body = cast.player.bear;

      if (body) {
        body.attackAt = cast.now;
        const radius =
          SUMMON_TUNING.elemental.range + cast.learned('Flare Reach', RANK.flareReach, 0);

        for (const enemy of cast.targets(body, radius).slice(0, cast.at(RANK.flareTargets))) {
          companionStrike(cast, body, enemy, cast.at(RANK.flareDamage));
        }

        cast.visual(body);
      }
    },
  ],
  [
    'Pounce',
    (cast) => {
      const body = cast.player.bear;
      const enemy = cast.primary(COMMAND.reach);

      if (!body || !enemy || forestDistance(body, enemy) > COMMAND.chargeReach) {
        return;
      }

      const movingBody = { ...body, angle: 0, id: -1 };
      applyTalentDisplacement({
        enemy: movingBody,
        origin: enemy,
        distance: -COMMAND.chargeReach,
        now: cast.now,
      });
      body.x = movingBody.x;
      body.y = movingBody.y;
      body.attackAt = cast.now;
      companionStrike(cast, body, enemy, cast.at(RANK.pounceDamage));
      const bleed = cast.learned('Raking Claws', RANK.rakingClaws, 0);

      if (bleed) {
        cast.addAilment(enemy, 'bleed', bleed);
      }
    },
  ],
  [
    'Pack Howl',
    (cast) => {
      const body = cast.player.bear;

      if (!body) {
        return;
      }

      const duration = cast.at(RANK.tauntMs);
      const eligible = cast.targets(body, COMMAND.tauntReach).filter((enemy) => {
        return enemy.kind !== 'boss' && enemy.kind !== 'elite';
      });

      for (const enemy of eligible.slice(0, cast.at(RANK.howlTargets))) {
        enemy.challengedBy = body.id;
        enemy.challengedUntil = cast.now + duration;
      }

      combatMemory.set(cast.scene, cast.player, 'pack-barrier', {
        value: cast.barrierAmount(body.maxHitpoints, cast.at(RANK.howlBarrier)),
        until: cast.now + duration,
        remaining: Infinity,
      });
      combatMemory.set(cast.scene, cast.player, 'pack-instinct', {
        value: 1,
        until: cast.now + duration,
        remaining: 1,
      });
    },
  ],
  [
    'Maul Command',
    (cast) => {
      const body = cast.player.bear;
      const enemy = cast.primary(COMMAND.reach);

      if (body && enemy && forestDistance(body, enemy) <= (body.range ?? 0)) {
        if (cast.ailment(enemy, 'bleed')) {
          const shared = cast.learned('Shared Prey', RANK.sharedPrey, 0);
          cast.mark(enemy, 'shared-prey', shared, cast.now + COMMAND.maulFollowupMs);
        }

        companionStrike(cast, body, enemy, cast.at(RANK.maulDamage));
        cast.addAilment(enemy, 'bleed', cast.at(RANK.maulBleed));
      }
    },
  ],
  [
    'Savage Rush',
    (cast) => {
      const body = cast.player.bear;

      if (body) {
        for (const enemy of cast
          .targets(body, body.range ?? 0)
          .slice(0, cast.at(RANK.savageTargets))) {
          companionStrike(cast, body, enemy, cast.at(RANK.savageDamage));
          cast.addAilment(enemy, 'bleed', cast.at(RANK.savageBleed));
        }
      }
    },
  ],
]);
