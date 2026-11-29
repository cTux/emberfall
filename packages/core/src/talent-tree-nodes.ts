import type { TalentNode } from './talent-node.ts';
import { talentNodeId } from './talent-node-id.ts';
import { redesignedTalents } from './talent-redesign/redesigned-talents.ts';
import { partyTalentBuffNames } from './talent-redesign/party-talent-buff-names.ts';

export const TALENT_TREE: readonly Readonly<TalentNode>[] = Object.freeze(
  Object.entries(redesignedTalents.branches).flatMap(([classId, branches]) => {
    return branches.flatMap((branch, column) => {
      return branch.talents.map((talent, row) => {
        return Object.freeze({
          ...talent,
          id: talentNodeId(classId, column, row),
          classId,
          column,
          row,
          level: redesignedTalents.levels[row],
          ...(partyTalentBuffNames.has(talent.name) ? { manualOnly: true as const } : {}),
          ...(talent.kind === 'ability'
            ? { slot: column * redesignedTalents.levels.length + row }
            : {}),
        });
      });
    });
  }),
);
