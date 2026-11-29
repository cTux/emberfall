import { marksmanshipTalents } from './marksmanship-talents.ts';
import { venomTalents } from './venom-talents.ts';
import { fieldcraftTalents } from './fieldcraft-talents.ts';
import { boarHandlerTalents } from './boar-handler-talents.ts';

export const rangerTalentBranches = [
  marksmanshipTalents,
  venomTalents,
  fieldcraftTalents,
  boarHandlerTalents,
] as const;
