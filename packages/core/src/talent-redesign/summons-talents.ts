import { companionCommandTuning } from './companion-commands-tuning.ts';
import { talentRankText } from '../talent-rank-text.ts';
import type { TalentBranch } from './talent-branch.ts';
import { MILLISECONDS_PER_SECOND } from '@emberfall/core/contracts';
import { PARTY_TALENT_BUFF_SECONDS } from './party-talent-buff-seconds.ts';
import { SUMMON_TUNING } from './summon-tuning.ts';

export const summonsTalents = {
  name: 'Summons',
  talents: [
    {
      name: 'Elemental Bond',
      kind: 'extension',
      ranks: [
        talentRankText`Summons a permanent Fire Elemental. Its melee attack deals ${['companionPower', 1]} and its 90-unit fire aura deals ${['companionAuraPower', SUMMON_TUNING.auraPower[0]]} per second while in combat`,
        "The Fire Elemental's basic attack deals 15% more damage",
      ],
    },
    {
      name: 'Summon Imp',
      kind: 'ability',
      ranks: [
        talentRankText`Summons a ranged Imp for ${SUMMON_TUNING.impDurationMs[0] / MILLISECONDS_PER_SECOND} seconds. It fires a volley every 1.25 seconds, dealing ${['summonPower', SUMMON_TUNING.imp.power]} per bolt`,
        `The Imp lasts ${SUMMON_TUNING.impDurationMs[1] / MILLISECONDS_PER_SECOND} seconds. Recasting replaces the previous Imp`,
      ],
    },
    {
      name: 'Scholar’s Insight',
      kind: 'ability',
      ranks: [
        `Party members gain 25% XP for ${PARTY_TALENT_BUFF_SECONDS} seconds`,
        `Party members gain 50% XP for ${PARTY_TALENT_BUFF_SECONDS} seconds`,
      ],
    },
    {
      name: 'Stable Embers',
      kind: 'extension',
      ranks: [
        'The Fire Elemental gains 8% Maximum Health',
        'Gains 15% of its unbuffed Maximum Health',
      ],
    },
    {
      name: 'Ember Aura',
      kind: 'extension',
      ranks: [
        talentRankText`The Fire Elemental's aura deals ${['companionAuraPower', SUMMON_TUNING.auraPower[1]]} per second and slows nearby enemies by 20%`,
        talentRankText`The aura deals ${['companionAuraPower', SUMMON_TUNING.auraPower[2]]} per second and slows by 30%. Bosses are immune to the slow`,
      ],
    },
    {
      name: 'Recall Elemental',
      kind: 'ability',
      ranks: [
        'Your living Fire Elemental interrupts its attack and returns to you for 2 seconds with 20% increased movement speed',
        '30% increased movement speed for 2 seconds. The respawn timer stays the same',
      ],
    },
    {
      name: 'Elemental Flare',
      kind: 'ability',
      ranks: [
        talentRankText`Commands your living Fire Elemental to hit up to 4 targets for ${['companionPower', companionCommandTuning.rank.flareDamage[0]]}`,
        talentRankText`${['companionPower', companionCommandTuning.rank.flareDamage[1]]} to up to 5 targets, with no Burn`,
      ],
    },
    {
      name: 'Flare Reach',
      kind: 'extension',
      ranks: [
        talentRankText`Increases Elemental Flare's radius by ${['range', companionCommandTuning.rank.flareReach[0]]} units`,
        talentRankText`Increases the radius by ${['range', companionCommandTuning.rank.flareReach[1]]} units, with the same target limit and Burn rules`,
      ],
    },
    {
      name: 'Imp Focus',
      kind: 'extension',
      ranks: [
        'The first volley from each Imp deals 15% more damage',
        '25% more damage on the first volley, with the same Ignite chance',
      ],
    },
    {
      name: 'Controlled Conjuring',
      kind: 'extension',
      ranks: [
        'The first direct hit against your Fire Elemental within 3 seconds of summoning an Imp deals 10% less damage',
        '18% less damage, once per summon',
      ],
    },
  ],
} as const satisfies TalentBranch;
