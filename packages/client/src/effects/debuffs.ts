import type { DrawingContext } from '../rendering/drawing-context';
import {
  MILLISECONDS_PER_SECOND,
  type DebuffIndicator,
  type Enemy,
  type Player,
} from '@emberfall/core/contracts';
import { statusImages } from '../combat-assets';
import { load } from '../load';
import { artUrl } from '../art-url';
import { CONSUMABLES } from '@emberfall/core';
import { itemArtName } from '../item-art-name';
import { clientAsset } from '../urls';

// A one-unit gap keeps adjacent 12-unit icons distinct at game scale.
// The one-unit buff frame matches the rim painted into the debuff icons.
const STATUS_STYLE = { size: 12, gap: 1, buffBorder: 1, textStroke: 2, stackRight: 11 };
// A 6-unit label fits m:ss across a 12-unit icon. Two units clear the outlined baseline.
const TIMER_STYLE = { font: 'bold 6px "Alegreya Sans", sans-serif', gap: 2, stroke: 1 };
// Sixty seconds roll the countdown into the minute and seconds display.
const SECONDS_PER_MINUTE = 60;
// Two-digit minute labels leave room for the next icon's timer.
const MINUTES_WITHOUT_SECONDS = 10;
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

function drawStatusLabel(ctx: DrawingContext, label: string, x: number, y: number) {
  const lineJoin = ctx.lineJoin;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#101817';
  ctx.strokeText(label, x, y);
  ctx.lineJoin = lineJoin;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, x, y);
}

function drawTimer(
  ctx: DrawingContext,
  expiresAt: number | undefined,
  now: number,
  x: number,
  top: number,
) {
  if (expiresAt === undefined || !Number.isFinite(expiresAt)) {
    return;
  }

  const seconds = Math.ceil((expiresAt - now) / MILLISECONDS_PER_SECOND);
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  const remainder = seconds % SECONDS_PER_MINUTE;
  let label = `${seconds}s`;

  if (minutes >= MINUTES_WITHOUT_SECONDS) {
    label = `${minutes}m`;
  } else if (minutes > 0) {
    label = `${minutes}:${remainder < MINUTES_WITHOUT_SECONDS ? '0' : ''}${remainder}`;
  }

  ctx.font = TIMER_STYLE.font;
  ctx.textAlign = 'center';
  ctx.lineWidth = TIMER_STYLE.stroke;
  drawStatusLabel(ctx, label, x + STATUS_STYLE.size / 2, top - TIMER_STYLE.gap);
}

function drawStack(ctx: DrawingContext, stacks: number, x: number, bottom: number) {
  ctx.font = 'bold 8px "Alegreya Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.lineWidth = STATUS_STYLE.textStroke;
  drawStatusLabel(ctx, String(stacks), x + STATUS_STYLE.stackRight, bottom - 1);
}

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
  ctx.textBaseline = 'alphabetic';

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
    drawTimer(ctx, expiresAt, now, nextX, top);
    nextX += stride;
  }

  for (const [id, status] of Object.entries(target.talentStatusIndicators ?? {})) {
    const image = talentImages.get(id);

    if (status.expiresAt <= now || !image?.naturalWidth) {
      continue;
    }

    ctx.drawImage(image, nextX, top, STATUS_STYLE.size, STATUS_STYLE.size);
    drawTimer(ctx, status.expiresAt, now, nextX, top);

    if (status.stacks !== undefined) {
      drawStack(ctx, status.stacks, nextX, y);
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

    drawTimer(ctx, debuff.expiresAt, now, px, top);

    if (debuff.kind !== 'silence' && debuff.stacks !== undefined) {
      drawStack(ctx, debuff.stacks, px, y);
    }
  }

  ctx.restore();
}
