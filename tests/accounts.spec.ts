import { test as base, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createGameServer } from '../packages/server/src/worlds.ts';
import { GRAPHICS_PRESETS } from '../packages/client/src/graphics.ts';
import {
  steamCallback,
  steamRequest,
  heroId,
  friendId,
} from '../packages/server/src/testing/steam.ts';

const test = base.extend<{
  game: Awaited<ReturnType<typeof createGameServer>>;
  profileFails: boolean;
}>({
  profileFails: [false, { option: true }],
  game: [
    async ({ baseURL, profileFails }, provide) => {
      const app = await createGameServer(
        resolve('packages/client/dist'),
        ':memory:',
        {
          cert: readFileSync('.certs/localhost.pem'),
          key: readFileSync('.certs/localhost-key.pem'),
        },
        {
          origin: baseURL!,
          apiKey: 'test',
          request: (input, init) => {
            if (
              profileFails &&
              (input instanceof Request ? input.url : input.toString()).includes(
                'GetPlayerSummaries',
              )
            ) {
              return Promise.resolve(new Response('Unavailable', { status: 503 }));
            }

            return steamRequest(input, init);
          },
        },
      );
      await app.listen(Number(new URL(baseURL!).port));
      try {
        await provide(app);
      } finally {
        await app.close();
      }
    },
    { auto: true },
  ],
});
test.use({ actionTimeout: 15_000 });

async function login(page: Page, id = heroId) {
  await page.addInitScript((graphics) => {
    return localStorage.setItem('emberfall-new.graphics', JSON.stringify(graphics));
  }, GRAPHICS_PRESETS.Balanced);
  await page.route('**/auth/steam', async (route) => {
    const response = await route.fetch({ maxRedirects: 0 });
    const location = response.headers()['location'];
    expect(new URL(location).hostname).toBe('steamcommunity.com');
    await route.fulfill({
      response,
      headers: { ...response.headers(), location: steamCallback(location, id).toString() },
    });
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'Sign in through Steam' }).click();
}

async function edit(page: Page) {
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('tab', { name: 'Account', exact: true }).click();
  await page.getByRole('button', { name: 'Change nickname', exact: true }).click();
}

