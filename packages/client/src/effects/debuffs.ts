import type { DrawingContext } from '../rendering/drawing-context';
import type { DebuffIndicator, Enemy, Player } from '@emberfall/core/contracts';
import { statusImages } from '../combat-assets';
import { load } from '../load';
import { artUrl } from '../art-url';
import { CONSUMABLES } from '@emberfall/core';
import { itemArtName } from '../item-art-name';
import { clientAsset } from '../urls';

// A one-unit gap keeps adjacent 12-unit icons distinct at game scale.
// The one-unit buff frame matches the rim painted into the debuff icons.
const STATUS_STYLE = { size: 12, gap: 1, buffBorder: 1, textStroke: 2, stackRight: 11 };
const buffImages = new Map(
  Object.values(CONSUMABLES).flatMap((item) => {
    const art = item.buff ? itemArtName(item.id) : undefined;

    return art ? [[item.id, load(artUrl(art))] as const] : [];
  }),
);
const talentImages = new Map(
  ['power', 'criticalChance', 'experience', 'maximumHealth', 'chill', 'freeze'].map((id) => {
    return [id, load(clientAsset(`/assets/talents/redesign/status-${id}.png`))];
  }),
);

export function drawDebuffs(
  ctx: DrawingContext,
  target: {
    debuffs?: readonly DebuffIndicator[];
    scrollBuffs?: Player['scrollBuffs'];
    talentBuffIndicators?: Player['talentBuffIndicators'];
    talentStatusIndicators?: Enemy['talentStatusIndicators'];
  },
  x: number,
  y: number,
  now: number,
) {
  const top = y - STATUS_STYLE.size;
  const stride = STATUS_STYLE.size + STATUS_STYLE.gap;
  let nextX = x;
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  for (const [id, expiresAt] of Object.entries({
    ...target.scrollBuffs,
    ...target.talentBuffIndicators,
  })) {
    const image = buffImages.get(id) ?? talentImages.get(id);

    if (expiresAt <= now || !image?.naturalWidth) {
      continue;
    }

    const inset = STATUS_STYLE.buffBorder / 2;
    const frameSize = STATUS_STYLE.size - STATUS_STYLE.buffBorder;
    ctx.drawImage(image, nextX, top, STATUS_STYLE.size, STATUS_STYLE.size);
    ctx.strokeStyle = '#82db76';
    ctx.lineWidth = STATUS_STYLE.buffBorder;
    ctx.strokeRect(nextX + inset, top + inset, frameSize, frameSize);
    nextX += stride;
  }

  ctx.font = 'bold 8px "Alegreya Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.lineJoin = 'round';
  ctx.lineWidth = STATUS_STYLE.textStroke;

  for (const [id, status] of Object.entries(target.talentStatusIndicators ?? {})) {
    const image = talentImages.get(id);

    if (status.expiresAt <= now || !image?.naturalWidth) {
      continue;
    }

    ctx.drawImage(image, nextX, top, STATUS_STYLE.size, STATUS_STYLE.size);

    if (status.stacks !== undefined) {
      ctx.strokeStyle = '#101817';
      ctx.strokeText(String(status.stacks), nextX + STATUS_STYLE.stackRight, y - 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(status.stacks), nextX + STATUS_STYLE.stackRight, y - 1);
    }

    nextX += stride;
  }

  for (const debuff of target.debuffs ?? []) {
    if (debuff.expiresAt !== undefined && debuff.expiresAt <= now) {
      continue;
    }

    const px = nextX;
    nextX += stride;
    const image = statusImages[debuff.kind];

    if (image.naturalWidth) {
      ctx.drawImage(image, px, top, STATUS_STYLE.size, STATUS_STYLE.size);
    }

    if (debuff.kind === 'silence' || debuff.stacks === undefined) {
      continue;
    }

    ctx.strokeStyle = '#101817';
    ctx.strokeText(String(debuff.stacks), px + STATUS_STYLE.stackRight, y - 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(debuff.stacks), px + STATUS_STYLE.stackRight, y - 1);
  }

  ctx.restore();
}
