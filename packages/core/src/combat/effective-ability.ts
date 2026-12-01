import type { Game } from './ability-game.ts';
import type { EquipmentOwner } from '../equipment.ts';
import type { AbilityDefinition } from '../content/contracts.ts';
import { game } from '../game.ts';
import { COMBAT_TUNING } from './tuning.ts';
import { scaledAbilityRange } from './scaled-ability-range.ts';

export function effectiveAbility(
  player: EquipmentOwner,
  ability: Readonly<AbilityDefinition>,
  context: Game = game,
) {
  const { bonuses } = context.rules.characterStats(player);

  return {
    ...ability,
    range: scaledAbilityRange(ability.range, bonuses.range),
    manualRange: scaledAbilityRange(ability.manualRange, bonuses.range),
    count: ability.count + (ability.kind === 'fireball' ? bonuses.moreProjectiles : 0),
    bounces: ability.bounces + (ability.kind === 'roots' ? bonuses.projectilesBounce : 0),
    pierce:
      (ability.pierce ?? COMBAT_TUNING.defaultArrowPierce) +
      (ability.kind === 'arrow' ? bonuses.projectilePierce : 0),
    splashRadius: scaledAbilityRange(ability.splashRadius, bonuses.range),
    bounceRadius: scaledAbilityRange(ability.bounceRadius, bonuses.range),
  };
}
