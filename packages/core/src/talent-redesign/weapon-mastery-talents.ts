import { warriorAttackTuning } from './warrior-attacks-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';

export const weaponMasteryTalents = {
  name: 'Weapon Mastery',
  talents: [
    {
      name: 'Follow Through',
      kind: 'extension',
      ranks: [
        'The first secondary target of a basic cleave takes 10% more damage',
        'The first secondary target takes 20% more damage',
      ],
    },
    {
      name: 'Cleaving Strike',
      kind: 'ability',
      ranks: [
        talentRankText`Sweeps up to 3 targets in an arc in front of you for ${['power', warriorAttackTuning.rank.cleaveDamage[0]]}`,
        talentRankText`${['power', warriorAttackTuning.rank.cleaveDamage[1]]} to up to 4 targets`,
      ],
    },
    {
      name: 'Whirlwind',
      kind: 'ability',
      ranks: [
        talentRankText`Hits twice around you, 0.4 seconds apart, for ${['power', warriorAttackTuning.rank.whirlwindDamage[0]]} each`,
        talentRankText`Hits twice around you, 0.4 seconds apart, for ${['power', warriorAttackTuning.rank.whirlwindDamage[1]]} each`,
      ],
    },
    {
      name: 'Advancing Storm',
      kind: 'extension',
      ranks: [
        "Whirlwind's final hit deals 10% more damage to one target in front of you",
        '18% more damage to one target in front of you. You stay in place',
      ],
    },
    {
      name: 'Second Impact',
      kind: 'extension',
      ranks: [
        talentRankText`Cleaving Strike adds one delayed hit for ${['power', warriorAttackTuning.rank.secondImpact[0]]} against the primary target`,
        talentRankText`The delayed hit deals ${['power', warriorAttackTuning.rank.secondImpact[1]]}`,
      ],
    },
    {
      name: 'Earthshatter',
      kind: 'ability',
      ranks: [
        talentRankText`Hits up to 3 enemies in a line for ${['power', warriorAttackTuning.rank.earthshatterDamage[0]]}`,
        talentRankText`${['power', warriorAttackTuning.rank.earthshatterDamage[1]]} to up to 4 enemies`,
      ],
    },
    {
      name: 'Execution',
      kind: 'ability',
      ranks: [
        talentRankText`Hits for ${['power', warriorAttackTuning.rank.executeDamage[0]]} and deals 25% more damage to a target below 25% HP`,
        talentRankText`${['power', warriorAttackTuning.rank.executeDamage[1]]} and 40% more damage to targets below 25% HP`,
      ],
    },
    {
      name: 'Fault Lines',
      kind: 'extension',
      ranks: [
        'Earthshatter deals 10% more damage to the first enemy it hits after the primary target',
        '20% more damage to the first secondary target',
      ],
    },
    {
      name: 'Battle Rhythm',
      kind: 'extension',
      ranks: [
        'After two basic slashes, your next Cleaving Strike or Whirlwind deals 10% more damage',
        '20% more damage after two basic slashes, with one charge per cast',
      ],
    },
    {
      name: 'Killing Momentum',
      kind: 'extension',
      ranks: [
        'An Execution kill increases the damage of your next basic slash within 4 seconds by 10%',
        '18% more damage, with one charge',
      ],
    },
  ],
} as const satisfies TalentBranch;
