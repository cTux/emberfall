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
        'Bear charges a reachable target for 330% of its base attack damage',
        '430% of base attack damage. Obstacles limit the charge',
      ],
    },
    {
      name: 'Pack Howl',
      kind: 'ability',
      ranks: [
        'For 2 seconds, Bear taunts up to 3 ordinary targets and gains a barrier equal to 8% of its Maximum Health + 1.6× your Power',
        'For 3 seconds, Bear taunts up to 4 targets and gains a barrier equal to 12% of its Maximum Health + 2.4× your Power',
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
        'Bear hits one target in reach for 320% of its base attack damage and applies 1 stack of Bleed for 5 seconds',
        'Bear stays in place, deals 400% of its base attack damage, and applies 2 stacks of Bleed for 5 seconds',
      ],
    },
    {
      name: 'Savage Rush',
      kind: 'ability',
      ranks: [
        'Bear sweeps up to 3 nearby targets for 280% of its base attack damage and applies 1 stack of Bleed for 5 seconds to each',
        '360% of base attack damage to up to 4 targets and 2 stacks of Bleed for 5 seconds each',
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
