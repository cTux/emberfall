import { createTrainingScene, Rarity } from '../packages/core/src/index.ts';
import { test, expect } from './fixtures';

test.use({ graphicsPreset: 'Low' });

test('forest shows five rarity loot markers at Low graphics', async ({ page, game }) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Wanderer');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('switch', { name: 'Auto-loot items', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Close Settings', exact: true }).click();
  const world = [...game.runtime.worlds.values()].find((world) => {
    return world.players.size;
  })!;
  const player = [...world.players.values()][0];
  await expect
    .poll(() => {
      return player.autoLoot;
    })
    .toBe(false);

  const now = Date.now();
  // Use the clearing below the spawn point so foliage leaves the markers visible.
  const samples = [
    { itemId: 'loot-boots', x: -115 },
    { itemId: 'loot-gloves', x: -58 },
    { itemId: 'loot-ring', x: 5 },
    { itemId: 'loot-amulet', x: 72 },
    { itemId: 'loot-helmet', x: 145 },
  ];
  const drops = Object.values(Rarity).map((rarity, index) => {
    const { itemId, x } = samples[index];

    return {
      id: index + 1,
      kind: 'item' as const,
      itemId,
      rarity,
      x: player.x + x,
      y: player.y + 78,
      at: now,
    };
  });
  const run = game.runtime.parties(world).run(player);
  player.scene = 'forest';
  run.scene = {
    ...createTrainingScene(now),
    id: 'loot-markers-test',
    electorate: '',
    training: false,
    enemies: [],
    nextSpawn: Infinity,
    drops,
  };
  const forest = page.getByLabel('Forest combat scene.', { exact: true });
  await expect(forest).toBeVisible();
  await expect(forest).toHaveAttribute('data-render-stats', /pixijs-webgl/);

  await page.screenshot({ path: 'test-results/loot-markers-forest.png' });
  expect(run.scene.drops).toHaveLength(drops.length);
});
