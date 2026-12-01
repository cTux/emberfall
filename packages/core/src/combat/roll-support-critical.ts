import { PERCENT } from '@emberfall/core/contracts';
import type { CharacterStats } from '../content/rules.ts';
import { isChanced } from '../utils/isChanced.ts';

export function rollSupportCritical(
  amount: number,
  stats: Pick<CharacterStats, 'criticalChance' | 'criticalMultiplier'>,
  random: () => number,
) {
  if (amount <= 0) {
    return amount;
  }

  return isChanced(stats.criticalChance * PERCENT, random)
    ? amount * stats.criticalMultiplier
    : amount;
}
