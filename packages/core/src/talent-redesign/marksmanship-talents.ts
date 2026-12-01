import { rangerAttackTuning } from './ranger-attacks-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';

export const marksmanshipTalents = {
  name: 'Marksmanship',
  talents: [
    {
      name: 'Steady Rhythm',
      kind: 'extension',
      ranks: [
        'After two basic hits, your next basic arrow deals 10% more damage',
        '15% more damage, with one charge per shot',
      ],
    },
    {
      name: 'Piercing Volley',
      kind: 'ability',
      ranks: [
        talentRankText`Fires one arrow that hits the first target for ${['power', rangerAttackTuning.rank.volleyPrimary[0]]} and the next for ${['power', rangerAttackTuning.rank.volleyPierced[0]]}`,
        talentRankText`${['power', rangerAttackTuning.rank.volleyPrimary[1]]} to the first target and ${['power', rangerAttackTuning.rank.volleyPierced[1]]} to the next two`,
      ],
    },
    {
      name: 'Rain of Arrows',
      kind: 'ability',
      ranks: [
        talentRankText`Creates an area for 2 seconds that hits twice for ${['power', rangerAttackTuning.rank.rainDamage[0]]} each`,
        talentRankText`Creates an area for 2 seconds that hits twice for ${['power', rangerAttackTuning.rank.rainDamage[1]]} each`,
      ],
    },
    {
      name: 'Crossfire',
      kind: 'extension',
      ranks: [
        'The first target Piercing Volley hits after piercing takes 8% more damage from the hit',
        '14% more damage, with the same number of projectiles and pierces',
      ],
    },
    {
      name: 'Marked Quarry',
      kind: 'extension',
      ranks: [
        'Piercing Volley marks the first target for 4 seconds. The next Heartseeker deals 10% more damage to it',
        'Heartseeker +20%',
      ],
    },
    {
      name: 'Ricochet Shot',
      kind: 'ability',
      ranks: [
        talentRankText`Fires one arrow for ${['power', rangerAttackTuning.rank.ricochetPrimary[0]]} that bounces once within ${['range', rangerAttackTuning.shot.ricochet]} units for ${['power', rangerAttackTuning.rank.ricochetSecondary[0]]}`,
        talentRankText`${['power', rangerAttackTuning.rank.ricochetPrimary[1]]} on the first hit and ${['power', rangerAttackTuning.rank.ricochetSecondary[1]]} on the single bounce. The arrow hits each target once`,
      ],
    },
    {
      name: 'Heartseeker',
      kind: 'ability',
      ranks: [
        talentRankText`Hits one target for ${['power', rangerAttackTuning.rank.heartseekerDamage[0]]}`,
        talentRankText`${['power', rangerAttackTuning.rank.heartseekerDamage[1]]}`,
      ],
    },
    {
      name: 'Clear Skies',
      kind: 'extension',
      ranks: [
        'The first Rain of Arrows pulse deals 10% more damage if you were standing still when you cast it',
        '18% more damage on the first pulse only',
      ],
    },
    {
      name: 'Clean Finish',
      kind: 'extension',
      ranks: [
        'After a Heartseeker kill, your next Piercing Volley within 5 seconds deals 10% more damage',
        '18% more damage, with one charge',
      ],
    },
    {
      name: 'Perfect Sequence',
      kind: 'extension',
      ranks: [
        'Using two different direct active talents within 5 seconds increases Heartseeker damage by 8%',
        '14% more damage, with one charge consumed once',
      ],
    },
  ],
} as const satisfies TalentBranch;
