import { TALENT_VERSION } from '../talent-version.ts';
import { damagePerSecond } from './damage-per-second.ts';
import { damageHistory } from './damage-history.ts';
import { rewardPlayers } from './reward-players.ts';
import { type createGame, game } from '../game.ts';
import type { SceneState, Enemy, Player, DebuffKind, DamageType } from '@emberfall/core/contracts';
import type { CharacterStats } from '../content/rules.ts';
import { appendSceneEntities, PERCENT } from '@emberfall/core/contracts';
import { wrap } from '@emberfall/core/geometry';
import { isChanced } from '../utils/isChanced.ts';
import { AILMENT_DEFINITIONS } from '../definitions/effects/ailments.ts';
import { talentAilmentChance, talentEnemyDeath } from '../talent-ailments.ts';
import { debuffStackCap } from '../debuff-stack-cap.ts';
import { dotTickIntervalMs, characterStats } from '../equipment.ts';
import { isMultiChanced } from '../utils/isMultiChanced.ts';
import { ENEMY_RULES } from '../definitions/entities/enemies.ts';
import { PICKUP_DEFINITIONS, PICKUP_RULES } from '../definitions/entities/pickups.ts';
import { COMBAT_TUNING } from './tuning.ts';
import { FOREST } from '../scene.ts';
import { EnemyType } from '@emberfall/core/enums';
import { shouldDropItem } from '../utils/shouldDropItem.ts';
import { itemDropCount } from '../utils/itemDropCount.ts';
import { LOOT_ITEM_IDS } from '../definitions/equipment.ts';
import { dimensionDefinition } from '../dimensions.ts';
import { zoneRarityMultiplier } from '../configs/zoneRarityMultiplier.ts';
import { difficultyRarityMultiplier } from '../configs/difficultyRarityMultiplier.ts';
import { partyTalentBuffs } from '../talent-redesign/party-talent-buffs.ts';
import { redesignAilmentEffect } from '../talent-redesign/redesign-ailment-effect.ts';
import { rollLifesteal } from './roll-lifesteal.ts';

type Game = ReturnType<typeof createGame>;
// Secondary spell damage needs fractional tuning to distinguish early Imp and explosion ranks.
const fractionalSources = new Set(['Imp', 'Unstable Magic']);
// Place the personal marker clear of the return portal and within pickup attraction range.
const PERSONAL_BOSS_LOOT_OFFSET = 48;

