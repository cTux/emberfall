import { warriorDefenseTuning } from './warrior-defense-tuning.ts';
import type { Bear, Enemy, Player, SceneState } from '@emberfall/core/contracts';
import { combatMemory } from './combat-memory.ts';
import { redesignRank } from './redesign-rank.ts';
import { forestDistance } from '../scene.ts';
import { state } from '../talents/fighter-state-access.ts';

// Keep defensive reactions to one hit per window. Fractions are starting playtest values.
const DEFENSE = {
  reactiveGuard: [0.1, 0.16],
  reactiveGuardMs: 8000,
  evasiveInstinct: [0.12, 0.2],
  evasiveInstinctMs: 10000,
  countershot: [0.1, 0.18],
  countershotMs: 3000,
  disciplinedRetreat: [0.06, 0.1],
  disciplinedRetreatMs: 1000,
  guardedApproach: [0.1, 0.18],
  controlledConjuring: [0.1, 0.18],
  packInstinct: [0.05, 0.1],
  ironRecovery: [0.08, 0.14],
  wallFollowupMs: 3001,
  healWindowMs: 3000,
  sureFooting: [0.1, 0.18],
  sureFootingMs: 850,
} as const;

function allies(left: Player, right: Player) {
  return (
    left === right ||
    (!!left.partyId &&
      left.partyId === right.partyId &&
      left.runId === right.runId &&
      left.scene === right.scene)
  );
}

export function redesignIncomingDamage(
  scene: SceneState,
  owner: Player,
  target: Player | Bear,
  amount: number,
  now: number,
  ranged: boolean,
  enemy?: Enemy,
) {
  if (amount <= 0) {
    return 0;
  }

  if (target !== owner) {
    let companionDamage = amount;
    const body = target as Bear;
    const guard = redesignRank(owner, 'Guarded Approach');
    const avoid = combatMemory.consume(scene, owner, 'boar-recall-defense', now);
    const conjure = redesignRank(owner, 'Controlled Conjuring');
    const summon = combatMemory.consume(scene, owner, 'elemental-conjuring-defense', now);

    if (body.species === 'boar' && guard && avoid) {
      companionDamage *= 1 - DEFENSE.guardedApproach[guard - 1];
    }

    if (body.species === 'boar') {
      const barrier = combatMemory.get(scene, owner, 'boar-recall-barrier', now);

      if (barrier) {
        const absorbed = Math.min(barrier.value, companionDamage);
        barrier.value -= absorbed;
        companionDamage -= absorbed;
      }
    }

    if (body.species === 'elemental' && conjure && summon) {
      companionDamage *= 1 - DEFENSE.controlledConjuring[conjure - 1];
    }

    if (owner.classId === 'druid') {
      const instinct = redesignRank(owner, 'Pack Instinct');
      const protection = combatMemory.get(scene, owner, 'pack-barrier', now);
      const draw = combatMemory.consume(scene, owner, 'pack-instinct', now);

      if (instinct && draw) {
        companionDamage *= 1 - DEFENSE.packInstinct[instinct - 1];
      }

      if (protection) {
        const absorbed = Math.min(companionDamage, protection.value);
        protection.value -= absorbed;
        companionDamage -= absorbed;
      }
    }

    return companionDamage > 0 ? Math.max(1, companionDamage) : 0;
  }

  let reduction = 0;
  const guard = redesignRank(owner, 'Reactive Guard');
  const evasion = redesignRank(owner, 'Evasive Instinct');

  if (guard && !combatMemory.get(scene, owner, 'guard-recovery', now)) {
    reduction = DEFENSE.reactiveGuard[guard - 1];
    combatMemory.set(scene, owner, 'guard-recovery', {
      value: 1,
      until: now + DEFENSE.reactiveGuardMs,
      remaining: 1,
    });
  }

  if (ranged && evasion && !combatMemory.get(scene, owner, 'evasion-recovery', now)) {
    reduction = Math.max(reduction, DEFENSE.evasiveInstinct[evasion - 1]);
    combatMemory.set(scene, owner, 'evasion-recovery', {
      value: 1,
      until: now + DEFENSE.evasiveInstinctMs,
      remaining: 1,
    });
    const counter = redesignRank(owner, 'Countershot');

    if (counter) {
      combatMemory.set(scene, owner, 'countershot', {
        value: DEFENSE.countershot[counter - 1],
        until: now + DEFENSE.countershotMs,
        remaining: 1,
      });
    }
  }

  for (const field of combatMemory.fields(scene, now)) {
    if (!allies(owner, field.source) || forestDistance(owner, field.center) > field.radius) {
      continue;
    }

    if (ranged && field.kind === 'wind-screen') {
      reduction = Math.max(reduction, field.value);
    }

    if (!ranged && field.kind === 'banner' && !field.used?.has(owner)) {
      reduction = Math.max(reduction, field.value);
      field.used ??= new WeakSet();
      field.used.add(owner);
      const retreat = redesignRank(field.source, 'Disciplined Retreat');

      if (retreat) {
        combatMemory.speed(
          scene,
          owner,
          DEFENSE.disciplinedRetreat[retreat - 1],
          now + DEFENSE.disciplinedRetreatMs,
        );
      }
    }
  }

  if (ranged) {
    reduction = Math.max(
      reduction,
      combatMemory.get(scene, owner, 'shared-cover', now)?.value ?? 0,
    );
  }

  if (enemy) {
    reduction = Math.max(
      reduction,
      combatMemory.consume(scene, enemy, `${owner.id}:cold-reversal`, now),
    );
  }

  const wall = combatMemory.get(scene, owner, 'shield-wall', now)?.value ?? 0;
  const brace = combatMemory.consume(scene, owner, 'brace', now);
  reduction = Math.max(
    reduction,
    wall,
    brace,
    combatMemory.consume(scene, owner, 'thorn-shelter', now),
  );

  if (wall) {
    combatMemory.set(scene, owner, `${owner.id}:wall-prevented`, {
      value: 1,
      remaining: 1,
      until: now + DEFENSE.wallFollowupMs,
    });
    const recovery = redesignRank(owner, 'Iron Recovery');

    if (recovery) {
      combatMemory.recovery(owner, {
        value: DEFENSE.ironRecovery[recovery - 1],
        remaining: 1,
        until: now + DEFENSE.healWindowMs,
      });
    }
  }

  const fighter = state(owner, scene);
  let damage = amount * (1 - reduction);

  if (fighter.barrierUntil > now && fighter.barrier > 0) {
    const absorbed = Math.min(fighter.barrier, damage);
    fighter.barrier -= absorbed;
    damage -= absorbed;
    const reprisal = redesignRank(owner, 'Reprisal');

    if (damage === 0 && reprisal) {
      combatMemory.set(scene, owner, 'reprisal-heal', {
        value: warriorDefenseTuning.reprisal[reprisal - 1],
        remaining: 1,
        until: now + DEFENSE.healWindowMs,
      });
    }
  }

  const footing = redesignRank(owner, 'Sure Footing');

  if (damage > 0 && footing) {
    combatMemory.speed(scene, owner, DEFENSE.sureFooting[footing - 1], now + DEFENSE.sureFootingMs);
  }

  return damage > 0 ? Math.max(1, damage) : 0;
}
