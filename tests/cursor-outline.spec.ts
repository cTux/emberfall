import { test, expect } from './fixtures';

test('cursor outline shares the preview artwork, stays anchored and persists', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Settings', exact: true });
  const toggle = dialog.getByRole('switch', { name: 'Custom cursor' });
  const width = dialog.getByRole('slider', { name: 'Outline width' });
  const color = dialog.getByLabel('Custom outline color');
  const cyan = dialog.getByRole('button', { name: 'Cyan' });
  const body = page.locator('body');

  await expect(width).toHaveAttribute('aria-valuetext', 'Off');
  await expect(body).toHaveCSS('cursor', /\/48\/default\.png/);
  await expect(color).toHaveCSS('cursor', /\/48\/pointer\.png/);
  await expect(dialog.locator('.MuiSlider-root')).toHaveCSS('cursor', /\/48\/pointer\.png/);
  await expect(dialog.getByText('Auto-attack (F)', { exact: true })).toHaveCSS(
    'cursor',
    /\/48\/pointer\.png/,
  );

  await cyan.click();
  await expect(cyan).toHaveAttribute('aria-pressed', 'true');
  await expect(color).toHaveValue('#62e6ff');
  await width.focus();
  await page.keyboard.press('End');
  await expect(width).toHaveAttribute('aria-valuetext', '4 pixels');
  await expect(body).toHaveCSS('cursor', /data:image\/png;.*\) 11 7, default/);
  const preview = dialog.getByRole('group', { name: 'Cursor previews' });
  await expect(preview.locator('[aria-hidden=true]').first()).toHaveCSS(
    'background-image',
    /data:image\/png/,
  );
  const image = await body.evaluate(async (element) => {
    const style = getComputedStyle(element);
    const url = style.getPropertyValue('--cursor-image-default').match(/"([^"]+)"/)![1];
    const sprite = new Image();
    sprite.src = url;
    await sprite.decode();
    const canvas = document.createElement('canvas');
    canvas.width = sprite.width;
    canvas.height = sprite.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(sprite, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const cyan = pixels.some((value, i) => {
      return (
        i % 4 === 0 &&
        value === 98 &&
        pixels[i + 1] === 230 &&
        pixels[i + 2] === 255 &&
        pixels[i + 3] === 255
      );
    });

    return {
      dimensions: [sprite.width, sprite.height],
      hotspotAlpha: context.getImageData(11, 7, 1, 1).data[3],
      cyan,
    };
  });
  expect(image.dimensions).toEqual([56, 56]);
  expect(image.hotspotAlpha).toBeGreaterThanOrEqual(220);
  expect(image.cyan).toBe(true);

  await dialog.getByRole('button', { name: 'Ivory' }).click();
  await width.focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(width).toHaveAttribute('aria-valuetext', '2 pixels');
  await expect(body).toHaveCSS('cursor', /data:image\/png;.*\) 9 5, default/);
  await dialog.screenshot({ path: 'test-results/cursor-outline-gameplay.png' });

  await color.fill('#ab3456');
  await expect(cyan).toHaveAttribute('aria-pressed', 'false');
  await toggle.uncheck();
  await expect(body).toHaveCSS('cursor', 'default');
  await expect(width).toBeDisabled();
  await expect(color).toBeDisabled();
  await expect(color).toHaveCSS('cursor', 'not-allowed');
  await expect(dialog.locator('.MuiSlider-root')).toHaveCSS('cursor', 'not-allowed');
  await expect(preview).toHaveCount(0);
  await toggle.check();
  await expect(body).toHaveCSS('cursor', /data:image\/png/);
  await page.reload();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(width).toHaveAttribute('aria-valuetext', '2 pixels');
  await expect(color).toHaveValue('#ab3456');
  await expect(body).toHaveCSS('cursor', /data:image\/png/);
  await width.focus();
  await page.keyboard.press('Home');
  await expect(body).toHaveCSS('cursor', /\/48\/default\.png/);
});