test('Steam players see the server list during an outage and resume automatically', async ({
  page,
  game,
}) => {
  await page.addInitScript(() => {
    const Native = window.WebSocket;
    window.WebSocket = class extends Native {
      constructor(url: string | URL, protocols?: string | string[]) {
        super(url, protocols);
        (window as unknown as { recoverySocket: WebSocket }).recoverySocket = this;
      }
    };
  });
  await login(page);
  await page.getByRole('textbox', { name: 'Nickname' }).fill('SteamHero');
  await page.getByRole('button', { name: 'Save nickname', exact: true }).click();
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.locator('.party')).toContainText('SteamHero');
  const world = [...game.runtime.worlds.values()].find((world) => {
    return world.players.size;
  })!;
  const player = [...world.players.values()][0];
  let unavailable = true;
  let failures = 0;
  await page.route('**/api/account/ticket', (route) => {
    if (unavailable) {
      failures++;

      return route.fulfill({ status: 503 });
    }

    return route.continue();
  });
  await page.evaluate(() => {
    return (window as unknown as { recoverySocket: WebSocket }).recoverySocket.close(3001);
  });
  await expect(page.getByRole('region', { name: 'Emberfall', exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Join a world' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('.party')).toBeHidden();
  await expect
    .poll(() => {
      return failures;
    })
    .toBeGreaterThanOrEqual(2);
  unavailable = false;
  await expect(page.locator('.party')).toContainText('SteamHero');
  await expect(page.getByRole('region', { name: 'Emberfall', exact: true })).toBeHidden();
  expect(world.players.size).toBe(1);
  expect([...world.players.values()][0]).toBe(player);
});
test("Steam onboarding, repeat login, shared rename dialog and another player's view", async ({
  page,
  browser,
  baseURL,
  game,
}, info) => {
  await page.addInitScript(() => {
    return localStorage.setItem('emberfall-new.character', 'preserved-legacy-key');
  });
  await login(page);
  await expect(page.getByRole('dialog', { name: 'Choose your nickname' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Nickname' })).toHaveValue('Steam Hero');
  await page.screenshot({ path: info.outputPath('nickname-onboarding.png') });
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Nickname' })).toHaveValue('Steam Hero');
  await page.getByRole('textbox', { name: 'Nickname' }).fill('EmberHero');
  await page.getByRole('button', { name: 'Save nickname', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Join Playtest Default/ })).toBeVisible();
  expect((await (await page.request.get('/api/account')).json()).nickname).toBe('EmberHero');
  await expect(page.getByText(/^Playing as /)).toHaveCount(0);
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.locator('.party')).toContainText('EmberHero');
  const context = await browser.newContext({ baseURL, ignoreHTTPSErrors: true });
  try {
    const friend = await context.newPage();
    await login(friend, friendId);
    await friend.getByRole('textbox', { name: 'Nickname' }).fill('SteamFriend');
    await friend.getByRole('button', { name: 'Save nickname', exact: true }).click();
    await friend.getByRole('button', { name: /^Join Playtest Default/ }).click();
    await expect(friend.getByRole('button', { name: 'Leave world' })).toBeVisible();
    await page.keyboard.press('Enter');
    await page.locator('.chat-input input').fill('/party @SteamFriend');
    await page.locator('.chat-input input').press('Enter');
    await expect(friend.getByRole('log')).toContainText('EmberHero invited you to a party.');
    await friend.keyboard.press('Enter');
    await friend.locator('.chat-input input').fill('/accept @EmberHero');
    await friend.locator('.chat-input input').press('Enter');
    await expect(friend.locator('.party')).toContainText('EmberHero');
    await edit(page);
    await expect(page.getByRole('textbox', { name: 'Nickname' })).toHaveValue('EmberHero');
    await page.getByRole('textbox', { name: 'Nickname' }).fill('Cancelled');
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    expect(game.runtime.characters.steamAccount(heroId)?.nickname).toBe('EmberHero');
    await edit(page);
    await page.getByRole('textbox', { name: 'Nickname' }).fill('RenamedHero');
    await page.route(
      '**/api/account/nickname',
      (route) => {
        return route.fulfill({ status: 503, json: { error: 'Save unavailable. Retry.' } });
      },
      { times: 1 },
    );
    await page.getByRole('button', { name: 'Save nickname', exact: true }).click();
    await expect(page.getByRole('log')).toContainText('System: Save unavailable. Retry.');
    await expect(page.getByRole('alert')).toHaveCount(0);
    expect(game.runtime.characters.steamAccount(heroId)?.nickname).toBe('EmberHero');
    await page.getByRole('button', { name: 'Save nickname', exact: true }).click();
    await expect(friend.locator('.party')).toContainText('RenamedHero');
    await page.screenshot({ path: info.outputPath('renamed-village.png') });
    await page.reload();
    await expect(page.locator('.party')).toContainText('RenamedHero');
    await expect(page.getByRole('dialog', { name: 'Choose your nickname' })).toHaveCount(0);
    expect(
      await page.evaluate(() => {
        return localStorage.getItem('emberfall-new.character');
      }),
    ).toBe('preserved-legacy-key');
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('tab', { name: 'Account', exact: true }).click();
    await page.screenshot({ path: info.outputPath('account-settings.png') });
    await friend.close();
    await page.getByRole('button', { name: 'Sign out of Steam account' }).click();
    await expect(page.getByRole('link', { name: 'Sign in through Steam' })).toBeVisible();
    await login(page);
    await expect(page.getByRole('button', { name: /^Join Playtest Default/ })).toBeVisible();
    expect((await (await page.request.get('/api/account')).json()).nickname).toBe('RenamedHero');
    await expect(page.getByText(/^Playing as /)).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Choose your nickname' })).toHaveCount(0);
    await page.close();
    const device = await browser.newContext({ baseURL, ignoreHTTPSErrors: true });
    try {
      const next = await device.newPage();
      await login(next);
      await expect(next.getByRole('button', { name: /^Join Playtest Default/ })).toBeVisible();
      expect((await (await next.request.get('/api/account')).json()).nickname).toBe('RenamedHero');
      await expect(next.getByText(/^Playing as /)).toHaveCount(0);
      await expect(next.getByRole('dialog', { name: 'Choose your nickname' })).toHaveCount(0);
      expect(
        await next.evaluate(() => {
          return localStorage.getItem('emberfall-new.character');
        }),
      ).toBeNull();
    } finally {
      await device.close();
    }
  } finally {
    await context.close();
  }
});

test.describe('profile outage', () => {
  test.use({ profileFails: true });
  test('manual nickname entry remains available on a narrow screen', async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await login(page);
    await expect(
      page.getByText("Steam's nickname is unavailable. Enter your nickname here."),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save nickname', exact: true })).toBeDisabled();
    await page.getByRole('textbox', { name: 'Nickname' }).fill('x'.repeat(25));
    await expect(page.getByRole('button', { name: 'Save nickname', exact: true })).toBeDisabled();
    await page.getByRole('textbox', { name: 'Nickname' }).fill('Мандрівник');
    await page.screenshot({ path: info.outputPath('nickname-narrow.png') });
    await page.getByRole('textbox', { name: 'Nickname' }).press('Enter');
    await expect(page.getByRole('button', { name: /^Join Playtest Default/ })).toBeVisible();
    expect((await (await page.request.get('/api/account')).json()).nickname).toBe('Мандрівник');
    await expect(page.getByText(/^Playing as /)).toHaveCount(0);
  });
});
