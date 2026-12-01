import { druidAttackTuning } from './druid-attacks-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';

export const elementalTalents = {
  name: 'Elemental',
  talents: [
    {
      name: 'Living Thorns',
      kind: 'extension',
      ranks: [
        'Your first direct hit on a target affected by your Roots deals 10% more damage, once every 3 seconds per target',
        '+16%',
      ],
    },
    {
      name: 'Thorn Spear',
      kind: 'ability',
      ranks: [
        talentRankText`${['power', druidAttackTuning.rank.thornDamage[0]]} to the primary target`,
        talentRankText`${['power', druidAttackTuning.rank.thornDamage[1]]}`,
      ],
    },
    {
      name: 'Moonfall',
      kind: 'ability',
      ranks: [
        talentRankText`Hits up to 4 targets for ${['power', druidAttackTuning.rank.moonfallDamage[0]]} in a ${['range', druidAttackTuning.rank.moonfallRadius[0]]}-unit area`,
        talentRankText`Hits up to 5 targets for ${['power', druidAttackTuning.rank.moonfallDamage[1]]} in a ${['range', druidAttackTuning.rank.moonfallRadius[1]]}-unit area`,
      ],
    },
    {
      name: 'Overgrowth',
      kind: 'extension',
      ranks: [
        'The first Moonfall hit against a target affected by your Roots deals 8% more damage',
        '14% more damage to the first eligible target per cast',
      ],
    },
    {
      name: 'Forked Growth',
      kind: 'extension',
      ranks: [
        'Thorn Spear hits one enemy near the primary target for 35% of the initial damage',
        '50% of the initial damage to one secondary target',
      ],
    },
    {
      name: 'Vine Chain',
      kind: 'ability',
      ranks: [
        talentRankText`Hits for ${['power', druidAttackTuning.rank.vinePrimary[0]]} and bounces once within ${['range', druidAttackTuning.nature.chainRange]} units for ${['power', druidAttackTuning.rank.vineBounce[0]]}`,
        talentRankText`${['power', druidAttackTuning.rank.vinePrimary[1]]} on the first hit and ${['power', druidAttackTuning.rank.vineBounce[1]]} on the single bounce`,
      ],
    },
    {
      name: 'Wild Tempest',
      kind: 'ability',
      ranks: [
        talentRankText`Three area pulses over 3 seconds deal ${['power', druidAttackTuning.rank.tempestDamage[0]]} each`,
        talentRankText`Three area pulses over 3 seconds deal ${['power', druidAttackTuning.rank.tempestDamage[1]]} each`,
      ],
    },
    {
      name: 'Natural Cycle',
      kind: 'extension',
      ranks: [
        'After Vine Chain, your next Thorn Spear within 4 seconds deals 8% more damage to its primary target',
        '14% more damage, with one charge',
      ],
    },
    {
      name: 'Lunar Bloom',
      kind: 'extension',
      ranks: [
        'Moonfall increases the damage of the first Wild Tempest pulse within 4 seconds by 15%',
        '25% more damage, with one charge',
      ],
    },
    {
      name: 'Lunar Focus',
      kind: 'extension',
      ranks: [
        'If the first Wild Tempest pulse hits exactly one target, it deals 10% more damage',
        '18% more damage on the first pulse only',
      ],
    },
  ],
} as const satisfies TalentBranch;
