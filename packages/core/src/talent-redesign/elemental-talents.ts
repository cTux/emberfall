import type { TalentBranch } from './talent-branch.ts';

export const elementalTalents = {
  name: 'Elemental',
  talents: [
    {
      name: 'Living Thorns',
      kind: 'extension',
      ranks: [
        'Your first direct hit on a target affected by your Roots deals 10% more damage, once every 3 seconds per target',
        '+16%',
      ],
    },
    {
      name: 'Thorn Spear',
      kind: 'ability',
      ranks: ['300% Power to the primary target', '380% Power'],
    },
    {
      name: 'Moonfall',
      kind: 'ability',
      ranks: [
        'Hits up to 4 targets for 280% Power in a 120-unit area',
        'Hits up to 5 targets for 350% Power in a 150-unit area',
      ],
    },
    {
      name: 'Overgrowth',
      kind: 'extension',
      ranks: [
        'The first Moonfall hit against a target affected by your Roots deals 8% more damage',
        '14% more damage to the first eligible target per cast',
      ],
    },
    {
      name: 'Forked Growth',
      kind: 'extension',
      ranks: [
        'Thorn Spear hits one enemy near the primary target for 35% of the initial damage',
        '50% of the initial damage to one secondary target',
      ],
    },
    {
      name: 'Vine Chain',
      kind: 'ability',
      ranks: [
        'Hits for 320% Power and bounces once within 90 units for 150% Power',
        '400% Power on the first hit and 190% Power on the single bounce',
      ],
    },
    {
      name: 'Wild Tempest',
      kind: 'ability',
      ranks: [
        'Three area pulses over 3 seconds deal 135% Power each',
        'Three area pulses over 3 seconds deal 170% Power each',
      ],
    },
    {
      name: 'Natural Cycle',
      kind: 'extension',
      ranks: [
        'After Vine Chain, your next Thorn Spear within 4 seconds deals 8% more damage to its primary target',
        '14% more damage, with one charge',
      ],
    },
    {
      name: 'Lunar Bloom',
      kind: 'extension',
      ranks: [
        'Moonfall increases the damage of the first Wild Tempest pulse within 4 seconds by 15%',
        '25% more damage, with one charge',
      ],
    },
    {
      name: 'Lunar Focus',
      kind: 'extension',
      ranks: [
        'If the first Wild Tempest pulse hits exactly one target, it deals 10% more damage',
        '18% more damage on the first pulse only',
      ],
    },
  ],
} as const satisfies TalentBranch;
