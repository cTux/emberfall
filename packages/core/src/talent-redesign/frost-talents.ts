import type { TalentBranch } from './talent-branch.ts';

export const frostTalents = {
  name: 'Frost',
  talents: [
    {
      name: 'Ice Shards',
      kind: 'extension',
      ranks: [
        'Ice Lance applies 1 additional stack of Chill',
        'Applies 2 additional stacks of Chill',
      ],
    },
    {
      name: 'Frost Nova',
      kind: 'ability',
      ranks: [
        'Applies 3 stacks of Chill and a 15% slow for 2 seconds to up to 5 targets within a radius of 125 units',
        'Applies 4 stacks of Chill and a 20% slow for 2 seconds within a radius of 150 units',
      ],
    },
    {
      name: 'Ice Lance',
      kind: 'ability',
      ranks: [
        'Hits one target for 145% Power and applies 2 stacks of Chill',
        '175% Power and 3 stacks of Chill',
      ],
    },
    {
      name: 'Cold Reversal',
      kind: 'extension',
      ranks: [
        'The next direct hit within 2 seconds from an ordinary enemy slowed by Frost Nova deals 8% less damage',
        '12% less damage, once per cast',
      ],
    },
    {
      name: 'Frozen Perimeter',
      kind: 'extension',
      ranks: [
        'Frost Nova applies 1 additional stack of Chill if the target stays in the area for 1 second',
        'Applies 2 additional stacks of Chill, once per target per cast',
      ],
    },
    {
      name: 'Glacial Wall',
      kind: 'ability',
      ranks: [
        'Creates a line of frost for 3 seconds. The first 3 ordinary enemies to cross it are slowed by 20% for 1.5 seconds',
        'Slows up to 4 enemies by 25%. The wall allows movement through it and applies no Chill',
      ],
    },
    {
      name: 'Deep Freeze',
      kind: 'extension',
      ranks: [
        'Consumes 10 of your Chill stacks to freeze the target for 1 second',
        'Freezes the target for 2 seconds',
      ],
    },
    {
      name: 'Frostbite',
      kind: 'extension',
      ranks: [
        'Ice Lance applies 1 additional stack of Chill if the target is inside Frost Nova when hit',
        'Applies 2 additional stacks, once per hit',
      ],
    },
    {
      name: 'Shattering Ice',
      kind: 'extension',
      ranks: [
        'Ice Lance deals 15% more damage to targets with at least 6 of your Chill stacks or frozen by you',
        '25% more damage. The bonus checks existing stacks before applying new ones',
      ],
    },
    {
      name: 'Fracture Point',
      kind: 'extension',
      ranks: [
        'Your first Ice Lance against an elite or boss with 10 of your Chill stacks deals 10% more damage, once every 8 seconds per target',
        '18% more damage. Freeze immunity still applies',
      ],
    },
  ],
} as const satisfies TalentBranch;
