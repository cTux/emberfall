import type { Player } from '@emberfall/core/contracts';
import { partyTalentBuffs } from './party-talent-buffs.ts';
import { generations } from '../talents/generations.ts';

export function clearTemporaryTalentEffects(player: Player) {
  partyTalentBuffs.remove(player);

  if (player.bear) {
    partyTalentBuffs.remove(player.bear);
  }

  player.imp = undefined;
  player.talentSpeed = undefined;
  generations.set(player, (generations.get(player) ?? 0) + 1);
}
