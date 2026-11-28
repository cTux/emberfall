import { dimensionEnemyArt } from './dimension-enemy-art.ts';
import type { NewDimension } from './new-dimension.ts';

const actors = {
  swamp: ['mireling', 'bogToad', 'mossGolem'],
  desert: ['scarab', 'sandWisp', 'duneColossus'],
} as const;
const decoded = new Set<NewDimension>();

export function dimensionActorArtReady(dimension: NewDimension) {
  if (decoded.has(dimension)) {
    return true;
  }

  const [first, second, third] = actors[dimension];
  const images = [
    dimensionEnemyArt(first),
    dimensionEnemyArt(second),
    dimensionEnemyArt(third),
    dimensionEnemyArt(third, true),
  ];

  const ready = images.every((image) => {
    return image.complete && image.naturalWidth > 0;
  });

  if (ready) {
    decoded.add(dimension);
  }

  return ready;
}
