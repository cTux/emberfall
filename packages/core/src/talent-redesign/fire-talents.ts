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
        'Hits the primary target for 300% Power and applies 2 stacks of Burn for 5 seconds',
        '380% Power and 3 stacks of Burn for 5 seconds',
      ],
    },
    {
      name: 'Firestorm',
      kind: 'ability',
      ranks: [
        'Creates a 120-unit zone for 3 seconds. Each second, up to 4 targets take 90% Power and gain 1 stack of Burn for 5 seconds',
        'Creates a 150-unit zone for 3 seconds. Each pulse deals 115% Power and applies 1 stack of Burn for 5 seconds to up to 5 targets',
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
        'After 0.75 seconds, hits up to 3 targets within 100 units for 360% Power and applies 1 stack of Burn for 5 seconds',
        'After 0.75 seconds, hits up to 4 targets for 460% Power and applies 2 stacks of Burn for 5 seconds',
      ],
    },
    {
      name: 'Combustion',
      kind: 'ability',
      ranks: [
        'Hits one target affected by your Burn for 320% Power and increases its next 2 Burn ticks by 65%',
        'Hits for 400% Power and increases its next 3 Burn ticks by 90%',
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
