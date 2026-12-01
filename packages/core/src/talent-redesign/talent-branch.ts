import type { TalentKind } from '../talent-kind.ts';
import type { TalentRankText } from '../talent-rank-text.ts';

export interface TalentBranch {
  name: string;
  talents: readonly {
    name: string;
    kind: TalentKind;
    ranks: readonly [rankOne: TalentRankText, rankTwo: TalentRankText];
  }[];
}
