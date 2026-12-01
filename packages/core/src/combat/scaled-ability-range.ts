import { PERCENT } from '@emberfall/core/contracts';

export function scaledAbilityRange(distance: number, rangeBonus: number) {
  return distance * (1 + rangeBonus / PERCENT);
}
