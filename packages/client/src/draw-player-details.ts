import type { DrawingContext } from './rendering/drawing-context';
import type { Player } from '@emberfall/core/contracts';
import { drawPlayerHealth } from './effects';
import { drawBarStatuses } from './draw-bar-statuses';

// Keep the health bar above the 48-unit actor and the outlined reconnect label clear of it.
const PLAYER_LABEL = { healthY: 46, reconnectY: 62, outline: 3 };

export function drawPlayerDetails(
  ctx: DrawingContext,
  p: Player,
  x: number,
  y: number,
  serverTime: number,
  showHealth = true,
  nameColor?: string,
) {
  const bar = drawPlayerHealth(
    ctx,
    x,
    y - PLAYER_LABEL.healthY,
    p.hitpoints,
    p.maxHitpoints,
    p.name,
    nameColor,
    false,
    showHealth,
  );

  if (p.reconnecting) {
    ctx.save();
    ctx.font = 'bold 10px "Alegreya Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5555';
    ctx.strokeStyle = '#101817';
    ctx.lineWidth = PLAYER_LABEL.outline;
    ctx.strokeText('Reconnecting', x, y - PLAYER_LABEL.reconnectY);
    ctx.fillText('Reconnecting', x, y - PLAYER_LABEL.reconnectY);
    ctx.restore();

    return;
  }

  if (p.hitpoints > 0 && (p.scrollBuffs || p.talentBuffIndicators)) {
    drawBarStatuses(ctx, p, bar.left, bar.bottom, serverTime);
  }
}
