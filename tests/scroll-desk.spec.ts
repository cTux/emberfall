import { SCROLL_DESK, ENCHANTING_STATION, ItemStat } from '../packages/core/src/index.ts';
import { COLLISION } from '../packages/core/src/definitions/collision.ts';
import { test, expect } from './fixtures';

test('Iona’s scroll desk rerolls base stats for 50 gold and saves the existing enchant', async ({
  page,
  game,
}) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Scroll desk tester');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  const inventory = page.getByRole('button', { name: 'Inventory', exact: true });
  await expect(inventory).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size;
  })!;
  const player = [...world.players.values()][0];
  const desk = SCROLL_DESK!;
  const station = ENCHANTING_STATION!;
  const item = {
    id: 'enchanted-sword',
    itemId: 'warrior-sword',
    quantity: 1,
    stars: 2,
    enchant: { stat: ItemStat.Power, revision: crypto.randomUUID() },
  };
  Object.assign(player, {
    x: desk.x + 24,
    y: desk.y - COLLISION.feetOffset,
    coins: 70,
    equipmentItems: { weapon: item },
  });

  const arena = page.locator('canvas[aria-label]');
  await page.mouse.move(0, 0);
  await expect(arena).toHaveAttribute('data-interaction-prompt', desk.name);
  await page.keyboard.press('e');
  const dialog = page.getByRole('dialog', { name: desk.name });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: `Close ${desk.name}` }).click();

  // Aim at the middle of the table, to the left of the camera-centered player.
  await page.mouse.move(683, 502);
  await expect(arena).toHaveAttribute('data-interaction-target', desk.id);
  await expect(arena).toHaveAttribute('data-interaction-range', 'true');
  await page.mouse.down();
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  const reroll = dialog.getByRole('button', { name: 'Reroll base stats · 50 gold' });
  await expect(reroll).toBeDisabled();
  await dialog.getByRole('button', { name: 'Choose item to reroll' }).click();
  await page.getByRole('menuitem', { name: /sword.*weapon.*2\/5 stars/i }).click();
  const selected = dialog.getByRole('region', { name: 'Selected item' });
  await expect(selected.getByRole('button', { name: 'Power: +1 (enchanted)' })).toBeVisible();
  await expect(reroll).toBeInViewport({ ratio: 1 });

  Object.assign(player, { x: station.x, y: station.y - COLLISION.feetOffset });
  await expect(reroll).toBeDisabled();
  await expect(reroll).toBeInViewport({ ratio: 1 });
  expect(player.coins).toBe(70);
  Object.assign(player, { x: desk.x, y: desk.y - COLLISION.feetOffset });
  await expect(reroll).toBeEnabled();
  await reroll.click();
  await expect(dialog.getByText('Not enough gold.')).toBeVisible();
  await expect(reroll).toBeDisabled();
  expect(player.coins).toBe(20);
  const roll = player.equipmentItems!.weapon;
  expect(roll).toEqual({ ...item, stats: expect.any(Object) });
  expect(Object.keys(roll.stats!)).toHaveLength(1);
  await page.mouse.move(0, 0);
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/scroll-desk-reroll.png', animations: 'disabled' });

  await page.reload();
  await expect(inventory).toBeVisible();
  await expect
    .poll(() => {
      return [...world.players.values()][0]?.equipmentItems?.weapon;
    })
    .toEqual(roll);
  expect([...world.players.values()][0].coins).toBe(20);
});
