import type { Game } from './talent-combat-game.ts';
import { talentAbility } from './talent-ability.ts';
import type { Player } from '@emberfall/core/contracts';
import { game } from './game.ts';
import { recoveryCooldownMs } from './utils/recoveryCooldownMs.ts';
import { partyTalentBuffNames } from './talent-redesign/party-talent-buff-names.ts';
import { partyTalentBuffs } from './talent-redesign/party-talent-buffs.ts';

export function talentCooldownMs(player: Player, slot: number, context: Game = game) {
  const ability = talentAbility(player, slot, context);
  const rate = context.rules.characterStats(player).cooldownRecoveryRate;

  if (ability?.name && partyTalentBuffNames.has(ability.name)) {
    return Math.max(
      partyTalentBuffs.minimumCooldownMs,
      recoveryCooldownMs(ability.intervalMs, Math.max(0, rate)),
    );
  }

  return recoveryCooldownMs(ability?.intervalMs ?? 0, rate);
}
