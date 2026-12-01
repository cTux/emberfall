import type { TalentBranch } from './talent-branch.ts';

export const boarHandlerTalents = {
  name: 'Boar Handler',
  talents: [
    {
      name: 'Boar Bond',
      kind: 'extension',
      ranks: [
        'Unlocks a permanent Boar. Its base attack deals 85% Power',
        "Boar's basic attacks deal 12% more damage than at rank 1",
      ],
    },
    {
      name: 'Tusk Bash',
      kind: 'ability',
      ranks: [
        'Boar hits one target in melee range for 210% of its base attack damage and stuns ordinary targets for 0.6 seconds',
        '270% of base attack damage and a 0.9-second stun',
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
        "30% increased movement speed and a barrier equal to 5% of Boar's Maximum Health + your Power for 2 seconds. Requires a living Boar",
      ],
    },
    {
      name: 'Tusk Sweep',
      kind: 'ability',
      ranks: [
        'Boar sweeps up to 2 enemies for 260% of its base attack damage',
        '330% of base attack damage to up to 3 enemies, without a stun',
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
