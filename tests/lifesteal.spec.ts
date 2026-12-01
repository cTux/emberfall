import { test, expect } from './fixtures';

test('Lifesteal shows the equipped chance and survives a reload', async ({ page, game }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Inventory' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((world) => {
    return world.players.size;
  })!;
  const player = [...world.players.values()][0];
  player.backpack = [
    {
      id: 'lifesteal-ring',
      itemId: 'loot-ring',
      quantity: 1,
      rarity: 'common',
      stats: { lifesteal: 0.5 },
    },
  ];

  await page.keyboard.press('i');
  const inventory = page.getByRole('dialog', { name: 'Inventory', exact: true });
  const item = inventory.locator('[data-backpack-item=lifesteal-ring]');
  await item.hover();
  const tooltip = page.getByRole('tooltip').first();
  await expect(tooltip).toContainText('Lifesteal');
  await expect(tooltip).toContainText('+0.5%');
  await item.click({ button: 'right' });
  await expect
    .poll(() => {
      return player.equipmentItems?.ring?.stats?.lifesteal;
    })
    .toBe(0.5);

  const stats = inventory.getByRole('tab', { name: 'Stats', exact: true });
  await stats.click();
  await expect(inventory.getByText('Lifesteal', { exact: true })).toBeVisible();
  await expect(inventory.getByText('0.5%', { exact: true })).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await inventory.screenshot({ path: 'test-results/lifesteal-stats.png' });

  await page.reload();
  await expect(page.getByRole('button', { name: 'Inventory' })).toBeVisible();
  await page.keyboard.press('i');
  await stats.click();
  await expect(inventory.getByText('0.5%', { exact: true })).toBeVisible();
});
