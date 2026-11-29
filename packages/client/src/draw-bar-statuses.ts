import { drawDebuffs } from './effects/debuffs.ts';
import type { DrawingContext } from './rendering/drawing-context';
import { WORLD_BAR_HEIGHT } from './world-bar-height.ts';

// Leave one world unit so the icon and health bar borders remain distinct.
const STATUS_BAR_GAP = 1;

export function drawBarStatuses(
  ctx: DrawingContext,
  target: Parameters<typeof drawDebuffs>[1],
  left: number,
  bottom: number,
  now: number,
) {
  drawDebuffs(ctx, target, left, bottom - WORLD_BAR_HEIGHT - STATUS_BAR_GAP, now);
}
