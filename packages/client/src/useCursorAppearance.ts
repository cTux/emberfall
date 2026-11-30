import { useLayoutEffect } from 'react';
import { clientAsset } from './client-asset';
import { CURSOR_SPRITES } from './cursor-sprites';
import { outlineCursorImage } from './outline-cursor-image';
import type { Preferences } from './preferences';

// Only the shipped state/size combinations enter this cache. Failed loads can be retried.
const sources = new Map<string, Promise<HTMLImageElement>>();

function loadSprite(url: string) {
  let decoded = sources.get(url);

  if (!decoded) {
    const image = new Image();
    image.src = url;
    decoded = image
      .decode()
      .then(() => {
        return image;
      })
      .catch((error: unknown) => {
        sources.delete(url);

        throw error;
      });
    sources.set(url, decoded);
  }

  return decoded;
}

export function useCursorAppearance({
  customCursor,
  cursorSize,
  cursorOutlineColor,
  cursorOutlineWidth,
}: Preferences) {
  useLayoutEffect(() => {
    const { dataset, style } = document.body;
    dataset.customCursor = String(customCursor);
    dataset.cursorSize = String(cursorSize);
    let current = true;

    for (const sprite of CURSOR_SPRITES) {
      const { name, fallback, hotspots } = sprite;
      const [x, y] = hotspots[cursorSize];
      const url = clientAsset(`assets/cursors/${cursorSize}/${name}.png`);
      const apply = (src: string, padding: number) => {
        const image = `url("${src}")`;
        style.setProperty(`--cursor-image-${name}`, image);
        style.setProperty(
          `--cursor-${name}`,
          `${image} ${x + padding} ${y + padding}, ${fallback}`,
        );
      };

      if (!customCursor) {
        style.removeProperty(`--cursor-image-${name}`);
        style.setProperty(`--cursor-${name}`, fallback);
        continue;
      }

      apply(url, 0);

      if (cursorOutlineWidth) {
        void loadSprite(url)
          .then((image) => {
            if (current) {
              apply(
                outlineCursorImage(image, cursorOutlineColor, cursorOutlineWidth),
                cursorOutlineWidth,
              );
            }
          })
          .catch(() => {
            // Keep the original cursor if decoding or canvas image generation fails.
          });
      }
    }

    return () => {
      current = false;
    };
  }, [customCursor, cursorSize, cursorOutlineColor, cursorOutlineWidth]);
}
