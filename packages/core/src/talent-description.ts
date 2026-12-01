import type { TalentNode } from './talent-node.ts';
import type { Player } from '@emberfall/core/contracts';
import { MILLISECONDS_PER_SECOND } from '@emberfall/core/contracts';
import { characterStats, type CharacterStats } from './equipment.ts';
import { scaledAbilityRange } from './combat/scaled-ability-range.ts';
import { powerScaledBarrier } from './combat/power-scaled-barrier.ts';
import { BARRIER_POWER_PER_HEALTH_FRACTION } from './combat/barrier-power-per-health-fraction.ts';
import { talentAbility } from './talent-ability.ts';
import { talentCooldownMs } from './talent-cooldown-ms.ts';
import { SUMMON_TUNING } from './talent-redesign/summon-tuning.ts';
import type { TalentRankText, TalentValue } from './talent-rank-text.ts';

type DescriptionPart = string | { value: number };

export function talentDescription(
  node: Readonly<TalentNode>,
  player: Player,
  stats: CharacterStats = characterStats(player),
): readonly DescriptionPart[] {
  const power = player.effectivePower ?? stats.power;
  const scaledPower = (multiplier: number) => {
    return power * multiplier;
  };

  const range = (distance: number) => {
    return scaledAbilityRange(distance, stats.bonuses.range);
  };

  const companionBonus = player.companionPowerBonus ?? 0;
  const basePower = () => {
    return characterStats(player, undefined, false).power;
  };

  const values = {
    power: scaledPower,
    powerMultiplier: scaledPower,
    companionPower: (coefficient: number) => {
      const companion = player.classId === 'mage' ? 'elemental' : 'boar';
      const inherited = player.classId === 'druid' ? 1 : SUMMON_TUNING[companion].power;

      return (basePower() * inherited + companionBonus) * coefficient;
    },
    companionAuraPower: (multiplier: number) => {
      return (basePower() + companionBonus) * multiplier;
    },
    summonPower: (multiplier: number) => {
      return basePower() * multiplier;
    },
    ownHealth: (fraction: number) => {
      return player.maxHitpoints * fraction;
    },
    ownBarrier: (fraction: number) => {
      return powerScaledBarrier(player.maxHitpoints, fraction, power);
    },
    barrierPower: (fraction: number) => {
      return power * BARRIER_POWER_PER_HEALTH_FRACTION * fraction;
    },
    range,
    healingReach: () => {
      return range(talentAbility(player, node.slot!)!.range);
    },
    cooldown: () => {
      return talentCooldownMs(player, node.slot!) / MILLISECONDS_PER_SECOND;
    },
  } satisfies Record<TalentValue[0], (base: number) => number>;

  const rankParts = (rank: TalentRankText): DescriptionPart[] => {
    if (typeof rank === 'string') {
      return [rank];
    }

    return rank.flatMap<DescriptionPart>((part) => {
      if (typeof part === 'string') {
        return [part];
      }

      const [stat, base = 0] = part;
      const value = { value: values[stat](base) };

      return stat === 'power' ||
        stat === 'companionPower' ||
        stat === 'companionAuraPower' ||
        stat === 'summonPower'
        ? [value, ' damage']
        : [value];
    });
  };

  const [first, second] = node.ranks;
  const description = ['Rank 1 — ', ...rankParts(first), '. Rank 2 — ', ...rankParts(second), '.'];

  if (node.name === 'Mending Seed') {
    description.push(
      ' Defensive Tactics selects an injured ally or an eligible companion within ',
      { value: values.healingReach() },
      ' units.',
    );
  }

  return description;
}
