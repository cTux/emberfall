import type { TalentBranch } from './talent-branch.ts';

export const bloodlettingTalents = {
  name: 'Bloodletting',
  talents: [
    {
      name: 'Open Wounds',
      kind: 'extension',
      ranks: [
        'Increases the Bleed chance of basic weapon attacks by 20 percentage points',
        'Increases Bleed chance by 35 percentage points',
      ],
    },
    {
      name: 'Rending Slash',
      kind: 'ability',
      ranks: [
        'Hits the primary target for 200% Power and applies 2 stacks of Bleed for 5 seconds',
        '260% Power and 3 stacks of Bleed for 5 seconds',
      ],
    },
    {
      name: 'Crimson Cyclone',
      kind: 'ability',
      ranks: [
        'A circular attack hits up to 4 targets for 210% Power and applies 1 stack of Bleed for 5 seconds to each',
        'Hits for 270% Power and applies 2 stacks of Bleed for 5 seconds to each',
      ],
    },
    {
      name: 'Trailing Blood',
      kind: 'extension',
      ranks: [
        'Crimson Cyclone refreshes your existing Bleed on the primary target to at least 3 seconds',
        'Refreshes Bleed to at least 4 seconds',
      ],
    },
    {
      name: 'Serrated Edge',
      kind: 'extension',
      ranks: [
        'Cleaving Strike applies 1 stack of Bleed to the primary target',
        'Also applies 1 stack of Bleed to the first secondary target',
      ],
    },
    {
      name: 'Blood Offering',
      kind: 'ability',
      ranks: [
        'Marks one target affected by your Bleed for 4 seconds. Its next two Bleed ticks deal 65% more damage',
        '90% more damage on the next three Bleed ticks within 4 seconds. Recasting replaces the effect',
      ],
    },
    {
      name: 'Rupture',
      kind: 'ability',
      ranks: [
        'Consumes up to 2 of your Bleed stacks for 160% Power per stack',
        'Consumes up to 3 stacks for 180% Power per stack',
      ],
    },
    {
      name: 'Contagious Wounds',
      kind: 'extension',
      ranks: [
        'If Rupture kills the target, applies 1 stack of Bleed to one nearby target within 90 units',
        'Applies 1 stack each to up to two nearby enemies. Deaths from the spread cannot trigger it again',
      ],
    },
    {
      name: 'Bloodletting Mastery',
      kind: 'extension',
      ranks: [
        'You can apply up to 10 Bleed stacks to each target',
        'You can apply up to 15 Bleed stacks to each target',
      ],
    },
    {
      name: 'Deep Cuts',
      kind: 'extension',
      ranks: [
        'The first tick after you apply your fifth Bleed stack deals 15% more damage, once every 6 seconds per target',
        '25% more damage. The fifth stack triggers the bonus at caps of 5, 10, or 15',
      ],
    },
  ],
} as const satisfies TalentBranch;
