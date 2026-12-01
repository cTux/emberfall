import {
  dotTickIntervalMs,
  effectiveAbility,
  game,
  type CharacterStats,
  type EquipmentOwner,
} from '@emberfall/core';
import { MILLISECONDS_PER_SECOND, PERCENT, type Player } from '@emberfall/core/contracts';
import { AbilityValue } from './AbilityValue';
import { number } from './equipment/number';

export function BaseAttackDescription({
  player,
  stats,
  showCooldown = false,
}: {
  player: EquipmentOwner &
    Partial<Pick<Player, 'effectivePower' | 'maxHitpoints' | 'talentHealthBonus'>>;
  stats: CharacterStats;
  showCooldown?: boolean;
}) {
  const definition = game.registries.classes.require(player.classId ?? 'warrior');

  if (!stats.hasWeapon) {
    return definition.details?.spellDescription;
  }

  const attack = effectiveAbility(player, game.registries.abilities.require(definition.attack));
  const ailment = game.registries.ailments.require(definition.ailment);
  const power = (player.effectivePower ?? stats.power) * (attack.powerScale ?? 1);
  const seconds = ailment.durationMs / MILLISECONDS_PER_SECOND;
  const melee = attack.kind === 'slash';
  const companion = definition.companion && game.registries.companions.get(definition.companion);

  return (
    <>
      {melee ? (
        <>
          Deal <AbilityValue value={power} /> damage per hit to each enemy struck. Active swing:{' '}
          {number(attack.durationMs / MILLISECONDS_PER_SECOND)} seconds. Hits per swing:{' '}
          <AbilityValue value={1 + stats.bonuses.additionalAttack} />.
        </>
      ) : (
        <>
          Fire {attack.kind === 'fireball' ? <AbilityValue value={attack.count} /> : attack.count}{' '}
          {attack.count === 1 ? 'projectile' : 'projectiles'}, each dealing{' '}
          <AbilityValue value={power} /> damage.
          {attack.kind === 'arrow' && (
            <>
              {' '}
              Each arrow pierces up to <AbilityValue value={attack.pierce} /> additional enemies.
            </>
          )}
          {attack.kind === 'fireball' && (
            <>
              {' '}
              Each impact deals{' '}
              <AbilityValue
                value={attack.damage ? (power * attack.splashDamage) / attack.damage : 0}
              />{' '}
              damage to other enemies within <AbilityValue value={attack.splashRadius} /> units.
            </>
          )}
          {attack.kind === 'roots' && (
            <>
              {' '}
              Bounces up to <AbilityValue value={attack.bounces} /> times to unhit enemies within{' '}
              <AbilityValue value={attack.bounceRadius} /> units.
            </>
          )}
        </>
      )}{' '}
      Range: <AbilityValue value={stats.range} /> units
      {!melee && stats.manualRange !== stats.range && (
        <>
          {' '}
          with auto-target, <AbilityValue value={stats.manualRange} /> with cursor aim
        </>
      )}
      .
      {showCooldown && (
        <>
          {' '}
          Cooldown: <AbilityValue value={stats.attackIntervalMs / MILLISECONDS_PER_SECOND} />{' '}
          {stats.attackIntervalMs === MILLISECONDS_PER_SECOND ? 'second' : 'seconds'}.
        </>
      )}
      {definition.ailment === 'roots' ? (
        <>
          {' '}
          Roots slow ordinary enemies by {number((ailment.slowFraction ?? 0) * PERCENT)}% for{' '}
          {seconds} seconds. Hits refresh the duration. Bosses are immune to the slow.
        </>
      ) : (
        <>
          {' '}
          Base chance to apply {definition.ailment}: {number(ailment.chance * PERCENT)}%. Each stack
          deals {ailment.damagePerStack} damage every{' '}
          <AbilityValue
            value={dotTickIntervalMs(player, ailment.tickMs, stats) / MILLISECONDS_PER_SECOND}
          />{' '}
          seconds for {seconds} seconds. New stacks refresh the duration.
        </>
      )}
      {companion && (
        <>
          {' '}
          {companion.name} deals {companion.damageType} damage with a {companion.range}-unit attack
          range and has{' '}
          <AbilityValue
            value={
              ((player.maxHitpoints ?? stats.maxHitpoints) - (player.talentHealthBonus ?? 0)) *
              companion.healthMultiplier
            }
          />{' '}
          Maximum Health. It returns after {companion.resurrectionMs / MILLISECONDS_PER_SECOND}{' '}
          seconds when defeated.
        </>
      )}
    </>
  );
}
