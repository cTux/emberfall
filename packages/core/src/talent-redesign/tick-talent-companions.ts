import { TALENT_MAX_RANK } from '../talent-max-rank.ts';
import type { Bear, Enemy, Player, SceneState } from '@emberfall/core/contracts';
import { wrap, wrappedDelta } from '@emberfall/core/geometry';
import { FOREST, forestDistance, moveForestActor } from '../scene.ts';
import { ARENA, moveActor } from '../world.ts';
import { COLLISION } from '../definitions/collision.ts';
import { hitEnemy } from '../combat/hit-enemy.ts';
import type { Game } from '../talent-combat-game.ts';
import { SUMMON_TUNING } from './summon-tuning.ts';
import { summonMemory } from './summon-memory.ts';
import { spawnTalentCompanion } from './spawn-talent-companion.ts';
import { partyTalentBuffs } from './party-talent-buffs.ts';
import { redesignRank } from './redesign-rank.ts';
import { launchImpVolley } from './launch-imp-volley.ts';
import { combatMemory } from './combat-memory.ts';
import { tickElementalAura } from './tick-elemental-aura.ts';

// Bond passives build on the starting companion damage, health and chase speed.
const COMPANION = {
  extraBoarDamage: 0.12,
  extraElementalDamage: 0.15,
  boarGrowth: [0.1, 0.2],
  elementalGrowth: [0.08, 0.15],
  scentSpeed: [0.05, 0.1],
} as const;

// Floating-point movement can leave a companion a fraction outside its exact stopping range.
const RANGE_EPSILON = 0.001;

function nearest(owner: Player, body: Bear, scene: SceneState) {
  if (owner.tactics?.stance === 'passive') {
    return undefined;
  }

  const targets = scene.enemies.filter((enemy) => {
    return enemy.hitpoints > 0 && forestDistance(enemy, owner) <= SUMMON_TUNING.huntRadius;
  });

  return (
    targets.find((enemy) => {
      return enemy.id === owner.attackTargetId;
    }) ??
    targets.reduce<Enemy | undefined>((target, enemy) => {
      return !target || forestDistance(enemy, body) < forestDistance(target, body) ? enemy : target;
    }, undefined)
  );
}

