import { CRITTER_ART } from './critter-art.ts';
import type { DrawingContext } from './rendering/drawing-context';
import type { crittersAt } from './critter-motion.ts';
import { directionalActorArt } from './directional-actor-art.ts';
import { drawArt } from './draw-art.ts';

// Animal sheets use 64-pixel frames; the approved 24-pixel display footprint sets both sprites and shadow bounds.

export function drawCritter(
  ctx: DrawingContext,
  critter: ReturnType<typeof crittersAt>[number],
  shadows = false,
) {
  const image = directionalActorArt(critter.kind);

  if (!image.naturalWidth) {
    return;
  }

  ctx.save();
  ctx.translate(critter.x, critter.y);

  if (!shadows) {
    ctx.fillStyle = '#06181050';
    ctx.beginPath();
    ctx.ellipse(0, -2, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawArt(
    ctx,
    image,
    critter.facing,
    critter.frame,
    -CRITTER_ART.size / 2,
    -CRITTER_ART.size,
    CRITTER_ART.size,
    CRITTER_ART.size,
    CRITTER_ART.cell,
  );
  ctx.restore();
}
