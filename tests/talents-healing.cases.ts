import { test, expect } from './fixtures';
import {
  TRAINING_ZONES,
  starterEquipment,
  learnTalent,
  equipTalent,
  talentNodeId,
  randomSource,
} from '../packages/core/src/index.ts';
import { state } from '../packages/core/src/talents/fighter-state-access.ts';

const testCrit = test.extend<{ criticalRolls: void }>({
  criticalRolls: [
    async ({ game: _game }, provide) => {
      const original = randomSource.next;
      // The in-process game server rolls inside the same isolated Playwright worker.
      randomSource.next = () => {
        return 0;
      };

      try {
        await provide();
      } finally {
        randomSource.next = original;
      }
    },
    { auto: true },
  ],
});

testCrit('Mending Seed can crit on allies and companions', async ({ page, browser, game }) => {
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const other = await context.newPage();
  try {
    for (const [client, name] of [
      [page, 'Healer'],
      [other, 'Patient'],
    ] as const) {
      await client.goto('/');
      await client.getByLabel('Your adventurer name').fill(name);
      await client.getByRole('button', { name: /^Join Playtest Default/ }).click();
      await expect(client.getByRole('button', { name: 'Leave world' })).toBeVisible();
    }

    const world = [...game.runtime.worlds.values()].find((world) => {
      return world.players.size === 2;
    })!;
    const healer = [...world.players.values()].find((player) => {
      return player.name === 'Healer';
    })!;
    const patient = [...world.players.values()].find((player) => {
      return player.name === 'Patient';
    })!;

    for (const player of [healer, patient]) {
      Object.assign(player, {
        x: TRAINING_ZONES[0].x,
        y: TRAINING_ZONES[0].y,
        partyId: 'healing-test',
        autoAttack: false,
      });
    }

    Object.assign(healer, {
      classId: 'druid',
      level: 20,
      equipment: starterEquipment('druid'),
      talents: {},
      talentSlots: [],
    });
    const nodeId = talentNodeId('druid', 2, 1);
    learnTalent(healer, nodeId);
    equipTalent(healer, 0, nodeId);
    await expect(
      page.getByRole('button', { name: 'Choose ability for slot 1: Mending Seed' }),
    ).toBeVisible();
    healer.hitpoints = healer.maxHitpoints * 0.8;
    patient.hitpoints = patient.maxHitpoints * 0.2;
    const patientAfter = patient.hitpoints + (patient.maxHitpoints * 0.08 + 4.5) * 1.5;
    await page.keyboard.press('1');
    await expect
      .poll(() => {
        return patient.hitpoints;
      })
      .toBe(patientAfter);
    expect(healer.hitpoints).toBe(healer.maxHitpoints * 0.8);
    await expect
      .poll(() => {
        return healer.bear;
      })
      .toBeTruthy();
    healer.bear!.hitpoints = healer.bear!.maxHitpoints * 0.1;
    const bearAfter = healer.bear!.hitpoints + (healer.bear!.maxHitpoints * 0.08 + 4.5) * 1.5;
    healer.talentCooldowns = {};
    await page.keyboard.press('1');
    await expect
      .poll(() => {
        return healer.bear!.hitpoints;
      })
      .toBe(bearAfter);
    expect(patient.hitpoints).toBe(patientAfter);
    await expect(other.locator('.party')).toContainText('Healer');
    await page.getByRole('button', { name: 'Talents' }).click();
    await page.locator(`[data-talent-node='${nodeId}']`).hover();
    const tooltip = page.getByRole('tooltip').filter({ hasText: 'Mending Seed' });
    await expect(tooltip).toContainText('8% of its Maximum Health + 1.5× your current Power');
    await expect(tooltip).toContainText('12% of its Maximum Health + 2× your current Power');
    await expect(tooltip).toContainText(
      'Defensive Tactics selects an injured ally or an eligible companion within 700 units.',
    );
    await tooltip.screenshot({ path: 'test-results/party-healing-tooltip.png' });
  } finally {
    await context.close();
  }
});

testCrit('Challenge crits and shows both Power formulas', async ({ page, game }) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Guardian');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size === 1;
  })!;
  const player = [...world.players.values()][0];
  Object.assign(player, {
    level: 20,
    x: TRAINING_ZONES[0].x,
    y: TRAINING_ZONES[0].y,
    autoAttack: false,
    equipment: starterEquipment('warrior'),
  });
  const nodeId = talentNodeId('warrior', 2, 2);
  learnTalent(player, nodeId);
  equipTalent(player, 0, nodeId);
  await expect(
    page.getByRole('button', { name: 'Choose ability for slot 1: Challenge' }),
  ).toBeVisible();

  await page.keyboard.press('1');
  await expect
    .poll(() => {
      return state(player, world.training!).barrier;
    })
    .toBe(24);

  await page.getByRole('button', { name: 'Talents' }).click();
  await page.locator(`[data-talent-node='${nodeId}']`).hover();
  const tooltip = page.getByRole('tooltip').filter({ hasText: 'Challenge' });
  await expect(tooltip).toContainText('8% of your Maximum Health + 1.6× your Power');
  await expect(tooltip).toContainText('12% of your Maximum Health + 2.4× your Power');
  await tooltip.screenshot({ path: 'test-results/challenge-power-tooltip.png' });
});
