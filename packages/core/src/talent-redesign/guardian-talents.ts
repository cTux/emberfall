import type { TalentBranch } from './talent-branch.ts';

export const guardianTalents = {
  name: 'Guardian',
  talents: [
    {
      name: 'Reactive Guard',
      kind: 'extension',
      ranks: [
        'After 8 seconds without triggering this effect, take 10% less damage from the next direct hit',
        'Take 16% less damage',
      ],
    },
    {
      name: 'Shield Bash',
      kind: 'ability',
      ranks: [
        'Strikes one target in melee range for 180% Power and stuns ordinary targets for 0.5 seconds',
        '240% Power and a 0.75-second stun',
      ],
    },
    {
      name: 'Challenge',
      kind: 'ability',
      ranks: [
        'For 2 seconds, taunts up to 3 ordinary enemies and grants a barrier equal to 8% of your Maximum Health + 1.6× your Power',
        'For 3 seconds, taunts up to 4 enemies and grants a barrier equal to 12% of your Maximum Health + 2.4× your Power',
      ],
    },
    {
      name: 'Shield Fragments',
      kind: 'extension',
      ranks: [
        'When Shield Bash hits, you gain a barrier equal to 3% of your Maximum Health + 0.6× your Power for 2 seconds',
        'Grants a barrier equal to 5% of your Maximum Health + your Power for 2 seconds',
      ],
    },
    {
      name: 'Reprisal',
      kind: 'extension',
      ranks: [
        'Your first slash after your barrier fully absorbs a hit heals you for 3% of your Maximum Health',
        'Heals for 5% of your Maximum Health, once per barrier',
      ],
    },
    {
      name: 'Brace',
      kind: 'ability',
      ranks: [
        'The next direct hit within 2 seconds deals 18% less damage. If Shield Wall is active, the stronger effect applies',
        'The next direct hit within 2 seconds deals 25% less damage. If Shield Wall is active, the stronger effect applies',
      ],
    },
    {
      name: 'Shield Wall',
      kind: 'ability',
      ranks: ['Take 20% less damage for 3 seconds', 'Take 30% less damage for 3 seconds'],
    },
    {
      name: 'Lasting Guard',
      kind: 'extension',
      ranks: ['Your Challenge barrier lasts 0.5 seconds longer', 'Lasts 1 second longer'],
    },
    {
      name: 'Unbroken',
      kind: 'extension',
      ranks: [
        'If Shield Wall reduces damage from a direct hit, gain a barrier equal to 5% of your Maximum Health + your Power for 3 seconds when Shield Wall expires',
        'Gain a barrier equal to 8% of your Maximum Health + 1.6× your Power for 3 seconds',
      ],
    },
    {
      name: 'Iron Recovery',
      kind: 'extension',
      ranks: [
        'If Shield Wall reduces direct damage, the first heal you receive within 3 seconds is 8% stronger',
        '14% stronger, once per cast',
      ],
    },
  ],
} as const satisfies TalentBranch;
