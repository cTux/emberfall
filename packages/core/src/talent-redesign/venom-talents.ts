import { rangerAttackTuning } from './ranger-attacks-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';

export const venomTalents = {
  name: 'Venom',
  talents: [
    {
      name: 'Toxic Tips',
      kind: 'extension',
      ranks: [
        'Basic arrows gain 12 percentage points of Poison chance',
        'Gain 20 percentage points of Poison chance',
      ],
    },
    {
      name: 'Venom Volley',
      kind: 'ability',
      ranks: [
        talentRankText`Hits the primary target for ${['power', rangerAttackTuning.rank.venomDamage[0]]} and applies 2 stacks of Poison for 5 seconds`,
        talentRankText`${['power', rangerAttackTuning.rank.venomDamage[1]]} and 3 stacks of Poison for 5 seconds`,
      ],
    },
    {
      name: 'Poison Flask',
      kind: 'ability',
      ranks: [
        talentRankText`Creates a ${['range', rangerAttackTuning.rank.flaskRadius[0]]}-unit zone for 2 seconds. Each second, up to 4 targets take ${['power', rangerAttackTuning.rank.flaskDamage[0]]} and gain 1 stack of Poison for 5 seconds`,
        talentRankText`Creates a ${['range', rangerAttackTuning.rank.flaskRadius[1]]}-unit zone for 3 seconds. Each pulse deals ${['power', rangerAttackTuning.rank.flaskDamage[1]]} and applies 1 stack of Poison for 5 seconds`,
      ],
    },
    {
      name: 'Leaking Quiver',
      kind: 'extension',
      ranks: [
        'Venom Volley refreshes your Poison on the first target to at least 3 seconds',
        'Refreshes Poison to at least 4 seconds',
      ],
    },
    {
      name: 'Toxic Ground',
      kind: 'extension',
      ranks: [
        'The final Flask pulse refreshes Poison in the area to at least 3 seconds',
        'Refreshes Poison to at least 4 seconds',
      ],
    },
    {
      name: 'Serpent Nest',
      kind: 'ability',
      ranks: [
        talentRankText`After 2 seconds, hits up to 3 already poisoned enemies within ${['range', rangerAttackTuning.venom.nestRadius]} units for ${['power', rangerAttackTuning.rank.nestDamage[0]]} and applies 1 stack of Poison for 5 seconds`,
        talentRankText`After 2 seconds, hits for ${['power', rangerAttackTuning.rank.nestDamage[1]]} and applies 2 stacks of Poison for 5 seconds in one pulse`,
      ],
    },
    {
      name: 'Catalyst',
      kind: 'ability',
      ranks: [
        talentRankText`Consumes up to 2 of your Poison stacks for ${['power', rangerAttackTuning.rank.catalystDamage[0]]} per stack`,
        talentRankText`Consumes up to 3 stacks for ${['power', rangerAttackTuning.rank.catalystDamage[1]]} per stack`,
      ],
    },
    {
      name: 'Plague Carrier',
      kind: 'extension',
      ranks: [
        'When your Poison kills an enemy, one nearby enemy within 75 units gains 1 stack of Poison',
        'Spreads to up to two nearby enemies. Poison applied this way cannot spread again',
      ],
    },
    {
      name: 'Concentrated Venom',
      kind: 'extension',
      ranks: [
        'You can apply up to 10 Poison stacks to each target',
        'You can apply up to 15 Poison stacks to each target',
      ],
    },
    {
      name: 'Virulent Reaction',
      kind: 'extension',
      ranks: [
        'Catalyst deals 8% more direct damage if the target has at least 3 stacks of Poison',
        '14% more direct damage, with the same number of stacks consumed',
      ],
    },
  ],
} as const satisfies TalentBranch;
