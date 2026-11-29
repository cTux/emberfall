import type { TalentBranch } from './talent-branch.ts';

export const beastbondTalents = {
  name: 'Beastbond',
  talents: [
    {
      name: 'Predatory Bond',
      kind: 'extension',
      ranks: ["Bear's basic attacks deal 15% more damage", '+25%'],
    },
    {
      name: 'Pounce',
      kind: 'ability',
      ranks: [
        'Bear charges a reachable target for 150% of its basic attack damage',
        '210% of basic attack damage. Obstacles limit the charge',
      ],
    },
    {
      name: 'Pack Howl',
      kind: 'ability',
      ranks: [
        'Bear taunts up to 3 ordinary targets for 2 seconds and gains a barrier equal to 8% of its Maximum Health',
        'Taunts up to 4 targets for 3 seconds and gains a barrier equal to 12% of its Maximum Health',
      ],
    },
    {
      name: 'Hunting Ground',
      kind: 'extension',
      ranks: [
        "Bear's first basic hit against a target it taunted deals 10% more damage",
        '18% more damage on one attack per Pack Howl',
      ],
    },
    {
      name: 'Raking Claws',
      kind: 'extension',
      ranks: ['Pounce applies 1 stack of Bleed', 'Applies 2 stacks of Bleed'],
    },
    {
      name: 'Maul Command',
      kind: 'ability',
      ranks: [
        'Bear hits one target in reach for 130% of its basic attack damage and applies 1 stack of Bleed',
        'Bear deals 160% of its basic attack damage and applies 2 stacks of Bleed while staying in place',
      ],
    },
    {
      name: 'Savage Rush',
      kind: 'ability',
      ranks: [
        'Bear sweeps up to 3 nearby targets for 120% of its basic attack damage and applies 1 stack of Bleed to each',
        '160% of basic attack damage to up to 4 targets and 2 stacks of Bleed each',
      ],
    },
    {
      name: 'Shared Prey',
      kind: 'extension',
      ranks: [
        "After Maul Command hits a target affected by your Bleed, Bear's next basic hit against that target within 3 seconds deals 8% more damage",
        '15% more damage, with one charge',
      ],
    },
    {
      name: 'Savage Wounds',
      kind: 'extension',
      ranks: [
        'Bear can apply up to 10 of your Bleed stacks to each target',
        'Bear can apply up to 15 of your Bleed stacks to each target',
      ],
    },
    {
      name: 'Pack Instinct',
      kind: 'extension',
      ranks: [
        'Bear takes 5% less damage from the first direct hit it receives during its Pack Howl taunt',
        '10% less damage on the first hit. This effect grants no healing',
      ],
    },
  ],
} as const satisfies TalentBranch;
