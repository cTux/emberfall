import { sharp } from './sharp.fixture.ts';
import type { Page, Locator } from '@playwright/test';

// The crop covers the largest hovered target without counting distant scenery.
const OUTLINE_SAMPLE_RADIUS = 110;
// Match the authored yellow hue after the one-unit edge blends with neighboring pixels.
const YELLOW_EDGE = { minRed: 145, minGreenRatio: 0.75, maxGreenRatio: 0.99, maxBlueRatio: 0.24 };

export function outlineProbes(page: Page, canvas: Locator, graphicsPreset: string) {
  const yellowPixels = async (name: string, point: { x: number; y: number }) => {
    const image = await canvas.screenshot({
      path: `test-results/${graphicsPreset}-${name}.png`,
    });
    const { data, info } = await sharp(image).raw().toBuffer({ resolveWithObject: true });
    const left = Math.max(0, Math.floor(point.x) - OUTLINE_SAMPLE_RADIUS);
    const top = Math.max(0, Math.floor(point.y) - OUTLINE_SAMPLE_RADIUS);
    const right = Math.min(info.width, Math.ceil(point.x) + OUTLINE_SAMPLE_RADIUS);
    const bottom = Math.min(info.height, Math.ceil(point.y) + OUTLINE_SAMPLE_RADIUS);
    let count = 0;

    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        const index = (y * info.width + x) * info.channels;
        const red = data[index],
          green = data[index + 1],
          blue = data[index + 2];

        if (
          red > YELLOW_EDGE.minRed &&
          green > red * YELLOW_EDGE.minGreenRatio &&
          green < red * YELLOW_EDGE.maxGreenRatio &&
          blue < red * YELLOW_EDGE.maxBlueRatio
        ) {
          count++;
        }
      }
    }

    return count;
  };

  const greenPixels = async (name: string) => {
    const image = await canvas.screenshot({
      path: `test-results/${graphicsPreset}-${name}.png`,
    });
    const { data, info } = await sharp(image).raw().toBuffer({ resolveWithObject: true });
    let count = 0;

    for (let i = 0; i < data.length; i += info.channels) {
      if (data[i + 1] > 70 && data[i] < data[i + 1] * 0.18 && data[i + 2] < data[i + 1] * 0.18) {
        count++;
      }
    }

    return count;
  };

  const altDefaultsPrevented = async (code: string, type: 'keydown' | 'keyup') => {
    return page.evaluate(
      ({ code, type }) => {
        return !window.dispatchEvent(
          new KeyboardEvent(type, {
            key: 'Alt',
            code,
            bubbles: true,
            cancelable: true,
          }),
        );
      },
      { code, type },
    );
  };

  return { yellowPixels, greenPixels, altDefaultsPrevented };
}
