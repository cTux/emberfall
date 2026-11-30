import type { Game } from './ability-game.ts';
import type { Player } from '@emberfall/core/contracts';
import { game } from '../game.ts';

export function defaultSpellRange(
  player: Pick<Player, 'classId' | 'autoTarget' | 'equipment' | 'equipmentItems'>,
  context: Game = game,
) {
  const stats = context.rules.characterStats(player);

  if (!stats.hasWeapon) {
    return 0;
  }

  return player.autoTarget === false ? stats.manualRange : stats.range;
}