function tickBody(
  owner: Player,
  body: Bear,
  scene: SceneState | undefined,
  now: number,
  dt: number,
  context: Game,
) {
  if (body.species !== 'boar' && body.species !== 'elemental' && body.species !== 'imp') {
    return;
  }

  const state = summonMemory.get(body) ?? { scene };
  const definition = SUMMON_TUNING[body.species];
  const imp = body.species === 'imp';
  const boar = body.species === 'boar';
  const growth = redesignRank(owner, boar ? 'Bristled Hide' : 'Stable Embers');
  const healthScale =
    growth && !imp ? (boar ? COMPANION.boarGrowth : COMPANION.elementalGrowth)[growth - 1] : 0;
  const maximum = partyTalentBuffs.unbuffedMaximum(owner) * definition.hp * (1 + healthScale);
  partyTalentBuffs.reconcileHealth(body, now, scene, maximum);
  const frame = boar ? redesignRank(owner, 'Stout Frame') : 0;
  body.size = definition.size;
  body.renderSize = definition.size * (1 + (frame ? COMPANION.boarGrowth[frame - 1] : 0));
  body.moving = false;

  if (body.hitpoints <= 0) {
    body.resurrectAt ??= now + SUMMON_TUNING.respawnMs;

    if (imp || now < body.resurrectAt) {
      return;
    }

    body.hitpoints = maximum;
    body.x = owner.x;
    body.y = owner.y;
    body.resurrectAt = undefined;
    body.hurtAt = undefined;
    body.attackAt = undefined;
  }

  summonMemory.set(body, state);

  if (forestDistance(body, owner) > SUMMON_TUNING.teleportDistance) {
    body.x = owner.x;
    body.y = owner.y;
    body.returning = true;
    body.attackAt = undefined;

    return;
  }

  const recalled = (state.recallUntil ?? 0) > now;
  const candidate =
    scene?.phase === 'active' && !recalled ? nearest(owner, body, scene) : undefined;
  const stats = candidate ? context.rules.characterStats(owner, now) : undefined;
  const target = body.species === 'elemental' && !stats?.hasWeapon ? undefined : candidate;
  body.returning = recalled || !target;
  const destination = target ?? owner;
  const distance = forestDistance(body, destination);
  const stop = target ? definition.range : SUMMON_TUNING.followDistance;
  const angle = Math.atan2(
    wrappedDelta(destination.y, body.y, FOREST.height),
    wrappedDelta(destination.x, body.x, FOREST.width),
  );
  const scentRank = boar ? redesignRank(owner, 'Keen Scent') : 0;
  const scent =
    scentRank &&
    target?.debuffs?.some((entry) => {
      return entry.kind === 'poison' && entry.ownerId === owner.id && entry.expiresAt > now;
    })
      ? COMPANION.scentSpeed[scentRank - 1]
      : 0;
  const speed = ARENA.speed * (1 + scent + (recalled ? (state.recallSpeed ?? 0) : 0));
  const stride = distance > stop + RANGE_EPSILON ? Math.min(distance - stop, speed * dt) : 0;

  if (stride > 0) {
    const next = (owner.scene === 'forest' ? moveForestActor : moveActor)(
      { x: body.x, y: body.y + COLLISION.feetOffset },
      Math.cos(angle) * stride,
      Math.sin(angle) * stride,
      COLLISION.companionRadius,
    );
    const y = wrap(
      next.y - COLLISION.feetOffset,
      owner.scene === 'forest' ? FOREST.height : ARENA.height,
    );
    body.moving = next.x !== body.x || y !== body.y;
    body.x = next.x;
    body.y = y;
  }

  if (stride > 0 || target) {
    body.attackAngle = angle;
  }

  if (!scene || !target || !stats) {
    return;
  }

  const interval = imp ? SUMMON_TUNING.impAttackMs : stats.attackIntervalMs;

  if (body.species === 'elemental') {
    tickElementalAura(owner, body, scene, now, stats, context);
  }

  if (
    !stats.hasWeapon ||
    target.hitpoints <= 0 ||
    forestDistance(body, target) > stop + RANGE_EPSILON ||
    now - (state.lastAttackAt ?? -Infinity) < interval
  ) {
    return;
  }

  state.lastAttackAt = now;
  body.attackAt = now;

  if (imp) {
    launchImpVolley(scene, owner, body, target, now, context);

    return;
  }

  const skill = redesignRank(owner, boar ? 'Boar Bond' : 'Elemental Bond');
  const multiplier =
    skill === TALENT_MAX_RANK
      ? 1 + (boar ? COMPANION.extraBoarDamage : COMPANION.extraElementalDamage)
      : 1;
  const closing = combatMemory.consume(scene, owner, 'closing-tusk', now);
  const ownerBuff = partyTalentBuffs.value(owner, 'power', now, scene);
  const power =
    (stats.power - ownerBuff) * definition.power * multiplier +
    partyTalentBuffs.value(body, 'power', now, scene);
  const critical =
    context.random() <
    Math.max(
      0,
      Math.min(
        1,
        stats.criticalChance -
          partyTalentBuffs.value(owner, 'criticalChance', now, scene) +
          partyTalentBuffs.value(body, 'criticalChance', now, scene),
      ),
    );
  hitEnemy(
    scene,
    target,
    power * (1 + closing) * (critical ? stats.criticalMultiplier : 1),
    owner,
    now,
    undefined,
    boar ? 'physical' : 'fire',
    critical,
    body.name,
    stats,
    context,
  );
}

export function tickTalentCompanions(
  owner: Player,
  scene: SceneState | undefined,
  now: number,
  dt: number,
  context: Game,
) {
  if (owner.classId === 'ranger' || owner.classId === 'mage') {
    const species = owner.classId === 'ranger' ? 'boar' : 'elemental';
    const required = species === 'boar' ? 'Boar Bond' : 'Elemental Bond';

    if (owner.hitpoints > 0 && redesignRank(owner, required)) {
      const body =
        owner.bear?.species === species
          ? owner.bear
          : (owner.bear = spawnTalentCompanion(owner, species));
      tickBody(owner, body, scene, now, dt, context);
    } else {
      owner.bear = undefined;
    }
  }

  const imp = owner.imp;

  if (imp) {
    const state = summonMemory.get(imp);

    if (
      !scene ||
      !state ||
      state.scene !== scene ||
      now >= (state.expiresAt ?? 0) ||
      owner.hitpoints <= 0 ||
      owner.classId !== 'mage' ||
      imp.hitpoints <= 0
    ) {
      owner.imp = undefined;
    } else {
      tickBody(owner, imp, scene, now, dt, context);
    }
  }
}
