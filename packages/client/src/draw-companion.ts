import { BEAR_ART } from './bear-art.ts';
import { companionFrame } from './companion-frame.ts';
import type { DrawingContext } from './rendering/drawing-context';
import { type Bear, MILLISECONDS_PER_SECOND } from '@emberfall/core/contracts';
import { talentCompanionArt } from './talent-companion-art.ts';
import { drawTargetHit, drawPlayerHealth } from './effects';
import { spriteMask } from './lighting';
import { drawArt } from './draw-art.ts';
import { drawBarStatuses } from './draw-bar-statuses.ts';

// Bear sheet rows/columns and display bounds preserve the packaged cub's existing foot anchor and scale.
import { PLAYER_ATTACK_DURATION, SUMMON_TUNING } from '@emberfall/core';
import { BEAR_DEFINITION } from '@emberfall/core/definitions/entities/companions';

export function drawCompanion(
  ctx: DrawingContext,
  bear: Bear,
  x: number,
  y: number,
  now: number,
  shadows = false,
  opacity = 1,
  showHealth = true,
) {
  const { image, cell, width, height } = talentCompanionArt(bear);
  ctx.save();

  if (bear.species === 'elemental' && bear.hitpoints > 0 && !bear.returning) {
    ctx.globalAlpha = opacity;
    ctx.fillStyle = '#e95a162b';
    ctx.strokeStyle = '#ff9044b3';
    ctx.beginPath();
    ctx.arc(x, y, SUMMON_TUNING.elemental.auraRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const scale = (bear.renderSize ?? bear.size ?? BEAR_ART.baseSize) / BEAR_ART.baseSize;
  ctx.translate(x, y + BEAR_ART.footOffset);
  ctx.scale(scale, scale);
  ctx.translate(-x, -y - BEAR_ART.footOffset);

  if (!shadows) {
    ctx.fillStyle = '#06181080';
    ctx.beginPath();
    ctx.ellipse(x, y + BEAR_ART.footOffset, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const angle = bear.attackAngle ?? 0;
  const { column, row } = companionFrame(bear, now);
  const dead = bear.hitpoints <= 0;
  ctx.globalAlpha = opacity * (dead ? BEAR_ART.deadOpacity : 1);

  if (image.naturalWidth) {
    drawArt(
      ctx,
      image,
      column,
      row,
      x - width / 2,
      y - BEAR_ART.verticalOffset,
      width,
      height,
      cell,
    );
    drawTargetHit(
      ctx,
      spriteMask(image, column, row, false, cell, false, cell)!,
      x - width / 2,
      y - BEAR_ART.verticalOffset,
      width,
      height,
      now - (bear.hurtAt ?? -Infinity),
    );
  }

  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 1;
  const bar = drawPlayerHealth(
    ctx,
    x,
    y + BEAR_ART.footOffset - BEAR_ART.healthOffset * scale,
    bear.hitpoints,
    bear.maxHitpoints,
    dead
      ? `${bear.name} · ${Math.max(0, Math.ceil(((bear.resurrectAt ?? now) - now) / MILLISECONDS_PER_SECOND))}s`
      : bear.name,
    undefined,
    false,
    showHealth,
  );

  if (showHealth && bear.talentBuffIndicators) {
    drawBarStatuses(ctx, bear, bar.left, bar.bottom, now);
  }

  const age = now - (bear.attackAt ?? -Infinity);

  if (
    (!bear.species || bear.species === 'bear') &&
    !dead &&
    !bear.returning &&
    age >= 0 &&
    age < PLAYER_ATTACK_DURATION
  ) {
    ctx.translate(x, y);
    ctx.rotate(angle - Math.PI / 2 + (age / PLAYER_ATTACK_DURATION) * Math.PI);
    ctx.strokeStyle = `rgba(255,235,196,${1 - age / PLAYER_ATTACK_DURATION})`;
    ctx.lineWidth = BEAR_ART.clawStroke;

    for (let i = 0; i < BEAR_ART.claws; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, (bear.range ?? BEAR_DEFINITION.range) - 5 - i * 7, -0.65, 0);
      ctx.stroke();
    }
  }

  ctx.restore();
}
