import { recordCombatTotal } from './record-combat-total.ts';
import type { Player } from '@emberfall/core/contracts';
import { combatMemory } from '../talent-redesign/combat-memory.ts';

export function applyHealing(
  target: Pick<Player, 'hitpoints' | 'maxHitpoints'>,
  amount: number,
  owner: Player,
  now: number,
) {
  const before = target.hitpoints;
  const boost =
    amount > 0 && target.hitpoints < target.maxHitpoints
      ? combatMemory.consumeRecovery(target, now)
      : 0;
  target.hitpoints = Math.min(target.maxHitpoints, target.hitpoints + amount * (1 + boost));
  recordCombatTotal(owner, 'healingMeter', target.hitpoints - before, now);
}
