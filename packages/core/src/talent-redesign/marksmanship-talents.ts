import type { TalentBranch } from './talent-branch.ts';

export const marksmanshipTalents = {
  name: 'Marksmanship',
  talents: [
    {
      name: 'Steady Rhythm',
      kind: 'extension',
      ranks: [
        'After two basic hits, your next basic arrow deals 10% more damage',
        '15% more damage, with one charge per shot',
      ],
    },
    {
      name: 'Piercing Volley',
      kind: 'ability',
      ranks: [
        'Fires one arrow that hits the first target for 320% Power and the next for 180% Power',
        '400% Power to the first target and 230% Power to the next two',
      ],
    },
    {
      name: 'Rain of Arrows',
      kind: 'ability',
      ranks: [
        'Creates an area for 2 seconds that hits twice for 180% Power each',
        'Creates an area for 2 seconds that hits twice for 230% Power each',
      ],
    },
    {
      name: 'Crossfire',
      kind: 'extension',
      ranks: [
        'The first target Piercing Volley hits after piercing takes 8% more damage from the hit',
        '14% more damage, with the same number of projectiles and pierces',
      ],
    },
    {
      name: 'Marked Quarry',
      kind: 'extension',
      ranks: [
        'Piercing Volley marks the first target for 4 seconds. The next Heartseeker deals 10% more damage to it',
        'Heartseeker +20%',
      ],
    },
    {
      name: 'Ricochet Shot',
      kind: 'ability',
      ranks: [
        'Fires one arrow for 330% Power that bounces once within 110 units for 160% Power',
        '410% Power on the first hit and 200% Power on the single bounce. The arrow hits each target once',
      ],
    },
    {
      name: 'Heartseeker',
      kind: 'ability',
      ranks: ['Hits one target for 550% Power', '680% Power'],
    },
    {
      name: 'Clear Skies',
      kind: 'extension',
      ranks: [
        'The first Rain of Arrows pulse deals 10% more damage if you were standing still when you cast it',
        '18% more damage on the first pulse only',
      ],
    },
    {
      name: 'Clean Finish',
      kind: 'extension',
      ranks: [
        'After a Heartseeker kill, your next Piercing Volley within 5 seconds deals 10% more damage',
        '18% more damage, with one charge',
      ],
    },
    {
      name: 'Perfect Sequence',
      kind: 'extension',
      ranks: [
        'Using two different direct active talents within 5 seconds increases Heartseeker damage by 8%',
        '14% more damage, with one charge consumed once',
      ],
    },
  ],
} as const satisfies TalentBranch;
