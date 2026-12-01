import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';
import { PARTY_TALENT_BUFF_SECONDS } from './party-talent-buff-seconds.ts';

export const battlefieldCommandTalents = {
  name: 'Battlefield Command',
  talents: [
    {
      name: 'Steady Orders',
      kind: 'extension',
      ranks: [
        'After Repulse, take 10% less damage from the next direct hit within 2 seconds',
        '15% less damage within 2 seconds',
      ],
    },
    {
      name: 'Repulse',
      kind: 'ability',
      ranks: [
        talentRankText`Pushes up to 3 ordinary enemies 45 units. Cooldown: ${['cooldown']} seconds`,
        talentRankText`Pushes up to 4 enemies 65 units. Cooldown: ${['cooldown']} seconds`,
      ],
    },
    {
      name: 'Power Shout',
      kind: 'ability',
      ranks: [
        `Party members gain 1 Power for ${PARTY_TALENT_BUFF_SECONDS} seconds`,
        `Party members gain 2 Power for ${PARTY_TALENT_BUFF_SECONDS} seconds`,
      ],
    },
    {
      name: 'Clear the Line',
      kind: 'extension',
      ranks: [
        'Pushing two or more enemies with Repulse gives you 6% Movement Speed for 2 seconds',
        '10% Movement Speed for 2 seconds, applied to voluntary movement only',
      ],
    },
    {
      name: 'Hold the Line',
      kind: 'extension',
      ranks: ['Repulse slows enemies by 15% for 1 second', 'Slows by 20% for 1 second'],
    },
    {
      name: 'Warning Call',
      kind: 'ability',
      ranks: [
        'Marks one ordinary enemy preparing an attack for up to 2 seconds, visible to the party',
        'Marks for up to 3 seconds, ending when the enemy attacks or dies',
      ],
    },
    {
      name: 'Rallying Banner',
      kind: 'ability',
      ranks: [
        'Creates a 140-unit zone for 4 seconds. The first direct melee hit each ally takes inside it deals 12% less damage',
        'Creates a 170-unit zone for 4 seconds and reduces the first melee hit by 18%, once per player',
      ],
    },
    {
      name: 'Banner Reach',
      kind: 'extension',
      ranks: [
        "Increases Rallying Banner's radius by 10 units",
        'Increases the radius by 20 units for the same duration',
      ],
    },
    {
      name: 'Covering Counter',
      kind: 'extension',
      ranks: [
        'After pushing an enemy back, your next basic slash against it within 3 seconds deals 10% more damage',
        '20% more damage to one target per cast',
      ],
    },
    {
      name: 'Disciplined Retreat',
      kind: 'extension',
      ranks: [
        'When Rallying Banner protects a player, they gain 6% Movement Speed for 1 second',
        '10% Movement Speed for 1 second, once per player per banner',
      ],
    },
  ],
} as const satisfies TalentBranch;
