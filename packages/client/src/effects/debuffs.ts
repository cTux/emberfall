import type { DrawingContext } from '../rendering/drawing-context';
import type { DebuffIndicator, Player } from '@emberfall/core/contracts';
import { statusImages } from '../combat-assets';
import { load } from '../load';
import { artUrl } from '../art-url';
import { CONSUMABLES } from '@emberfall/core';
import { itemArtName } from '../item-art-name';

// Twelve-pixel icons plus a two-pixel gap keep the compact status row legible at game scale.
const DEBUFF_STYLE = { size: 12, stride: 14, stroke: 2, stackRight: 11 } as const;
const buffImages = new Map(
  Object.values(CONSUMABLES).flatMap((item) => {
    const art = item.buff ? itemArtName(item.id) : undefined;

    return art ? [[item.id, load(artUrl(art))] as const] : [];
  }),
);

export function drawDebuffs(
  ctx: DrawingContext,
  target: { debuffs?: readonly DebuffIndicator[]; scrollBuffs?: Player['scrollBuffs'] },
  x: number,
  y: number,
  now: number,
) {
  const debuffs =
    target.debuffs?.filter((d) => {
      return d.expiresAt === undefined || d.expiresAt > now;
    }) ?? [];
  ctx.save();
  ctx.font = 'bold 8px "Alegreya Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.lineJoin = 'round';
  ctx.lineWidth = DEBUFF_STYLE.stroke;
  ctx.imageSmoothingEnabled = false;
  debuffs.forEach((debuff, index) => {
    const px = x + index * DEBUFF_STYLE.stride;
    const image = statusImages[debuff.kind];

    if (image.naturalWidth) {
      ctx.drawImage(image, px, y - DEBUFF_STYLE.size, DEBUFF_STYLE.size, DEBUFF_STYLE.size);
    }

    if (debuff.kind === 'silence' || debuff.stacks === undefined) {
      return;
    }

    ctx.strokeStyle = '#101817';
    ctx.strokeText(String(debuff.stacks), px + DEBUFF_STYLE.stackRight, y - 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(debuff.stacks), px + DEBUFF_STYLE.stackRight, y - 1);
  });
  let nextX = x + debuffs.length * DEBUFF_STYLE.stride;

  for (const [id, expiresAt] of Object.entries(target.scrollBuffs ?? {})) {
    const image = buffImages.get(id);

    if (expiresAt <= now || !image?.naturalWidth) {
      continue;
    }

    ctx.drawImage(image, nextX, y - DEBUFF_STYLE.size, DEBUFF_STYLE.size, DEBUFF_STYLE.size);
    ctx.strokeStyle = '#82db76';
    ctx.strokeRect(nextX, y - DEBUFF_STYLE.size, DEBUFF_STYLE.size, DEBUFF_STYLE.size);
    nextX += DEBUFF_STYLE.stride;
  }

  ctx.restore();
}
