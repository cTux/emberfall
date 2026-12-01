import { TALENT_VERSION } from '../talent-version.ts';
import { PERCENT } from '@emberfall/core/contracts';
import { game, type createGame } from '../game.ts';
type Game = ReturnType<typeof createGame>;
import type { SceneState, Enemy, Player, DebuffKind } from '@emberfall/core/contracts';
import { characterStats } from '../equipment.ts';
import type { CharacterStats } from '../content/rules.ts';
import { isChanced } from '../utils/isChanced.ts';
import { hitEnemy } from './damage.ts';
import { talentWeaponHit } from '../talent-effects.ts';
import { redesignWeaponEffect } from '../talent-redesign/redesign-weapon-effect.ts';
import { combatMemory } from '../talent-redesign/combat-memory.ts';
import { applyHealing } from './apply-healing.ts';
import { rollSupportCritical } from './roll-support-critical.ts';

/** Called only by authoritative hit resolution, never by cast prediction. */
export function hitWithWeapon(
  scene: SceneState,
  enemy: Enemy,
  owner: Player,
  now: number,
  ailment?: DebuffKind,
  powerScale = 1,
  stats: CharacterStats = characterStats(owner, now),
  companion = false,
  context: Game = game,
) {
  if (enemy.hitpoints <= 0) {
    return;
  }

  if (!stats.hasWeapon) {
    return;
  }

  const attacks =
    !companion && context.registries.classes.require(owner.classId ?? 'warrior').art === 'warrior'
      ? 1 + stats.bonuses.additionalAttack
      : 1;

  for (let attack = 0; attack < attacks && enemy.hitpoints > 0; attack++) {
    const critical = isChanced(stats.criticalChance * PERCENT, context.random);
    const modifier = redesignWeaponEffect(
      scene,
      owner,
      enemy,
      now,
      critical,
      companion,
      attack > 0,
    );

    if (!companion && owner.classId === 'warrior') {
      const reprisal = combatMemory.consume(scene, owner, 'reprisal-heal', now);

      if (reprisal) {
        const amount = rollSupportCritical(owner.maxHitpoints * reprisal, stats, context.random);
        applyHealing(owner, amount, owner, now);
      }
    }

    hitEnemy(
      scene,
      enemy,
      stats.power * powerScale * modifier * (critical ? stats.criticalMultiplier : 1),
      owner,
      now,
      ailment,
      stats.damageType,
      critical,
      companion
        ? 'Bear'
        : (context.registries.classes.get(owner.classId ?? 'warrior')?.details?.spell ?? 'Attack'),
      stats,
      context,
      { lifestealChance: companion ? 0 : stats.bonuses.lifesteal },
    );

    if (owner.talentVersion !== TALENT_VERSION) {
      talentWeaponHit(scene, owner, enemy, now, companion, stats, context);
    }
  }
}
