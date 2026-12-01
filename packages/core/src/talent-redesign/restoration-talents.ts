import type { TalentBranch } from './talent-branch.ts';
import { PARTY_TALENT_BUFF_SECONDS } from './party-talent-buff-seconds.ts';

export const restorationTalents = {
  name: 'Restoration',
  talents: [
    {
      name: 'Overflow',
      kind: 'extension',
      ranks: [
        "Converts 20% of Mending Seed overhealing into a 3-second barrier with a pre-crit cap of 3% of the target's Maximum Health + 0.6× your Power",
        'Converts 35% of overhealing into a barrier with a pre-crit cap of 5% of Maximum Health + your Power',
      ],
    },
    {
      name: 'Mending Seed',
      kind: 'ability',
      ranks: [
        'Heals one injured target for 8% of its Maximum Health + 1.5× your current Power',
        '12% of its Maximum Health + 2× your current Power',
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
        'The first Healing Grove pulse to find an injured target grants it a barrier equal to 2% of its Maximum Health + 0.4× your Power for 2 seconds',
        'Grants a barrier equal to 3.5% of Maximum Health + 0.7× your Power once per area',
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
        'Heals one injured target within 700 units for 3% of its Maximum Health per tick, for 3 ticks over 3 seconds',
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
