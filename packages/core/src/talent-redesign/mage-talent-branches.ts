import { fireTalents } from './fire-talents.ts';
import { arcaneTalents } from './arcane-talents.ts';
import { frostTalents } from './frost-talents.ts';
import { summonsTalents } from './summons-talents.ts';

export const mageTalentBranches = [
  fireTalents,
  arcaneTalents,
  frostTalents,
  summonsTalents,
] as const;
