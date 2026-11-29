import { companionFrame } from './companion-frame.ts';
import { BEAR_ART } from './bear-art.ts';
import type { Bear } from '@emberfall/core/contracts';
import { spriteMask } from './lighting';

// Bear sheet rows/columns and display bounds preserve the packaged cub's existing foot anchor and scale.
import { talentCompanionArt } from './talent-companion-art.ts';

export function companionCaster(bear: Bear, x: number, y: number, now: number, id: string) {
  if (bear.hitpoints <= 0) {
    return null;
  }

  const { column, row } = companionFrame(bear, now);
  const { image, cell, width, height } = talentCompanionArt(bear);
  const scale = (bear.renderSize ?? bear.size ?? BEAR_ART.baseSize) / BEAR_ART.baseSize;
  const mask = spriteMask(image, column, row, false, cell, false, cell);

  return mask
    ? {
        id,
        x,
        y: y + BEAR_ART.footOffset + BEAR_ART.shadowFootOffset * scale,
        width: width * scale,
        height: height * scale,
        mask,
      }
    : null;
}
