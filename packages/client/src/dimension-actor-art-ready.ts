import { dimensionEnemyArt } from './dimension-enemy-art.ts';
import type { NewDimension } from './new-dimension.ts';
import { DIMENSION_SPRITES } from './dimension-sprites.ts';

const actorIds = Object.keys(DIMENSION_SPRITES) as (keyof typeof DIMENSION_SPRITES)[];
const decoded = new Set<NewDimension>();

export function dimensionActorArtReady(dimension: NewDimension) {
  if (decoded.has(dimension)) {
    return true;
  }

  const ids = actorIds.filter((id) => {
    return DIMENSION_SPRITES[id].dimension === dimension;
  });
  const images = ids.map((id) => {
    return dimensionEnemyArt(id);
  });
  images.push(dimensionEnemyArt(ids[0], true));

  const ready = images.every((image) => {
    return image.complete && image.naturalWidth > 0;
  });

  if (ready) {
    decoded.add(dimension);
  }

  return ready;
}
