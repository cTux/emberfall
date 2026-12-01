import type { Player } from '@emberfall/core/contracts';
import { applyHealing } from '../combat/apply-healing.ts';
import { rollSupportCritical } from '../combat/roll-support-critical.ts';
import type { CharacterStats } from '../content/rules.ts';

type HealingTarget = Pick<Player, 'x' | 'y' | 'hitpoints' | 'maxHitpoints'>;

export function heal(
  player: HealingTarget,
  fraction: number,
  owner: Player,
  now: number,
  stats: CharacterStats,
  random: () => number,
) {
  const amount = rollSupportCritical(player.maxHitpoints * fraction, stats, random);
  applyHealing(player, amount, owner, now);
}
