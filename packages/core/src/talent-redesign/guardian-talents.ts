import { warriorDefenseTuning } from './warrior-defense-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';

export const guardianTalents = {
  name: 'Guardian',
  talents: [
    {
      name: 'Reactive Guard',
      kind: 'extension',
      ranks: [
        'After 8 seconds without triggering this effect, take 10% less damage from the next direct hit',
        'Take 16% less damage',
      ],
    },
    {
      name: 'Shield Bash',
      kind: 'ability',
      ranks: [
        talentRankText`Strikes one target in melee range for ${['power', warriorDefenseTuning.rank.bashDamage[0]]} and stuns ordinary targets for 0.5 seconds`,
        talentRankText`${['power', warriorDefenseTuning.rank.bashDamage[1]]} and a 0.75-second stun`,
      ],
    },
    {
      name: 'Challenge',
      kind: 'ability',
      ranks: [
        talentRankText`For 2 seconds, taunts up to 3 ordinary enemies and grants a barrier equal to ${['ownHealth', warriorDefenseTuning.rank.challengeBarrier[0]]} HP`,
        talentRankText`For 3 seconds, taunts up to 4 enemies and grants a barrier equal to ${['ownHealth', warriorDefenseTuning.rank.challengeBarrier[1]]} HP`,
      ],
    },
    {
      name: 'Shield Fragments',
      kind: 'extension',
      ranks: [
        talentRankText`When Shield Bash hits, you gain a barrier equal to ${['ownHealth', warriorDefenseTuning.rank.shieldFragments[0]]} HP for 2 seconds`,
        talentRankText`Grants a barrier equal to ${['ownHealth', warriorDefenseTuning.rank.shieldFragments[1]]} HP for 2 seconds`,
      ],
    },
    {
      name: 'Reprisal',
      kind: 'extension',
      ranks: [
        talentRankText`Your first slash after your barrier fully absorbs a hit heals you for ${['ownHealth', warriorDefenseTuning.reprisal[0]]} HP`,
        talentRankText`Heals for ${['ownHealth', warriorDefenseTuning.reprisal[1]]} HP, once per barrier`,
      ],
    },
    {
      name: 'Brace',
      kind: 'ability',
      ranks: [
        'The next direct hit within 2 seconds deals 18% less damage. If Shield Wall is active, the stronger effect applies',
        'The next direct hit within 2 seconds deals 25% less damage. If Shield Wall is active, the stronger effect applies',
      ],
    },
    {
      name: 'Shield Wall',
      kind: 'ability',
      ranks: ['Take 20% less damage for 3 seconds', 'Take 30% less damage for 3 seconds'],
    },
    {
      name: 'Lasting Guard',
      kind: 'extension',
      ranks: ['Your Challenge barrier lasts 0.5 seconds longer', 'Lasts 1 second longer'],
    },
    {
      name: 'Unbroken',
      kind: 'extension',
      ranks: [
        talentRankText`If Shield Wall reduces damage from a direct hit, gain a barrier equal to ${['ownHealth', warriorDefenseTuning.rank.unbroken[0]]} HP for 3 seconds when Shield Wall expires`,
        talentRankText`Gain a barrier equal to ${['ownHealth', warriorDefenseTuning.rank.unbroken[1]]} HP for 3 seconds`,
      ],
    },
    {
      name: 'Iron Recovery',
      kind: 'extension',
      ranks: [
        'If Shield Wall reduces direct damage, the first heal you receive within 3 seconds is 8% stronger',
        '14% stronger, once per cast',
      ],
    },
  ],
} as const satisfies TalentBranch;
