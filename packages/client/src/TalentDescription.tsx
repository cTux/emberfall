import { talentDescription, type CharacterStats } from '@emberfall/core';
import type { Player } from '@emberfall/core/contracts';
import { AbilityValue } from './AbilityValue';

export function TalentDescription({
  node,
  player,
  stats,
}: {
  node: Parameters<typeof talentDescription>[0];
  player: Player;
  stats: CharacterStats;
}) {
  return talentDescription(node, player, stats).map((part, index) => {
    return typeof part === 'string' ? part : <AbilityValue key={index} value={part.value} />;
  });
}
