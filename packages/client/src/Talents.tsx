import { TalentIcon } from './talent-icons';
import { memo } from 'react';
import type { ClientMessage, Player } from '@emberfall/core/contracts';
import { TALENT_COLUMNS, characterStats, talentLearningState } from '@emberfall/core';
import { TalentTree } from '@emberfall/ui';
import { sameTalentProgress } from './talent-progress';
import { TalentDescription } from './TalentDescription';

function TalentsView({ player, send }: { player: Player; send: (message: ClientMessage) => void }) {
  const classId = player.classId ?? 'warrior';
  const { points, nodes } = talentLearningState(player);
  const stats = characterStats(player);

  return (
    <TalentTree
      columns={TALENT_COLUMNS[classId]}
      points={points}
      onLearn={(nodeId) => {
        return send({ type: 'learnTalent', nodeId });
      }}
      nodes={nodes.map((node) => {
        return {
          ...node,
          description: <TalentDescription node={node} player={player} stats={stats} />,
          icon: <TalentIcon classId={classId} index={node.column * 10 + node.row} />,
        };
      })}
    />
  );
}

export const Talents = memo(TalentsView, (previous, next) => {
  const before = previous.player;
  const after = next.player;
  const previousStats = characterStats(before);
  const nextStats = characterStats(after);

  return (
    previous.send === next.send &&
    sameTalentProgress(before, after) &&
    before.effectivePower === after.effectivePower &&
    before.companionPowerBonus === after.companionPowerBonus &&
    before.maxHitpoints === after.maxHitpoints &&
    previousStats.power === nextStats.power &&
    previousStats.bonuses.range === nextStats.bonuses.range &&
    previousStats.cooldownRecoveryRate === nextStats.cooldownRecoveryRate
  );
});
