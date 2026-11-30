import type { TalentBranch } from './talent-branch.ts';

export const trailwardenTalents = {
  name: 'Trailwarden',
  talents: [
    {
      name: 'Sure Footing',
      kind: 'extension',
      ranks: [
        'After taking damage, gain 10% Movement Speed for 0.85 seconds',
        '18% Movement Speed for 0.85 seconds',
      ],
    },
    {
      name: 'Safe Passage',
      kind: 'ability',
      ranks: [
        'Creates a 250-unit trail for 4 seconds. Living allied players on it gain 10% Movement Speed',
        'Creates a 300-unit trail for 4 seconds that grants 15% Movement Speed',
      ],
    },
    {
      name: 'Bramble Gate',
      kind: 'ability',
      ranks: [
        'Creates a gate for 3 seconds. Slows up to 3 ordinary enemies by 15% for 1.5 seconds when they first cross it',
        'Creates a gate for 3 seconds that slows up to 4 enemies by 20% for 1.5 seconds',
      ],
    },
    {
      name: 'Trail Sense',
      kind: 'extension',
      ranks: [
        'Safe Passage lasts 0.5 seconds longer',
        'Lasts 1 second longer with the same limit on active trails',
      ],
    },
    {
      name: 'Tailwind',
      kind: 'extension',
      ranks: [
        "Safe Passage's effect lingers for 0.75 seconds after you leave it",
        'Lingers for 1.25 seconds',
      ],
    },
    {
      name: 'Rally Point',
      kind: 'ability',
      ranks: [
        'Marks a retreat point within 300 units for 3 seconds, visible to your party',
        '400-unit range and 4-second duration. One active marker per Druid',
      ],
    },
    {
      name: 'Clear Path',
      kind: 'ability',
      ranks: [
        'Grants 10% Movement Speed for 1.5 seconds to you and up to 2 players within 250 units',
        'Grants 15% Movement Speed for 1.5 seconds to you and up to 3 players within 320 units',
      ],
    },
    {
      name: 'Gate Markers',
      kind: 'extension',
      ranks: [
        'Bramble Gate is 10% wider, with the same slow and target limit',
        'Bramble Gate is 20% wider',
      ],
    },
    {
      name: 'Route Memory',
      kind: 'extension',
      ranks: ["Clear Path's speed boost lasts 20% longer", 'Lasts 35% longer'],
    },
    {
      name: 'Open Trail',
      kind: 'extension',
      ranks: [
        'Clear Path grants you an additional 6% Movement Speed',
        'Grants an additional 10% Movement Speed, once per cast',
      ],
    },
  ],
} as const satisfies TalentBranch;