export function hitEnemy(
  scene: SceneState,
  enemy: Enemy,
  amount: number,
  owner: Player | undefined,
  now: number,
  ailment?: DebuffKind,
  damageType: DamageType = 'physical',
  critical = false,
  ability = 'Attack',
  stats?: CharacterStats,
  context: Game = game,
  options?: { lifestealChance: number },
) {
  if (enemy.hitpoints <= 0 || amount <= 0) {
    return;
  }

  amount = fractionalSources.has(ability) ? amount : Math.max(1, amount);
  const dealt = Math.min(enemy.hitpoints, amount);
  enemy.hitpoints = Math.max(0, enemy.hitpoints - amount);

  if (owner) {
    if (owner.damageMeter && owner.damageMeter.classId !== (owner.classId ?? 'warrior')) {
      damagePerSecond(owner, now);
    }

    const meter = (owner.damageMeter ??= {
      classId: owner.classId ?? 'warrior',
      total: 0,
      abilities: {},
    });
    meter.total += dealt;
    const entry = (meter.abilities[ability] ??= { damage: 0, dps: 0 });
    entry.damage += dealt;
    const history = damageHistory.get(owner) ?? [];
    history.push({ at: now, amount: dealt, ability });
    damageHistory.set(owner, history);
  }

  appendSceneEntities(scene, 'damage', {
    id: ++scene.sequence,
    x: enemy.x,
    y: enemy.y,
    amount: dealt,
    ownerId: owner?.id,
    damageType,
    critical,
    at: now,
    target: `enemy:${enemy.id}`,
    killed: enemy.hitpoints === 0,
    enemy:
      enemy.hitpoints === 0
        ? { archetype: enemy.archetype, kind: enemy.kind, angle: enemy.angle }
        : undefined,
  });

  if (owner && options?.lifestealChance) {
    rollLifesteal(owner, options.lifestealChance, now, context.random);
  }

  if (
    enemy.hitpoints > 0 &&
    ailment &&
    ailment !== 'roots' &&
    owner &&
    isChanced(
      (AILMENT_DEFINITIONS[ailment].chance +
        (owner.talentVersion === TALENT_VERSION
          ? redesignAilmentEffect.chance(owner, ailment)
          : talentAilmentChance(owner, ailment))) *
        PERCENT,
      context.random,
    )
  ) {
    enemy.debuffs ??= [];
    let debuff = enemy.debuffs.find((d) => {
      return d.kind === ailment && d.ownerId === owner.id && d.expiresAt >= now;
    });

    if (!debuff) {
      const tickIntervalMs = dotTickIntervalMs(owner, AILMENT_DEFINITIONS[ailment].tickMs, stats);
      debuff = {
        kind: ailment,
        stacks: 0,
        expiresAt: now + AILMENT_DEFINITIONS[ailment].durationMs,
        nextTick: now + tickIntervalMs,
        tickIntervalMs,
        ownerId: owner.id,
      };
      enemy.debuffs = enemy.debuffs.filter((d) => {
        return d.kind !== ailment || d.ownerId !== owner.id;
      });
      enemy.debuffs.push(debuff);
    }

    debuff.stacks = Math.min(debuff.stacks + 1, debuffStackCap(owner, ailment) ?? Infinity);
    debuff.expiresAt = now + AILMENT_DEFINITIONS[ailment].durationMs;
    debuff.ownerId = owner.id;
  }

  if (enemy.hitpoints > 0) {
    return;
  }

  if (owner && owner.talentVersion !== TALENT_VERSION) {
    talentEnemyDeath(scene, owner, enemy, now, stats);
  }

  if (scene.training) {
    return;
  }

  if (owner) {
    owner.experience += 1 + partyTalentBuffs.value(owner, 'experience', now, scene);
  }

  const rewards = rewardPlayers.get(scene);
  const fallbackPlayers = owner ? [owner] : [];
  const members = new Map(
    (rewards?.party ?? fallbackPlayers)
      .filter((player) => {
        return player.id === owner?.id || (owner?.partyId && player.partyId === owner.partyId);
      })
      .map((player) => {
        return [player.id, player];
      }),
  );
  const bonuses = [...members.values()].map((player) => {
    return characterStats(player).bonuses;
  });
  const experienceCopies =
    1 +
    isMultiChanced(
      bonuses.reduce((sum, stats) => {
        return sum + stats.expIncrease;
      }, 0),
      context.random,
    );
  scene.drops ??= [];

  for (let copy = 0; copy < experienceCopies; copy++) {
    appendSceneEntities(scene, 'drops', {
      id: ++scene.sequence,
      kind: 'experience',
      amount: ENEMY_RULES.experiencePerMember ** Math.max(0, (scene.playerCount ?? 1) - 1),
      x: enemy.x,
      y: enemy.y,
      at: now,
    });
  }

  if (isChanced(PICKUP_DEFINITIONS.gold.chance * PERCENT, context.random)) {
    const goldCopies =
      1 +
      isMultiChanced(
        bonuses.reduce((sum, stats) => {
          return sum + stats.goldIncrease;
        }, 0),
        context.random,
      );

    for (let copy = 0; copy < goldCopies; copy++) {
      appendSceneEntities(scene, 'drops', {
        id: ++scene.sequence,
        kind: 'gold',
        x: wrap(enemy.x + COMBAT_TUNING.lootOffset, FOREST.width),
        y: enemy.y,
        at: now,
      });
    }
  }

  const type = enemy.kind ?? EnemyType.Normal;

  if (shouldDropItem(type, context.random)) {
    if (type === EnemyType.Boss) {
      for (const player of rewards?.scene ?? fallbackPlayers) {
        if (player.scene === 'forest') {
          dropEquipment(scene, player, type, now, context, player.id);
        }
      }
    } else {
      dropEquipment(scene, enemy, type, now, context);
    }
  }

  if (scene.drops.length > PICKUP_RULES.capacity) {
    scene.drops = scene.drops.slice(-PICKUP_RULES.capacity);
  }
}

function dropEquipment(
  scene: SceneState,
  origin: Pick<Enemy, 'x' | 'y'>,
  type: EnemyType,
  now: number,
  context: Game,
  recipientId?: string,
) {
  const count = itemDropCount(type, context.random);
  const offset = recipientId === undefined ? -COMBAT_TUNING.lootOffset : PERSONAL_BOSS_LOOT_OFFSET;
  const multiplier =
    dimensionDefinition(scene.dimension, context).rarityMultiplier *
    zoneRarityMultiplier[scene.type] *
    difficultyRarityMultiplier[scene.difficulty];

  for (let i = 0; i < count; i++) {
    const item = context.rules.rollItem(
      LOOT_ITEM_IDS[Math.floor(context.random() * LOOT_ITEM_IDS.length)],
      context.random,
      multiplier,
    );
    appendSceneEntities(scene, 'drops', {
      id: ++scene.sequence,
      kind: 'item',
      recipientId,
      itemId: item.itemId,
      rarity: item.rarity,
      stats: item.stats,
      x: wrap(origin.x + offset, FOREST.width),
      y: origin.y,
      at: now,
    });
  }
}
