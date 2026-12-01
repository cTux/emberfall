import { rangerSupportTuning } from './ranger-support-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';
import { PARTY_TALENT_BUFF_SECONDS } from './party-talent-buff-seconds.ts';

export const fieldcraftTalents = {
  name: 'Fieldcraft',
  talents: [
    {
      name: 'Evasive Instinct',
      kind: 'extension',
      ranks: [
        'Once every 10 seconds, take 12% less damage from the first enemy projectile that hits you',
        'Take 20% less damage',
      ],
    },
    {
      name: 'Repelling Shot',
      kind: 'ability',
      ranks: [
        talentRankText`Hits one target for ${['power', rangerSupportTuning.rank.repellingDamage[0]]} and slows it by 20% for 2 seconds`,
        talentRankText`${['power', rangerSupportTuning.rank.repellingDamage[1]]} and a 30% slow for 2 seconds. Bosses are immune to the slow`,
      ],
    },
    {
      name: 'Precision Call',
      kind: 'ability',
      ranks: [
        `Party members gain 2.5 percentage points of Critical Chance for ${PARTY_TALENT_BUFF_SECONDS} seconds`,
        `Party members gain 5 percentage points of Critical Chance for ${PARTY_TALENT_BUFF_SECONDS} seconds`,
      ],
    },
    {
      name: 'Wind Reading',
      kind: 'extension',
      ranks: [
        'Repelling Shot slows an enemy for 0.5 seconds longer if it is preparing a ranged attack',
        'Slows for 1 second longer. The enemy continues preparing its attack',
      ],
    },
    {
      name: 'Countershot',
      kind: 'extension',
      ranks: [
        'After Evasive Instinct triggers, your next basic arrow within 3 seconds deals 10% more damage',
        '18% more damage, with one charge',
      ],
    },
    {
      name: 'Covering Fire',
      kind: 'ability',
      ranks: [
        talentRankText`Hits for ${['power', rangerSupportTuning.rank.coveringDamage[0]]}. The target's next direct shot within 3 seconds deals 12% less damage to players`,
        talentRankText`${['power', rangerSupportTuning.rank.coveringDamage[1]]} and 18% less damage from the next direct shot within 3 seconds. Bosses are immune to the damage reduction`,
      ],
    },
    {
      name: 'Wind Screen',
      kind: 'ability',
      ranks: [
        'Creates a 160-unit zone for 4 seconds where players take 15% less projectile damage',
        'Creates a 180-unit zone for 4 seconds that reduces projectile damage by 22%',
      ],
    },
    {
      name: 'Screen Drill',
      kind: 'extension',
      ranks: [
        'Wind Screen lasts 0.5 seconds longer',
        'Lasts 1 second longer with the same protection',
      ],
    },
    {
      name: 'Shared Cover',
      kind: 'extension',
      ranks: [
        'For 2 seconds after leaving Wind Screen, take 5% less projectile damage',
        'Take 8% less projectile damage. This protection cannot stack with Wind Screen',
      ],
    },
    {
      name: 'Quick Signals',
      kind: 'extension',
      ranks: [
        'Your first critical hit under Precision Call grants you 6% Movement Speed for 2 seconds',
        '10% Movement Speed for 2 seconds, once per buff duration',
      ],
    },
  ],
} as const satisfies TalentBranch;
