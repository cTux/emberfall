import type { TalentBranch } from './talent-branch.ts';

export const venomTalents = {
  name: 'Venom',
  talents: [
    {
      name: 'Toxic Tips',
      kind: 'extension',
      ranks: [
        'Basic arrows gain 12 percentage points of Poison chance',
        'Gain 20 percentage points of Poison chance',
      ],
    },
    {
      name: 'Venom Volley',
      kind: 'ability',
      ranks: [
        'Fires one arrow that applies 2 stacks of Poison to the primary target',
        'Applies 3 stacks of Poison',
      ],
    },
    {
      name: 'Poison Flask',
      kind: 'ability',
      ranks: [
        'Creates a 100-unit zone for 2 seconds that applies 1 stack of Poison per second to up to 4 targets',
        'Creates a 130-unit zone for 3 seconds with the same number of stacks per pulse',
      ],
    },
    {
      name: 'Leaking Quiver',
      kind: 'extension',
      ranks: [
        'Venom Volley refreshes your Poison on the first target to at least 3 seconds',
        'Refreshes Poison to at least 4 seconds',
      ],
    },
    {
      name: 'Toxic Ground',
      kind: 'extension',
      ranks: [
        'The final Flask pulse refreshes Poison in the area to at least 3 seconds',
        'Refreshes Poison to at least 4 seconds',
      ],
    },
    {
      name: 'Serpent Nest',
      kind: 'ability',
      ranks: [
        'Creates a 2-second spill with a radius of 75 units. Applies 1 stack of Poison once to up to 3 already poisoned enemies',
        'Applies 2 stacks of Poison to up to 3 targets in a single pulse',
      ],
    },
    {
      name: 'Catalyst',
      kind: 'ability',
      ranks: [
        'Consumes up to 2 of your Poison stacks for 35% Power per stack',
        'Consumes up to 3 stacks for 40% Power per stack',
      ],
    },
    {
      name: 'Plague Carrier',
      kind: 'extension',
      ranks: [
        'When your Poison kills an enemy, one nearby enemy within 75 units gains 1 stack of Poison',
        'Spreads to up to two nearby enemies. Poison applied this way cannot spread again',
      ],
    },
    {
      name: 'Concentrated Venom',
      kind: 'extension',
      ranks: [
        'You can apply up to 10 Poison stacks to each target',
        'You can apply up to 15 Poison stacks to each target',
      ],
    },
    {
      name: 'Virulent Reaction',
      kind: 'extension',
      ranks: [
        'Catalyst deals 8% more direct damage if the target has at least 3 stacks of Poison',
        '14% more direct damage, with the same number of stacks consumed',
      ],
    },
  ],
} as const satisfies TalentBranch;
