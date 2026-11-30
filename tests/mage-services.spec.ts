import { test, expect } from './fixtures';
import {
  buildingDoorway,
  characterStats,
  ENCHANTING_STATION,
  ItemStat,
  MAGE_TOWER,
} from '../packages/core/src/index.ts';
import { COLLISION } from '../packages/core/src/definitions/collision.ts';

test('the mage sells Power scrolls and the tower station enchants and rerolls equipment', async ({
  page,
  game,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    errors.push(error.message);
  });
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Rune tester');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  const inventoryButton = page.getByRole('button', { name: 'Inventory', exact: true });
  await expect(inventoryButton).toBeVisible();
  await page.keyboard.press('f');
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size;
  })!;
  const player = [...world.players.values()][0];
  const mage = world.npcs!.find((npc) => {
    return npc.id === 'mage';
  })!;
  const arena = page.locator('canvas[aria-label]');
  const baselinePower = characterStats(player).power;
  const initialCoins = 145;
  player.coins = initialCoins;
  await page.mouse.move(0, 0);
  await expect(arena).toHaveAttribute('data-workstations', '10');
  // Match the desktop camera's cover scale when probing the tower sprite.
  const scale = Math.max(1440 / 960, 1000 / 640);
  const hoverTower = async () => {
    await page.mouse.move(
      720 + (MAGE_TOWER.x - player.x) * scale,
      500 + (MAGE_TOWER.y - 36 - player.y) * scale,
    );
    await expect(arena).toHaveAttribute('data-interaction-target', MAGE_TOWER.id);
  };

  Object.assign(player, { x: MAGE_TOWER.x - 120, y: MAGE_TOWER.y + 84 });
  await hoverTower();
  await expect(arena).toHaveAttribute('data-interaction-range', 'false');

  // Stand beside the merchant so the player and NPC sprites stay distinct in the capture.
  Object.assign(player, { x: mage.x + 32, y: mage.y - COLLISION.feetOffset + 24 });
  await expect(arena).toHaveAttribute('data-interaction-prompt', mage.name);
  await page.screenshot({ path: 'test-results/mage-area-gameplay.png' });
  player.backpack = [
    { id: 'plain-helmet', itemId: 'loot-helmet', quantity: 1 },
    { id: 'starred-helmet', itemId: 'loot-helmet', quantity: 1, stars: 1 },
    {
      id: 'nature-focus',
      itemId: 'loot-natureFocus',
      quantity: 1,
      rarity: 'epic',
      stars: 5,
      stats: { power: 1.7, expIncrease: 34 },
      enchant: { stat: ItemStat.Power, revision: crypto.randomUUID() },
    },
  ];
  await page.keyboard.press('e');
  const trade = page.getByRole('dialog', { name: mage.name });
  const stock = trade.getByRole('button', { name: 'Buy Power scroll (5)', exact: true });
  await expect(stock.locator('img')).toHaveAttribute(
    'src',
    '/assets/wardrobe-style/power-scroll.png',
  );
  await stock.hover();
  await expect(page.getByRole('tooltip')).toContainText('20 gold each');
  await expect(page.getByRole('tooltip')).toContainText('+1 Power for 10 min');
  await stock.click({ button: 'right' });
  await trade
    .getByRole('button', { name: 'Buy Power scroll (4)', exact: true })
    .click({ button: 'right' });
  expect(player.coins).toBe(105);
  await trade.getByRole('button', { name: `Close ${mage.name}` }).click();
  await inventoryButton.click();
  const inventory = page.getByRole('dialog', { name: 'Inventory' });
  await inventory
    .getByRole('button', { name: 'Use Power scroll (2)', exact: true })
    .click({ button: 'right' });
  const singleScroll = inventory.getByRole('button', { name: 'Use Power scroll', exact: true });
  await expect(singleScroll).toBeVisible();
  const firstExpiry = player.scrollBuffs!['power-scroll'];
  expect(characterStats(player).power).toBe(baselinePower + 1);
  await singleScroll.click({ button: 'right' });
  await expect(singleScroll).not.toBeVisible();
  expect(player.scrollBuffs!['power-scroll']).toBeGreaterThan(firstExpiry);
  expect(characterStats(player).power).toBe(baselinePower + 1);
  await inventory.getByRole('button', { name: 'Close Inventory' }).click();
  await expect(inventory).not.toBeVisible();
  await page.screenshot({ path: 'test-results/mage-buff.png' });

  const station = ENCHANTING_STATION!;
  Object.assign(player, { x: station.x, y: station.y - COLLISION.feetOffset });
  await page.mouse.move(0, 0);
  await expect(arena).toHaveAttribute('data-interaction-prompt', station.name);
  await page.keyboard.press('e');
  const enchanting = page.getByRole('dialog', { name: station.name });
  await expect(enchanting).toBeVisible();
  await enchanting.getByRole('button', { name: `Close ${station.name}` }).click();
  const doorway = buildingDoorway(MAGE_TOWER);
  Object.assign(player, { x: doorway.x - 25, y: doorway.y - COLLISION.feetOffset });
  await page.mouse.move(0, 0);
  await expect(arena).toHaveAttribute('data-interaction-prompt', MAGE_TOWER.name);
  await page.keyboard.press('e');
  await expect(enchanting).toBeVisible();
  await enchanting.getByRole('button', { name: `Close ${station.name}` }).click();
  await hoverTower();
  await expect(arena).toHaveAttribute('data-interaction-range', 'true');
  await page.screenshot({ path: 'test-results/mage-tower.png' });
  await page.mouse.down();
  await page.mouse.up();
  await expect(enchanting).toBeVisible();
  await enchanting.getByRole('button', { name: 'Choose item to enchant' }).click();
  await expect(page.getByRole('menuitem', { name: /helmet.*backpack.*0\/5 stars/i })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /helmet.*backpack.*1\/5 stars/i })).toBeVisible();
  const natureFocus = page.getByRole('menuitem', { name: /nature focus.*backpack.*5\/5 stars/i });
  await natureFocus.hover();
  const candidate = page.getByRole('tooltip').filter({ hasText: 'Nature focus' });
  await expect(candidate.locator('.MuiTooltip-tooltip')).toHaveCSS('width', '250px');
  await expect(candidate).toContainText('Exp increase');
  await expect(candidate.locator('[data-enchanted]')).toHaveText('Power+1.7');
  await natureFocus.click();
  const selected = enchanting.getByRole('region', { name: 'Selected item' });
  const enchantedStat = selected.getByRole('button', { name: 'Power: +1.7 (enchanted)' });
  await expect(selected.getByRole('button', { name: 'Power: +2.55', exact: true })).toBeVisible();
  await expect(enchantedStat).toHaveText('Power+1.7');
  await expect(enchantedStat).toHaveCSS('color', 'rgb(115, 220, 229)');
  await expect(enchantedStat).toHaveCSS('border-top-style', 'none');
  await expect(selected).toHaveCSS('width', '250px');
  await expect(enchanting).toHaveCSS('width', '300px');
  await page.mouse.move(0, 0);
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/mage-enchanting.png', animations: 'disabled' });
  await enchanting.getByRole('button', { name: 'Change item to enchant' }).click();
  await page.getByRole('menuitem', { name: /sword.*weapon/i }).click();
  await enchanting.getByRole('button', { name: 'Enchant · 50 gold', exact: true }).click();
  await expect(selected.locator('[data-enchanted]')).toBeVisible();
  const firstEnchant = player.equipmentItems!.weapon.enchant!;
  const reroll = enchanting.getByRole('button', { name: 'Re-enchant · 50 gold', exact: true });
  await reroll.click();
  await expect(reroll).toBeDisabled();
  expect(player.coins).toBe(5);
  const newEnchant = player.equipmentItems!.weapon.enchant!;
  expect(newEnchant.revision).not.toBe(firstEnchant.revision);

  await page.reload();
  await expect(inventoryButton).toBeVisible();
  await expect
    .poll(() => {
      return [...world.players.values()][0]?.equipmentItems?.weapon?.enchant;
    })
    .toEqual(newEnchant);
  expect([...world.players.values()][0].scrollBuffs!['power-scroll']).toBeGreaterThan(firstExpiry);
  expect(errors).toEqual([]);
});
