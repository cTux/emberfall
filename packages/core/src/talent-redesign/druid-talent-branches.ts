import { elementalTalents } from './elemental-talents.ts';
import { beastbondTalents } from './beastbond-talents.ts';
import { restorationTalents } from './restoration-talents.ts';
import { trailwardenTalents } from './trailwarden-talents.ts';

export const druidTalentBranches = [
  elementalTalents,
  beastbondTalents,
  restorationTalents,
  trailwardenTalents,
] as const;
