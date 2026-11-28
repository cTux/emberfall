import { loadNativeArt } from './load-native-art.ts';

const atlases = new Map<string, HTMLImageElement>();

/** All directional actor atlases are prepacked at twice the logical actor resolution. */
export function directionalActorArt(name: string) {
  const cached = atlases.get(name);

  if (cached) {
    return cached;
  }

  const image = loadNativeArt(`directional/${name}`);
  image.dataset.artResolution = '2';
  atlases.set(name, image);

  return image;
}
