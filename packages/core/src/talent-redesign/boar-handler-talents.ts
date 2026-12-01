import { companionCommandTuning } from './companion-commands-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';

export const boarHandlerTalents = {
  name: 'Boar Handler',
  talents: [
    {
      name: 'Boar Bond',
      kind: 'extension',
      ranks: [
        talentRankText`Unlocks a permanent Boar. Its base attack deals ${['companionPower', 1]}`,
        "Boar's basic attacks deal 12% more damage than at rank 1",
      ],
    },
    {
      name: 'Tusk Bash',
      kind: 'ability',
      ranks: [
        talentRankText`Boar hits one target in melee range for ${['companionPower', companionCommandTuning.rank.bashDamage[0]]} and stuns ordinary targets for 0.6 seconds`,
        talentRankText`${['companionPower', companionCommandTuning.rank.bashDamage[1]]} and a 0.9-second stun`,
      ],
    },
    {
      name: 'Bristled Hide',
      kind: 'extension',
      ranks: ['Boar gains 10% Maximum Health', '+20%'],
    },
    {
      name: 'Keen Scent',
      kind: 'extension',
      ranks: [
        'Boar chases targets affected by your Poison 5% faster within its existing hunting area',
        'Chases 10% faster within the same area',
      ],
    },
    {
      name: 'Stout Frame',
      kind: 'extension',
      ranks: [
        "Increases Boar's sprite size by 10%",
        'Increases sprite size by 20%, with the same range and collision',
      ],
    },
    {
      name: 'Recall Boar',
      kind: 'ability',
      ranks: [
        'Boar interrupts its attack and returns to you for 2 seconds with 20% increased movement speed',
        talentRankText`30% increased movement speed and a base barrier of 5% of Boar's Maximum Health + ${['barrierPower', companionCommandTuning.recallBarrier]} HP for 2 seconds. Requires a living Boar`,
      ],
    },
    {
      name: 'Tusk Sweep',
      kind: 'ability',
      ranks: [
        talentRankText`Boar sweeps up to 2 enemies for ${['companionPower', companionCommandTuning.rank.sweepDamage[0]]}`,
        talentRankText`${['companionPower', companionCommandTuning.rank.sweepDamage[1]]} to up to 3 enemies, without a stun`,
      ],
    },
    {
      name: 'Guarded Approach',
      kind: 'extension',
      ranks: [
        'The first direct hit against Boar while it returns deals 10% less damage',
        '18% less damage, once per command',
      ],
    },
    {
      name: 'Closing Tusk',
      kind: 'extension',
      ranks: [
        "Boar's first basic hit after Tusk Bash deals 15% more damage",
        '25% more damage, with one charge per command',
      ],
    },
    {
      name: 'Tusk Discipline',
      kind: 'extension',
      ranks: [
        'Tusk Sweep deals 12% more damage to a target Boar stunned in the last 4 seconds',
        '20% more damage to that target, with the same stun duration',
      ],
    },
  ],
} as const satisfies TalentBranch;
