import { FOREST } from '../packages/core/src/index.ts';
import { wrap } from '../packages/core/src/geometry/index.ts';
import { test, expect } from './fixtures';

test('canvas wheel zoom clamps the camera and preserves wrapped aim and HUD size', async ({
  page,
  game,
}, testInfo) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();

  const canvas = page.locator('canvas');
  const settings = page.getByRole('button', { name: 'Settings', exact: true });
  await expect(settings).toBeVisible();
  const hudBounds = await settings.boundingBox();
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size > 0;
  })!;
  const [player] = world.players.values();
  const viewport = page.viewportSize()!;
  const pointerOffset = -240;
  const baseScale = Math.max(viewport.width / 960, viewport.height / 640);
  const expectAimAtZoom = async (zoom: number) => {
    await expect
      .poll(() => {
        return player.aimX;
      })
      .toBeCloseTo(wrap(player.x + pointerOffset / (baseScale * zoom), FOREST.width));
  };

  await page.mouse.move(viewport.width / 2 + pointerOffset, viewport.height / 2);
  await expectAimAtZoom(1);
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, -100);
  await page.keyboard.up('Control');
  await expectAimAtZoom(1.05);

  for (let notch = 0; notch < 6; notch++) {
    await page.mouse.wheel(0, -100);
  }

  await expectAimAtZoom(1.25);
  await page.screenshot({ path: testInfo.outputPath('village-125.png') });

  for (let notch = 0; notch < 12; notch++) {
    await page.mouse.wheel(0, 100);
  }

  await expectAimAtZoom(0.75);
  await page.screenshot({ path: testInfo.outputPath('village-75.png') });
  await page.mouse.wheel(0, -100);
  await expectAimAtZoom(0.8);
  expect(await settings.boundingBox()).toEqual(hudBounds);
  expect(
    await page.evaluate(() => {
      return devicePixelRatio;
    }),
  ).toBe(1);

  // Carry the zoom into a forest run and point across the horizontal seam.
  game.runtime.parties(world).run(player).scene = {
    ...world.training!,
    id: 'zoom-forest',
    electorate: '',
    training: false,
    enemies: [],
    endsAt: Date.now() + 60000,
    nextSpawn: Date.now() + 60000,
  };
  player.scene = 'forest';
  player.x = 12;
  player.y = 300;
  await expect(canvas).toHaveAttribute('aria-label', 'Forest combat scene.');
  await expectAimAtZoom(0.8);
  await page.mouse.wheel(0, 100);
  await expectAimAtZoom(0.75);
  await page.screenshot({ path: testInfo.outputPath('forest-75.png') });
});
