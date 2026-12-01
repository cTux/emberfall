import type { Player } from '@emberfall/core/contracts';
import { isChanced } from '../utils/isChanced.ts';
import { recordCombatTotal } from './record-combat-total.ts';

// Lifesteal affixes increase the chance of a heal that always restores 1% of maximum HP.
const LIFESTEAL_HEAL_FRACTION = 0.01;

export function rollLifesteal(owner: Player, chance: number, now: number, random: () => number) {
  const before = owner.hitpoints;

  if (before <= 0 || before >= owner.maxHitpoints || !isChanced(chance, random)) {
    return;
  }

  owner.hitpoints = Math.min(
    owner.maxHitpoints,
    before + owner.maxHitpoints * LIFESTEAL_HEAL_FRACTION,
  );
  recordCombatTotal(owner, 'healingMeter', owner.hitpoints - before, now);
}
