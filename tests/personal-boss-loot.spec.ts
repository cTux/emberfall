import type { Page } from '@playwright/test';
import { createTrainingScene } from '../packages/core/src/index.ts';
import { test, expect } from './fixtures';

async function setAutoLoot(page: Page, enabled: boolean) {
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('switch', { name: 'Auto-loot items', exact: true }).setChecked(enabled);
  await page.getByRole('button', { name: 'Close Settings', exact: true }).click();
}

test('two players collect only their own boss loot in the same clearing', async ({
  page,
  browser,
  game,
}, info) => {
  const context = await browser.newContext({ ignoreHTTPSErrors: true });

  try {
    const other = await context.newPage();

    for (const [client, name] of [
      [page, 'Alpha'],
      [other, 'Bravo'],
    ] as const) {
      await client.goto('/');
      await client.getByLabel('Your adventurer name').fill(name);
      await client.getByRole('button', { name: /^Join Playtest Default/ }).click();
      await expect(client.getByRole('button', { name: 'Leave world' })).toBeVisible();
      await setAutoLoot(client, false);
    }

    const world = [...game.runtime.worlds.values()].find((world) => {
      return world.players.size === 2;
    })!;
    const [alpha, bravo] = [...world.players.values()];
    await expect
      .poll(() => {
        return [alpha.autoLoot, bravo.autoLoot];
      })
      .toEqual([false, false]);

    // Put both characters and a one-hit boss in the same clearing on the isolated server.
    const parties = game.runtime.parties(world);
    const now = Date.now();
    parties.request(alpha, bravo, now);
    parties.accept(bravo, alpha.id, now);
    const run = parties.run(alpha);
    const runId = parties.key(alpha);
    const boss = {
      id: 1,
      kind: 'boss' as const,
      archetype: 'brute',
      x: 2445,
      y: 1358,
      hitpoints: 1,
      angle: 0,
    };
    Object.assign(alpha, { scene: 'forest', runId, x: 2400, y: 1358, autoAttack: true });
    Object.assign(bravo, { scene: 'forest', runId, x: 2400, y: 1425 });
    run.scene = {
      ...createTrainingScene(now),
      id: 'personal-boss-loot',
      electorate: '',
      training: false,
      enemies: [boss],
      sequence: boss.id,
      bossId: boss.id,
      endsAt: Infinity,
      nextSpawn: Infinity,
    };
    const scene = run.scene;
    await expect
      .poll(() => {
        return scene.phase;
      })
      .toBe('ended');
    expect(bravo.damageMeter?.total ?? 0).toBe(0);

    const pool = (recipientId: string) => {
      return scene.drops!.filter((drop) => {
        return drop.recipientId === recipientId;
      });
    };

    const alphaPool = pool(alpha.id);
    const bravoPool = pool(bravo.id);
    expect(alphaPool.length).toBeGreaterThan(0);
    expect(bravoPool.length).toBeGreaterThan(0);

    await setAutoLoot(page, true);
    await expect
      .poll(() => {
        return alpha.backpack?.length;
      })
      .toBe(alphaPool.length);
    expect(bravo.backpack ?? []).toEqual([]);
    expect(pool(bravo.id)).toEqual(bravoPool);
    await info.attach('bravo-unclaimed-boss-loot', {
      body: await other.screenshot({ path: info.outputPath('bravo-unclaimed-boss-loot.png') }),
      contentType: 'image/png',
    });

    await setAutoLoot(other, true);
    await expect
      .poll(() => {
        return bravo.backpack?.length;
      })
      .toBe(bravoPool.length);
    expect(pool(bravo.id)).toEqual([]);

    for (const [client, player, drops] of [
      [page, alpha, alphaPool],
      [other, bravo, bravoPool],
    ] as const) {
      expect(
        player.backpack!.map(({ id }) => {
          return id;
        }),
      ).toEqual(
        drops.map(({ id }) => {
          return `${scene.id}:${id}`;
        }),
      );
      await client.getByRole('button', { name: 'Inventory', exact: true }).click();
      const backpack = client.getByRole('region', { name: 'Your backpack' });
      await expect(backpack.locator('[data-backpack-item]')).toHaveCount(drops.length);
    }
  } finally {
    await context.close();
  }
});
