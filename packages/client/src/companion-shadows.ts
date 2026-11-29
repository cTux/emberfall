import type { Player } from '@emberfall/core/contracts';
import { companionCaster } from './companion';
import type { Caster } from './lighting';

export function companionShadows(
  players: readonly Player[],
  now: number,
  project: (x: number, y: number) => { x: number; y: number },
): Caster[] {
  const casters: Caster[] = [];

  for (const player of players) {
    for (const companion of [player.bear, player.imp]) {
      if (!companion) {
        continue;
      }

      const point = project(companion.x, companion.y);
      const caster = companionCaster(companion, point.x, point.y, now, companion.id);

      if (caster) {
        casters.push(caster);
      }
    }
  }

  return casters;
}
