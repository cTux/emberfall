import { companionCommandTuning } from './companion-commands-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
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
        talentRankText`Bear charges a reachable target for ${['companionPower', companionCommandTuning.rank.pounceDamage[0]]}`,
        talentRankText`${['companionPower', companionCommandTuning.rank.pounceDamage[1]]}. Obstacles limit the charge`,
      ],
    },
    {
      name: 'Pack Howl',
      kind: 'ability',
      ranks: [
        talentRankText`For 2 seconds, Bear taunts up to 3 ordinary targets and gains a base barrier of 8% of its Maximum Health + ${['barrierPower', companionCommandTuning.rank.howlBarrier[0]]} HP`,
        talentRankText`For 3 seconds, Bear taunts up to 4 targets and gains a base barrier of 12% of its Maximum Health + ${['barrierPower', companionCommandTuning.rank.howlBarrier[1]]} HP`,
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
        talentRankText`Bear hits one target in reach for ${['companionPower', companionCommandTuning.rank.maulDamage[0]]} and applies 1 stack of Bleed for 5 seconds`,
        talentRankText`Bear stays in place, deals ${['companionPower', companionCommandTuning.rank.maulDamage[1]]}, and applies 2 stacks of Bleed for 5 seconds`,
      ],
    },
    {
      name: 'Savage Rush',
      kind: 'ability',
      ranks: [
        talentRankText`Bear sweeps up to 3 nearby targets for ${['companionPower', companionCommandTuning.rank.savageDamage[0]]} and applies 1 stack of Bleed for 5 seconds to each`,
        talentRankText`${['companionPower', companionCommandTuning.rank.savageDamage[1]]} to up to 4 targets and 2 stacks of Bleed for 5 seconds each`,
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
