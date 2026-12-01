import { mageAttackTuning } from './mage-attacks-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';

export const arcaneTalents = {
  name: 'Arcane',
  talents: [
    {
      name: 'Resonance',
      kind: 'extension',
      ranks: [
        'Direct Arcane area damage deals 8% more damage to the first secondary target',
        '+14%',
      ],
    },
    {
      name: 'Prismatic Orb',
      kind: 'ability',
      ranks: [
        talentRankText`Instant area hit for ${['power', mageAttackTuning.rank.orbDamage[0]]} in a radius of ${['range', mageAttackTuning.rank.orbRadius[0]]} units`,
        talentRankText`${['power', mageAttackTuning.rank.orbDamage[1]]} in a radius of ${['range', mageAttackTuning.rank.orbRadius[1]]} units`,
      ],
    },
    {
      name: 'Arcane Black Hole',
      kind: 'ability',
      ranks: [
        talentRankText`Creates a field for 2 seconds with a radius of 160 units. Affects up to 5 enemies with a ${['cooldown']}-second cooldown`,
        talentRankText`Creates a field for 3 seconds with a radius of 200 units. Affects up to 6 enemies with a ${['cooldown']}-second cooldown`,
      ],
    },
    {
      name: 'Refraction',
      kind: 'extension',
      ranks: [
        'Prismatic Orb deals 8% more damage to a distant target in the outer third of the field',
        '14% more damage to the farthest eligible target per cast',
      ],
    },
    {
      name: 'Unstable Magic',
      kind: 'extension',
      ranks: [
        "The first direct Arcane area hit per cast against an enemy affected by your Burn creates an explosion for 5% of that hit's damage",
        "10% of that hit's damage, with one explosion per cast",
      ],
    },
    {
      name: 'Arcane Lance',
      kind: 'ability',
      ranks: [
        talentRankText`Hits up to 2 targets in a line for ${['power', mageAttackTuning.rank.lanceDamage[0]]}`,
        talentRankText`${['power', mageAttackTuning.rank.lanceDamage[1]]} to up to 3 targets, with one Unstable Magic explosion across all hits`,
      ],
    },
    {
      name: 'Arcane Collapse',
      kind: 'ability',
      ranks: [
        talentRankText`After a 0.6-second warning, hits for ${['power', mageAttackTuning.rank.collapseDamage[0]]} in a radius of ${['range', mageAttackTuning.rank.collapseRadius[0]]} units`,
        talentRankText`After a 0.6-second warning, hits for ${['power', mageAttackTuning.rank.collapseDamage[1]]} in a radius of ${['range', mageAttackTuning.rank.collapseRadius[1]]} units`,
      ],
    },
    {
      name: 'Residual Energy',
      kind: 'extension',
      ranks: [
        'Arcane Collapse increases the damage of your next Arcane Lance within 4 seconds by 8%',
        '14% more damage, with one charge',
      ],
    },
    {
      name: 'Convergence',
      kind: 'extension',
      ranks: [
        'Your first Prismatic Orb or Arcane Collapse deals 10% more damage to targets inside your Black Hole',
        '18% more damage, once per field',
      ],
    },
    {
      name: 'Singularity',
      kind: 'extension',
      ranks: [
        talentRankText`After your Black Hole expires, your next Prismatic Orb within 2 seconds has its radius increased by ${['range', mageAttackTuning.rank.singularity[0]]} units`,
        talentRankText`Increases the radius by ${['range', mageAttackTuning.rank.singularity[1]]} units with the same pull strength`,
      ],
    },
  ],
} as const satisfies TalentBranch;
