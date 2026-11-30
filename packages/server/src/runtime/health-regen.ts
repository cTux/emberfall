import { characterStats } from '@emberfall/core';
import type { Player } from '@emberfall/core/contracts';

// The displayed regeneration percentage is recovered once per five-second tick.
const REGEN_INTERVAL_MS = 5000;
const nextRegenAt = new WeakMap<Player, number>();

export function tickHealthRegen(player: Player, now: number) {
  if (player.hitpoints <= 0) {
    nextRegenAt.delete(player);

    return;
  }

  const due = nextRegenAt.get(player);

  if (due === undefined) {
    nextRegenAt.set(player, now + REGEN_INTERVAL_MS);

    return;
  }

  if (now < due) {
    return;
  }

  nextRegenAt.set(player, now + REGEN_INTERVAL_MS);

  if (player.hitpoints < player.maxHitpoints) {
    const { healthRegen } = characterStats(player, now);
    player.hitpoints = Math.min(
      player.maxHitpoints,
      player.hitpoints + player.maxHitpoints * Math.max(0, healthRegen),
    );
  }
}
