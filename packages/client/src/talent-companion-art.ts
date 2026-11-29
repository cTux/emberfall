import type { Bear } from '@emberfall/core/contracts';
import { bearArt } from './art.ts';
import { BEAR_ART } from './bear-art.ts';
import { clientAsset } from './urls.ts';

const images = new Map<string, HTMLImageElement>();
// New four-by-four atlases keep their original backing detail for the grown Boar.
const NEW_ART = { columns: 4, cell: 128, footSize: 46 } as const;

export function talentCompanionArt(companion: Bear) {
  const species = companion.species;

  if (!species || species === 'bear') {
    return { image: bearArt, cell: BEAR_ART.cell, width: BEAR_ART.width, height: BEAR_ART.height };
  }

  let image = images.get(species);

  if (!image) {
    const atlas = new Image();
    atlas.onload = () => {
      atlas.dataset.artReady = 'true';
    };

    atlas.src = clientAsset(`/assets/talents/redesign/${species}.png`);
    images.set(species, atlas);
    image = atlas;
  }

  const cell = image.naturalWidth ? image.naturalWidth / NEW_ART.columns : NEW_ART.cell;

  return { image, cell, width: NEW_ART.footSize, height: NEW_ART.footSize };
}
