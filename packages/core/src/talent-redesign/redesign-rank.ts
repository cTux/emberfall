import type { Player } from '@emberfall/core/contracts';
import { redesignedTalents } from './redesigned-talents.ts';
import { redesignNodeId } from './redesign-node-id.ts';
import { TALENT_MAX_RANK } from '../talent-max-rank.ts';

const nodeIds = new Map<string, string>();

for (const [classId, branches] of Object.entries(redesignedTalents.branches)) {
  branches.forEach((branch, column) => {
    branch.talents.forEach((talent, row) => {
      nodeIds.set(`${classId}:${talent.name}`, redesignNodeId(classId, column, row));
    });
  });
}

export function redesignRank(player: Pick<Player, 'classId' | 'talents'>, name: string) {
  const id = nodeIds.get(`${player.classId ?? 'warrior'}:${name}`);
  const rank = id ? player.talents?.[id] : undefined;

  return rank === 1 || rank === TALENT_MAX_RANK ? rank : 0;
}
