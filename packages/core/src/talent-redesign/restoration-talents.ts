import { restorationTuning } from './druid-restoration-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';
import { PARTY_TALENT_BUFF_SECONDS } from './party-talent-buff-seconds.ts';

export const restorationTalents = {
  name: 'Restoration',
  talents: [
    {
      name: 'Overflow',
      kind: 'extension',
      ranks: [
        talentRankText`Converts 20% of Mending Seed overhealing into a 3-second barrier with a pre-crit cap of 3% of the target's Maximum Health + ${['barrierPower', restorationTuning.rank.overflowCap[0]]} HP`,
        talentRankText`Converts 35% of overhealing into a barrier with a pre-crit cap of 5% of Maximum Health + ${['barrierPower', restorationTuning.rank.overflowCap[1]]} HP`,
      ],
    },
    {
      name: 'Mending Seed',
      kind: 'ability',
      ranks: [
        talentRankText`Heals one injured target for 8% of its Maximum Health + ${['powerMultiplier', restorationTuning.rank.seedPowerMultiplier[0]]} HP`,
        talentRankText`12% of its Maximum Health + ${['powerMultiplier', restorationTuning.rank.seedPowerMultiplier[1]]} HP`,
      ],
    },
    {
      name: 'Vital Canopy',
      kind: 'ability',
      ranks: [
        `Party members gain 10% Maximum Health for ${PARTY_TALENT_BUFF_SECONDS} seconds`,
        `Party members gain 20% Maximum Health for ${PARTY_TALENT_BUFF_SECONDS} seconds`,
      ],
    },
    {
      name: 'Grasping Sanctuary',
      kind: 'extension',
      ranks: [
        talentRankText`The first Healing Grove pulse to find an injured target grants it a base barrier of 2% of its Maximum Health + ${['barrierPower', restorationTuning.rank.graspingSanctuary[0]]} HP for 2 seconds`,
        talentRankText`Grants a base barrier of 3.5% of Maximum Health + ${['barrierPower', restorationTuning.rank.graspingSanctuary[1]]} HP once per area`,
      ],
    },
    {
      name: 'Shared Roots',
      kind: 'extension',
      ranks: [
        'When Mending Seed heals a companion, its injured owner nearby receives 15% of the effective healing',
        'Receives 25% of the effective healing. This happens once and cannot trigger additional healing effects',
      ],
    },
    {
      name: 'Renewal',
      kind: 'ability',
      ranks: [
        talentRankText`Heals one injured target within ${['healingReach']} units for 3% of its Maximum Health per tick, for 3 ticks over 3 seconds`,
        'Heals for 4% per tick for 3 ticks over 3 seconds. Ends if the target dies or leaves the scene',
      ],
    },
    {
      name: 'Healing Grove',
      kind: 'ability',
      ranks: [
        'Heals one injured target per second for 4% of its Maximum Health for 4 seconds',
        'Heals for 6% per second for 4 seconds',
      ],
    },
    {
      name: 'Thorn Shelter',
      kind: 'extension',
      ranks: [
        'The first direct hit against a target affected by Renewal deals 5% less damage',
        '9% less damage on one hit per cast',
      ],
    },
    {
      name: 'Budding Life',
      kind: 'extension',
      ranks: [
        'Mending Seed heals for 10% more when the target is below 25% HP',
        'Heals for 20% more with the same number of pulses',
      ],
    },
    {
      name: 'Steady Growth',
      kind: 'extension',
      ranks: [
        'The first Healing Grove pulse can heal one target for 8% more if it is below 25% HP',
        'Heals for 14% more with the same number of pulses',
      ],
    },
  ],
} as const satisfies TalentBranch;
