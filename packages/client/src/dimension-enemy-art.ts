import { directionalActorArt } from './directional-actor-art.ts';
import { DIMENSION_SPRITES } from './dimension-sprites.ts';

const artNames = {
  mireling: 'mireling',
  bogToad: 'bog-toad',
  mossGolem: 'moss-golem',
  scarab: 'scarab',
  sandWisp: 'sand-wisp',
  duneColossus: 'dune-colossus',
} satisfies Record<keyof typeof DIMENSION_SPRITES, string>;

const bossArtNames = {
  swamp: 'mire-matriarch',
  desert: 'sunstone-sovereign',
};

export function dimensionEnemyArt(id: keyof typeof DIMENSION_SPRITES, boss = false) {
  return directionalActorArt(boss ? bossArtNames[DIMENSION_SPRITES[id].dimension] : artNames[id]);
}
