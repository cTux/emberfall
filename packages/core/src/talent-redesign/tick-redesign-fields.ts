import type { Player, SceneState } from '@emberfall/core/contracts';
import { combatMemory } from './combat-memory.ts';
import { redesignRank } from './redesign-rank.ts';
import { forestDistance } from '../scene.ts';

// Shared Cover is short enough to cross a gap without defending all future shots.
const SHARED_COVER = { reduction: [0.05, 0.08], lingerMs: 2000 } as const;

export function tickRedesignFields(scene: SceneState, players: Player[], now: number) {
  for (const field of combatMemory.fields(scene, now)) {
    if (field.kind !== 'wind-screen' || !players.includes(field.source)) {
      continue;
    }

    const rank = redesignRank(field.source, 'Shared Cover');

    if (!rank) {
      continue;
    }

    for (const ally of players) {
      const sameParty = !!field.source.partyId && field.source.partyId === ally.partyId;

      if (
        (ally === field.source || sameParty) &&
        ally.runId === field.source.runId &&
        ally.scene === field.source.scene &&
        forestDistance(ally, field.center) <= field.radius
      ) {
        const active = combatMemory.get(scene, ally, 'shared-cover', now);
        const value = Math.max(active?.value ?? 0, SHARED_COVER.reduction[rank - 1]);
        combatMemory.set(scene, ally, 'shared-cover', {
          until: now + SHARED_COVER.lingerMs,
          value,
          remaining: Infinity,
        });
      }
    }
  }
}
