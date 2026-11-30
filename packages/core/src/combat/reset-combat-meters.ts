import type { Player } from '@emberfall/core/contracts';
import { damageHistory } from './damage-history.ts';

export function resetCombatMeters(player: Player) {
  damageHistory.delete(player);
  delete player.damageMeter;
  delete player.healingMeter;
  delete player.receivedMeter;
  player.dps = 0;
}
