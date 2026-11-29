import type { TalentBranch } from './talent-branch.ts';
import { warriorTalentBranches } from './warrior-talent-branches.ts';
import { rangerTalentBranches } from './ranger-talent-branches.ts';
import { mageTalentBranches } from './mage-talent-branches.ts';
import { druidTalentBranches } from './druid-talent-branches.ts';

// The first row is immediately available; each following row opens two levels later.
const levels = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19] as const;

export const redesignedTalents = {
  levels,
  branches: {
    warrior: warriorTalentBranches,
    ranger: rangerTalentBranches,
    mage: mageTalentBranches,
    druid: druidTalentBranches,
  } satisfies Record<string, readonly TalentBranch[]>,
} as const;
