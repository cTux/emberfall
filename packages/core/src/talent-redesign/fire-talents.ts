import type { TalentBranch } from './talent-branch.ts';

export const fireTalents = {
  name: 'Fire',
  talents: [
    {
      name: 'Kindling',
      kind: 'extension',
      ranks: [
        'Basic fireballs gain 10 percentage points of Ignite chance',
        'Gain 18 percentage points of Ignite chance',
      ],
    },
    {
      name: 'Flame Burst',
      kind: 'ability',
      ranks: [
        'Hits for 75% Power and applies 2 stacks of Burn to the primary target',
        '90% Power and 3 stacks of Burn',
      ],
    },
    {
      name: 'Firestorm',
      kind: 'ability',
      ranks: [
        'Creates a 120-unit zone for 3 seconds that applies 1 stack of Burn per second to up to 4 targets',
        'Creates a 150-unit zone that affects up to 5 targets',
      ],
    },
    {
      name: 'Twin Embers',
      kind: 'extension',
      ranks: [
        'Flame Burst applies 1 stack of Burn to one secondary target within 75 units',
        'Applies 2 stacks of Burn to one secondary target without adding projectiles',
      ],
    },
    {
      name: 'Molten Ground',
      kind: 'extension',
      ranks: [
        'The final Firestorm pulse refreshes your Burn in the area to at least 3 seconds',
        'Refreshes Burn to at least 4 seconds',
      ],
    },
    {
      name: 'Meteor',
      kind: 'ability',
      ranks: [
        'After 0.75 seconds, up to 3 targets within a radius of 100 units gain 1 stack of Burn',
        'Applies 2 stacks to up to 4 targets. The hit cannot trigger an Arcane explosion',
      ],
    },
    {
      name: 'Combustion',
      kind: 'ability',
      ranks: [
        'Your next 2 Burn ticks on one target deal 25% more damage',
        'Your next 3 Burn ticks deal 35% more damage',
      ],
    },
    {
      name: 'Ashes to Ashes',
      kind: 'extension',
      ranks: [
        'When your Burn kills an enemy, the nearest target within 75 units gains 1 stack of Burn',
        'Applies 2 stacks of Burn. Burn applied this way cannot spread again',
      ],
    },
    {
      name: 'Stoked Flames',
      kind: 'extension',
      ranks: [
        'You can apply up to 10 Burn stacks to each target',
        'You can apply up to 15 Burn stacks to each target',
      ],
    },
    {
      name: 'Steady Flame',
      kind: 'extension',
      ranks: [
        'The first boosted Combustion tick gains an extra 8 percentage points of damage',
        'Gains an extra 14 percentage points with the same number of boosted ticks',
      ],
    },
  ],
} as const satisfies TalentBranch;
