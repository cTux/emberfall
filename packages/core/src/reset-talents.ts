import { TALENT_TREE } from './talent-tree-nodes.ts';
import { isTalentLearned } from './is-talent-learned.ts';
import { talentResetCost } from './talent-reset-cost.ts';
import type { CharacterProgress } from '@emberfall/core/contracts';

export function resetTalents(
  progress: Pick<CharacterProgress, 'level' | 'talents' | 'coins' | 'talentSlots'>,
) {
  if (
    !TALENT_TREE.some((node) => {
      return isTalentLearned(progress, node.id);
    })
  ) {
    throw new Error('You have no talent points to reset.');
  }

  const cost = talentResetCost(progress.level);
  const coins = progress.coins ?? 0;

  if (coins < cost) {
    throw new Error(`You need ${cost} coins to reset your talent points.`);
  }

  progress.talents = {};
  progress.talentSlots = [null, null, null, null];
  progress.coins = coins - cost;
}
