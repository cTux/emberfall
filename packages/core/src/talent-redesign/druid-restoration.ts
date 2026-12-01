import type { CombatCast } from './combat-cast.ts';
import { healingTarget } from '../healing-target.ts';
import { applyHealing } from '../combat/apply-healing.ts';
import { forestDistance } from '../scene.ts';
import { shield } from '../talents/shield.ts';
import { combatMemory } from './combat-memory.ts';
import type { Player } from '@emberfall/core/contracts';
import { restorationTuning } from './druid-restoration-tuning.ts';

const RANK = restorationTuning.rank;

// Keep the existing grove footprint while tuning the individual pulses.
const RESTORATION = {
  groveRange: 200,
  pulseMs: 1000,
  groveTicks: 4,
  renewalTicks: 3,
  lowHealth: 0.25,
  overflowMs: 3000,
  groveBarrierMs: 2000,
} as const;

function isPlayer(cast: CombatCast, candidate: object): candidate is Player {
  return cast.players.some((player) => {
    return candidate === player;
  });
}

export const druidRestoration: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Mending Seed',
    (cast) => {
      const target = healingTarget(
        cast.players,
        cast.player,
        cast.player,
        cast.abilityRange,
        cast.healBelow,
      );

      if (!target) {
        return;
      }

      const low = target.hitpoints / target.maxHitpoints < RESTORATION.lowHealth;
      const budding = low ? cast.learned('Budding Life', RANK.buddingLife, 0) : 0;
      const baseHealing = Math.max(
        0,
        target.maxHitpoints * cast.at(RANK.seedHealthFraction) +
          cast.stats.power * cast.at(RANK.seedPowerMultiplier),
      );
      const wanted = baseHealing * (1 + budding);
      const applied = Math.min(wanted, target.maxHitpoints - target.hitpoints);
      applyHealing(target, wanted, cast.player, cast.now);
      const overflow = cast.learned('Overflow', RANK.overflowConversion, 0);

      if (overflow && isPlayer(cast, target)) {
        const cap = cast.learned('Overflow', RANK.overflowCap, 0) * target.maxHitpoints;
        shield(
          target,
          cast.scene,
          Math.min(cap, (wanted - applied) * overflow),
          cast.now + RESTORATION.overflowMs,
        );
      }

      const share = cast.learned('Shared Roots', RANK.sharedRoots, 0);
      const owner = cast.players.find((p) => {
        return (
          p.bear === target &&
          p.hitpoints > 0 &&
          forestDistance(p, target) <= RESTORATION.groveRange
        );
      });

      if (owner && share) {
        applyHealing(owner, applied * share, cast.player, cast.now);
      }

      cast.visual(target);
    },
  ],
  [
    'Renewal',
    (cast) => {
      const target = healingTarget(
        cast.players,
        cast.player,
        cast.player,
        cast.abilityRange,
        cast.healBelow,
      );

      if (!target) {
        return;
      }

      const owner = cast.players.find((p) => {
        return p === target || p.bear === target;
      });
      const safeguard = cast.learned('Thorn Shelter', RANK.thornShelter, 0);

      if (safeguard && isPlayer(cast, target)) {
        combatMemory.set(cast.scene, target, 'thorn-shelter', {
          value: safeguard,
          remaining: 1,
          until: cast.now + RESTORATION.pulseMs * RESTORATION.renewalTicks,
        });
      }

      cast.repeat(RESTORATION.pulseMs, RESTORATION.renewalTicks, (at, players) => {
        if (
          target.hitpoints > 0 &&
          owner &&
          players.includes(owner) &&
          owner.scene === cast.player.scene &&
          owner.runId === cast.player.runId &&
          !owner.reconnecting
        ) {
          applyHealing(target, target.maxHitpoints * cast.at(RANK.renewalHealing), cast.player, at);
        }
      });
      cast.visual(target);
    },
  ],
  [
    'Healing Grove',
    (cast) => {
      let shielded = false;
      cast.repeat(RESTORATION.pulseMs, RESTORATION.groveTicks, (at, players) => {
        const target = healingTarget(players, cast.player, cast.aim, RESTORATION.groveRange);

        if (!target) {
          return;
        }

        const first = at === cast.now + RESTORATION.pulseMs;
        const low = target.hitpoints / target.maxHitpoints < RESTORATION.lowHealth;
        const steady = first && low ? cast.learned('Steady Growth', RANK.steadyGrowth, 0) : 0;
        applyHealing(
          target,
          target.maxHitpoints * cast.at(RANK.groveHealing) * (1 + steady),
          cast.player,
          at,
        );
        const sanctuary = cast.learned('Grasping Sanctuary', RANK.graspingSanctuary, 0);

        if (sanctuary && !shielded && isPlayer(cast, target)) {
          shield(
            target,
            cast.scene,
            target.maxHitpoints * sanctuary,
            at + RESTORATION.groveBarrierMs,
          );
          shielded = true;
        }
      });
    },
  ],
]);
