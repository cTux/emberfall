import { BEAR_ART } from './bear-art.ts';
import type { Bear } from '@emberfall/core/contracts';
import { PLAYER_ATTACK_DURATION } from '@emberfall/core';
import { movementFacing } from './facing.ts';

// The four authored rows encode idle, movement, anticipation and release (fallen for Boar).
const COMPANION_ROWS = { idle: 0, moving: 1, windup: 2, release: 3 } as const;

export function companionFrame(bear: Bear, now: number) {
  const age = now - (bear.attackAt ?? -Infinity);
  const angle = bear.attackAngle ?? 0;
  const column = movementFacing(Math.cos(angle), Math.sin(angle), 0);

  if (bear.species && bear.species !== 'bear') {
    const row =
      bear.hitpoints <= 0
        ? bear.species === 'boar'
          ? COMPANION_ROWS.release
          : COMPANION_ROWS.idle
        : age >= 0 && age < PLAYER_ATTACK_DURATION
          ? bear.species === 'boar' || age < PLAYER_ATTACK_DURATION / 2
            ? COMPANION_ROWS.windup
            : COMPANION_ROWS.release
          : bear.moving
            ? COMPANION_ROWS.moving
            : COMPANION_ROWS.idle;

    return { row, column };
  }

  return {
    row:
      bear.hitpoints <= 0
        ? BEAR_ART.fallenFrame
        : age >= 0 && age < PLAYER_ATTACK_DURATION
          ? age < PLAYER_ATTACK_DURATION / 2
            ? BEAR_ART.windupFrame
            : BEAR_ART.releaseFrame
          : bear.moving
            ? 1 + (Math.floor(now / BEAR_ART.stepMs) % BEAR_ART.walkFrames)
            : 0,
    column,
  };
}
