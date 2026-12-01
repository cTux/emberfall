import { BARRIER_POWER_PER_HEALTH_FRACTION } from './barrier-power-per-health-fraction.ts';

export function powerScaledBarrier(maximumHealth: number, healthFraction: number, power: number) {
  return Math.max(0, (maximumHealth + power * BARRIER_POWER_PER_HEALTH_FRACTION) * healthFraction);
}
