import { test, expect } from './fixtures';
import {
  forestDistance,
  LOBBY_PORTAL,
  starterEquipment,
  talentNodeId,
  WARDROBE,
} from '../packages/core/src/index.ts';

test('companion HUD follows confirmed health in village and forest and disappears with class change', async ({
  page,
  game,
}) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Companion hero');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((world) => {
    return world.players.size;
  })!;
  const player = [...world.players.values()][0];
  const card = page.getByRole('article', { name: 'Companion hero', exact: true });
  const companion = card.getByRole('progressbar', { name: 'Bear', exact: true });
  await expect(companion).toHaveCount(0);
  player.classId = 'druid';
  player.equipment = starterEquipment('druid');
  await expect(companion).toBeVisible();
  await expect(card.getByRole('img', { name: 'Bear portrait' })).toBeVisible();
  await expect
    .poll(() => {
      return player.bear?.maxHitpoints;
    })
    .toBeGreaterThan(0);
  player.bear!.hitpoints = 37;
  await expect(companion).toHaveAttribute('aria-valuenow', '37');
  await expect(companion).toHaveAttribute('aria-valuemax', String(player.bear!.maxHitpoints));
  await page.screenshot({ path: 'test-results/companion-hud-village.png' });
  player.bear!.hitpoints = 0;
  player.bear!.resurrectAt = Date.now() + 60000;
  await expect(companion).toHaveAttribute('aria-valuenow', '0');
  player.bear!.hitpoints = player.bear!.maxHitpoints;
  player.x = LOBBY_PORTAL.x;
  player.y = LOBBY_PORTAL.y - 15;
  const portal = page.getByRole('dialog', { name: 'Portal' });
  await expect(page.getByLabel('Shared village. Move with WASD or arrow keys.')).toHaveAttribute(
    'data-interaction-prompt',
    'Portal',
  );
  await page.keyboard.press('e');
  await expect(portal).toBeVisible();
  await portal.getByRole('button', { name: 'Create', exact: true }).click();
  await portal.getByRole('button', { name: "I'm ready" }).click();
  await expect(page.getByLabel('Forest combat scene.')).toBeVisible({ timeout: 10000 });
  await expect(companion).toBeVisible();
  await page.screenshot({ path: 'test-results/companion-hud-forest.png' });
  player.classId = 'warrior';
  player.equipment = starterEquipment('warrior');
  await expect(companion).toHaveCount(0);
});

test('Boar walks out of the wardrobe after switching to Ranger', async ({ page, game }) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Ranger companion');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((candidate) => {
    return candidate.players.size;
  })!;
  const player = [...world.players.values()][0];
  const ranger = player.classes!.ranger;
  ranger.level = 20;
  ranger.talents = { [talentNodeId('ranger', 3, 0)]: 1 };
  player.x = WARDROBE.x;
  player.y = WARDROBE.y - 15;

  await expect(page.locator('canvas[aria-label]')).toHaveAttribute(
    'data-interaction-prompt',
    'Wardrobe',
  );
  await page.keyboard.press('e');
  const wardrobe = page.getByRole('dialog', { name: 'Wardrobe' });
  await wardrobe.getByRole('button', { name: 'Ranger select' }).click();
  await expect(wardrobe.getByRole('button', { name: 'Ranger selected' })).toBeVisible();
  await wardrobe.getByRole('button', { name: 'Close Wardrobe' }).click();
  await expect(page.getByRole('progressbar', { name: 'Boar', exact: true })).toBeVisible();
  const boar = player.bear!;
  const spawn = { x: boar.x, y: boar.y };

  await page.keyboard.down('ArrowRight');
  try {
    await expect
      .poll(() => {
        return forestDistance(player, spawn);
      })
      .toBeGreaterThan(100);
  } finally {
    await page.keyboard.up('ArrowRight');
  }

  await expect
    .poll(() => {
      return forestDistance(boar, player);
    })
    .toBeLessThan(46);
  expect(forestDistance(boar, player)).toBeGreaterThan(0);
  expect(forestDistance(boar, spawn)).toBeGreaterThan(50);
});
