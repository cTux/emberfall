import type { TalentKind } from '../talent-kind.ts';

export interface TalentBranch {
  name: string;
  talents: readonly {
    name: string;
    kind: TalentKind;
    ranks: readonly [rankOne: string, rankTwo: string];
    requiresDebuffCap?: true;
  }[];
}
