import { test, expect } from './fixtures';
import { starterEquipment } from '../packages/core/src/index.ts';

test('window transparency defaults to 20%, updates windows and tooltips, and persists', async ({
  page,
  game,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size === 1;
  })!;
  const hero = [...world.players.values()][0];
  Object.assign(hero, { classId: 'druid', equipment: starterEquipment('druid') });

  const settings = page.getByRole('dialog', { name: 'Settings', exact: true });
  const slider = settings.getByRole('slider', { name: 'Window transparency', exact: true });
  const surface = settings.locator('.game-window-surface');
  const openGraphics = async () => {
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await settings.getByRole('tab', { name: 'Graphics', exact: true }).click();
  };

  await openGraphics();
  await expect(slider).toHaveAttribute('aria-valuetext', '20%');
  await expect(settings.getByText('20%', { exact: true })).toBeVisible();
  await expect(surface).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.8)');
  await page.evaluate(() => {
    return document.fonts.ready;
  });
  await page.mouse.move(0, 0);
  await page.screenshot({ path: 'test-results/window-transparency-settings.png' });

  await slider.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext', '100%');
  await expect(surface).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(surface).toHaveCSS('opacity', '1');
  await slider.press('Home');
  await expect(surface).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', '5%');
  await expect(surface).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.95)');
  await settings.getByRole('button', { name: 'Close Settings' }).click();

  await page.getByRole('button', { name: 'Talents', exact: true }).click();
  await page.getByRole('button', { name: /^Mending Seed:/ }).hover();
  const talentTooltip = page.getByRole('tooltip').filter({ hasText: 'Mending Seed' });
  await expect(talentTooltip.locator('.MuiTooltip-tooltip')).toHaveCSS(
    'background-color',
    'rgba(0, 0, 0, 0.95)',
  );

  await page.reload();
  await openGraphics();
  await expect(slider).toHaveAttribute('aria-valuetext', '5%');
  await expect(surface).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.95)');
});
