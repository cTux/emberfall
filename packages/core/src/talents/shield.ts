import type { Player, SceneState } from '@emberfall/core/contracts';
import { state } from './state.ts';

export function shield(
  player: Player,
  scene: SceneState,
  amount: number,
  now: number,
  until: number,
) {
  if (amount <= 0) {
    return;
  }

  const value = state(player, scene);
  const active = value.barrierUntil > now;
  value.barrier = active ? Math.max(value.barrier, amount) : amount;
  value.barrierUntil = active ? Math.max(value.barrierUntil, until) : until;
}
