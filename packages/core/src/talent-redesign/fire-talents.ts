import { mageAttackTuning } from './mage-attacks-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';

export const fireTalents = {
  name: 'Fire',
  talents: [
    {
      name: 'Kindling',
      kind: 'extension',
      ranks: [
        'Basic fireballs gain 10 percentage points of Ignite chance',
        'Gain 18 percentage points of Ignite chance',
      ],
    },
    {
      name: 'Flame Burst',
      kind: 'ability',
      ranks: [
        talentRankText`Hits the primary target for ${['power', mageAttackTuning.rank.flameDamage[0]]} and applies 2 stacks of Burn for 5 seconds`,
        talentRankText`${['power', mageAttackTuning.rank.flameDamage[1]]} and 3 stacks of Burn for 5 seconds`,
      ],
    },
    {
      name: 'Firestorm',
      kind: 'ability',
      ranks: [
        talentRankText`Creates a ${['range', mageAttackTuning.rank.stormRadius[0]]}-unit zone for 3 seconds. Each second, up to 4 targets take ${['power', mageAttackTuning.rank.stormDamage[0]]} and gain 1 stack of Burn for 5 seconds`,
        talentRankText`Creates a ${['range', mageAttackTuning.rank.stormRadius[1]]}-unit zone for 3 seconds. Each pulse deals ${['power', mageAttackTuning.rank.stormDamage[1]]} and applies 1 stack of Burn for 5 seconds to up to 5 targets`,
      ],
    },
    {
      name: 'Twin Embers',
      kind: 'extension',
      ranks: [
        talentRankText`Flame Burst applies 1 stack of Burn to one secondary target within ${['range', mageAttackTuning.fire.embersRadius]} units`,
        'Applies 2 stacks of Burn to one secondary target without adding projectiles',
      ],
    },
    {
      name: 'Molten Ground',
      kind: 'extension',
      ranks: [
        'The final Firestorm pulse refreshes your Burn in the area to at least 3 seconds',
        'Refreshes Burn to at least 4 seconds',
      ],
    },
    {
      name: 'Meteor',
      kind: 'ability',
      ranks: [
        talentRankText`After 0.75 seconds, hits up to 3 targets within ${['range', mageAttackTuning.fire.meteorRadius]} units for ${['power', mageAttackTuning.rank.meteorDamage[0]]} and applies 1 stack of Burn for 5 seconds`,
        talentRankText`After 0.75 seconds, hits up to 4 targets for ${['power', mageAttackTuning.rank.meteorDamage[1]]} and applies 2 stacks of Burn for 5 seconds`,
      ],
    },
    {
      name: 'Combustion',
      kind: 'ability',
      ranks: [
        talentRankText`Hits one target affected by your Burn for ${['power', mageAttackTuning.rank.combustionDamage[0]]} and increases its next 2 Burn ticks by 65%`,
        talentRankText`Hits for ${['power', mageAttackTuning.rank.combustionDamage[1]]} and increases its next 3 Burn ticks by 90%`,
      ],
    },
    {
      name: 'Ashes to Ashes',
      kind: 'extension',
      ranks: [
        'When your Burn kills an enemy, the nearest target within 75 units gains 1 stack of Burn',
        'Applies 2 stacks of Burn. Burn applied this way cannot spread again',
      ],
    },
    {
      name: 'Stoked Flames',
      kind: 'extension',
      ranks: [
        'You can apply up to 10 Burn stacks to each target',
        'You can apply up to 15 Burn stacks to each target',
      ],
    },
    {
      name: 'Steady Flame',
      kind: 'extension',
      ranks: [
        'The first boosted Combustion tick gains an extra 8 percentage points of damage',
        'Gains an extra 14 percentage points with the same number of boosted ticks',
      ],
    },
  ],
} as const satisfies TalentBranch;
