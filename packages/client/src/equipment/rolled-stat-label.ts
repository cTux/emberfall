import { ItemStat } from '@emberfall/core';
import { capitalize } from './capitalize.ts';

const labelOverrides = new Map<string, string>([
  [ItemStat.DotSpeed, 'DOT Speed'],
  [ItemStat.HealthRegen, 'Health Regen'],
]);

export function rolledStatLabel(stat: string) {
  return labelOverrides.get(stat) ?? capitalize(stat.replace(/([A-Z])/g, ' $1').toLowerCase());
}
