import type { TalentKind } from './talent-kind.ts';
import type { TalentRankText } from './talent-rank-text.ts';

export interface TalentNode {
  id: string;
  kind: TalentKind;
  classId: string;
  column: number;
  row: number;
  level: number;
  name: string;
  ranks: readonly [rankOne: TalentRankText, rankTwo: TalentRankText];
  partyBuff?: true;
  slot?: number;
}
