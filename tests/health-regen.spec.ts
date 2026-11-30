import { test, expect } from './fixtures';

test('Health Regen gear shows its bonus and increases the healing applied by the server', async ({
  page,
  game,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Inventory' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((world) => {
    return world.players.size;
  })!;
  const player = [...world.players.values()][0];
  player.backpack = [
    {
      id: 'regen-helmet',
      itemId: 'loot-helmet',
      quantity: 1,
      rarity: 'common',
      stats: { healthRegen: 0.5 },
    },
  ];

  await page.keyboard.press('i');
  const inventory = page.getByRole('dialog', { name: 'Inventory', exact: true });
  const helmet = inventory.locator('[data-backpack-item=regen-helmet]');
  await helmet.hover();
  await expect(page.getByRole('tooltip').first()).toContainText('Health Regen');
  await expect(page.getByRole('tooltip').first()).toContainText('+0.5%');
  await helmet.click({ button: 'right' });
  await expect(inventory.locator('[data-equipment-slot=helmet]')).toHaveAttribute(
    'data-rarity',
    'common',
  );
  await inventory.getByRole('tab', { name: 'Stats', exact: true }).click();
  await expect(inventory.getByText('Health Regen', { exact: true })).toBeVisible();
  await expect(inventory.getByText('1.5%', { exact: true })).toBeVisible();
  await inventory.screenshot({ path: 'test-results/health-regen.png' });

  player.hitpoints = 50;
  await expect
    .poll(
      () => {
        return player.hitpoints;
      },
      { timeout: 8000 },
    )
    .toBe(51.5);
});
