// A barrier with a 10% Maximum Health term gains 2 HP per Power, close to Mending Seed's scaling.
const POWER_PER_HEALTH_FRACTION = 20;

export function powerScaledBarrier(maximumHealth: number, healthFraction: number, power: number) {
  return Math.max(0, (maximumHealth + power * POWER_PER_HEALTH_FRACTION) * healthFraction);
}
