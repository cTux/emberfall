import { directionalActorArt } from './directional-actor-art.ts';
import { DIMENSION_SPRITES } from './dimension-sprites.ts';

const bossArtNames = {
  swamp: 'mire-matriarch',
  desert: 'sunstone-sovereign',
};

export function dimensionEnemyArt(id: keyof typeof DIMENSION_SPRITES, boss = false) {
  const sprite = DIMENSION_SPRITES[id];

  return directionalActorArt(boss ? bossArtNames[sprite.dimension] : sprite.art);
}
