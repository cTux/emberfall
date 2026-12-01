import { test, expect } from './fixtures';
import { INNKEEPER } from '../packages/core/src/index.ts';

test('backpack item tooltips share weapon details and compact resource cards', async ({
  page,
  game,
}) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Tooltip tester');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Inventory' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((world) => {
    return world.players.size;
  })!;
  const player = [...world.players.values()][0];
  player.classId = 'druid';
  player.backpack = [
    { id: 'staff', itemId: 'druid-staff', quantity: 1 },
    { id: 'amulet', itemId: 'loot-amulet', quantity: 1, stats: { expIncrease: 20 } },
    { id: 'log', itemId: 'log', quantity: 12 },
    { id: 'herb', itemId: 'flowering-herb', quantity: 8 },
    { id: 'reed', itemId: 'marsh-reed', quantity: 2 },
  ];
  player.equipment = { weapon: 'druid-staff', amulet: 'loot-amulet' };
  player.equipmentItems = {
    weapon: { id: 'old-staff', itemId: 'druid-staff', quantity: 1, stars: 5 },
    amulet: { id: 'old-amulet', itemId: 'loot-amulet', quantity: 1, stats: { goldIncrease: 10 } },
  };
  await page.keyboard.press('i');
  const backpack = page.getByRole('region', { name: 'Your backpack' });
  await backpack.getByRole('button', { name: 'Use Amulet', exact: true }).hover();
  const comparison = page.getByRole('tooltip').filter({ hasText: 'Amulet' });
  await expect(comparison).toContainText('Armor1');
  await expect(comparison).toContainText('Exp increase20% (+20%)');
  await expect(comparison).toContainText('Gold increase0% (-10%)');
  await expect(comparison).not.toContainText('Bonus');

  for (const [name, quantity] of [
    ['Log', 12],
    ['Flowering herb', 8],
    ['Marsh reed', 2],
  ] as const) {
    const slot = backpack.getByRole('button', { name: `Use ${name} (${quantity})` });
    await slot.hover();
    const tooltip = page.getByRole('tooltip').filter({ hasText: name });
    await expect(tooltip).toContainText('Resource');
    await expect(tooltip).toContainText(`Quantity${quantity}`);
    await expect(tooltip).toContainText('1 gold each');
    await expect(tooltip).not.toContainText('Right-click:');
    await expect(tooltip).not.toContainText('vs equipped');
    expect((await tooltip.locator('.MuiTooltip-tooltip').boundingBox())!.height).toBeLessThan(150);

    if (name !== 'Log') {
      await expect(tooltip.locator('.item-icon canvas')).toHaveCSS('position', 'static');
      await expect(tooltip.locator('.item-icon canvas')).toHaveCSS('width', '32px');
      await expect(tooltip.locator('.item-icon canvas')).toHaveCSS('height', '32px');
      await expect(slot.locator('canvas')).toHaveCSS('width', '36px');
      await expect(slot.locator('canvas')).toHaveCSS('height', '36px');
    }

    await page.screenshot({
      path: `test-results/item-tooltip-${name.toLowerCase().replaceAll(' ', '-')}.png`,
    });
  }

  const staff = backpack.getByRole('button', { name: "Use Druid's nature staff", exact: true });
  await page.keyboard.press('Tab');
  await staff.focus();
  const staffTooltip = page.getByRole('tooltip').filter({ hasText: "Druid's nature staff" });
  const comparedStaff = staffTooltip.filter({ hasText: 'Right-click: equip' });
  await expect(comparedStaff).toContainText('Critical Chance5% (-2.5%)');
  await expect(comparedStaff).not.toContainText('One projectile bounces');
  const power = page.getByRole('button', { name: 'Power: 4.5', exact: true });
  await expect(comparedStaff.locator('.item-header')).toHaveCSS('border-bottom-width', '1px');
  await expect(
    comparedStaff.getByRole('button', { name: 'Roots' }).locator('.item-effect'),
  ).toHaveCSS('border-top-width', '0px');
  await expect(comparedStaff.getByRole('button', { name: 'Power: 3' })).toHaveCount(0);
  await comparedStaff.locator('.MuiTooltip-tooltip').screenshot({
    path: 'test-results/item-tooltip-druid-staff.png',
  });
  await page.getByRole('button', { name: "Weapon: Druid's nature staff", exact: true }).hover();
  const equippedStaff = staffTooltip.filter({ has: power });
  await expect(equippedStaff).not.toContainText('One projectile bounces');
  await expect(
    equippedStaff.getByRole('button', { name: 'Roots' }).locator('.item-effect'),
  ).toHaveCSS('border-top-width', '1px');
  await equippedStaff.locator('.MuiTooltip-tooltip').screenshot({
    path: 'test-results/item-tooltip-druid-staff-equipped.png',
  });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Inventory', exact: true })).toHaveCount(0);

  const innkeeper = world.npcs!.find((npc) => {
    return npc.id === INNKEEPER.id;
  })!;
  const trader = page.getByRole('dialog', { name: INNKEEPER.name });
  await expect(async () => {
    Object.assign(player, { x: innkeeper.x, y: innkeeper.y - 15 });
    await page.keyboard.press('e');
    await expect(trader).toBeVisible({ timeout: 1000 });
  }).toPass({ intervals: [200], timeout: 6000 });
  await trader.getByRole('button', { name: 'Sell Flowering herb (8)' }).hover();
  const sellTooltip = page.getByRole('tooltip').filter({ hasText: 'Flowering herb' });
  await expect(sellTooltip).toContainText('Right-click: sell');
  await expect(sellTooltip.locator('.item-icon canvas')).toHaveCSS('position', 'static');
  await sellTooltip.locator('.MuiTooltip-tooltip').screenshot({
    path: 'test-results/item-tooltip-flowering-herb-trader.png',
  });
});
