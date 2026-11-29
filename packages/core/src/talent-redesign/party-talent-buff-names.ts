import type { PartyTalentBuff } from './party-talent-buffs.ts';

export const partyTalentBuffNames = new Map<string, PartyTalentBuff>([
  ['Power Shout', 'power'],
  ['Precision Call', 'criticalChance'],
  ['Scholar’s Insight', 'experience'],
  ['Vital Canopy', 'maximumHealth'],
]);
