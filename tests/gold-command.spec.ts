import { test, expect } from './fixtures';

test('a player can grant themselves gold from world chat', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Gold tester');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Inventory' })).toBeVisible();
  await page.keyboard.press('Enter');
  const input = page.getByRole('textbox', { name: 'Chat message', exact: true });
  await input.fill('/showmethemoney 250');
  await input.press('Enter');
  await expect(page.getByRole('log', { name: 'Latest chat messages' })).toContainText(
    'Added 250 gold.',
  );
  await page.getByRole('button', { name: 'Inventory' }).click();
  await expect(page.getByLabel('Your backpack: 250 coins')).toBeVisible();
  await page.screenshot({ path: 'test-results/show-me-the-money.png' });
});
