import { weaponMasteryTalents } from './weapon-mastery-talents.ts';
import { bloodlettingTalents } from './bloodletting-talents.ts';
import { guardianTalents } from './guardian-talents.ts';
import { battlefieldCommandTalents } from './battlefield-command-talents.ts';

export const warriorTalentBranches = [
  weaponMasteryTalents,
  bloodlettingTalents,
  guardianTalents,
  battlefieldCommandTalents,
] as const;
