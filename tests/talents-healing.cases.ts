import { test, expect } from './fixtures';
import {
  TRAINING_ZONES,
  starterEquipment,
  learnTalent,
  equipTalent,
  talentNodeId,
  ItemStat,
  Rarity,
  forestDistance,
  randomSource,
} from '../packages/core/src/index.ts';
import { partyTalentBuffs } from '../packages/core/src/talent-redesign/party-talent-buffs.ts';
import { instance } from '../packages/server/src/instance.fixture.ts';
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
    const scaled = tooltip.locator('[data-stat-value]');
    await expect(tooltip).toContainText('8% of its Maximum Health + 4.5 HP');
    await expect(tooltip).toContainText('12% of its Maximum Health + 6 HP');
    await expect(scaled).toHaveText(['4.5', '6', '700']);
    const weapon = instance(healer.equipment!.weapon!, ItemStat.Range, Rarity.Common);
    const ring = instance('loot-ring', ItemStat.Power, Rarity.Common);
    healer.equipment = { ...healer.equipment, ring: ring.itemId };
    healer.equipmentItems = { weapon, ring };
    await expect(scaled).toHaveText(['6', '8', '770']);
    await expect(scaled.last()).toHaveCSS('color', 'rgb(115, 220, 229)');
    await expect(tooltip).toContainText(
      'Defensive Tactics selects an injured ally or an eligible companion within 770 units.',
    );
    await tooltip.screenshot({ path: 'test-results/party-healing-tooltip.png' });
    const pounceId = talentNodeId('druid', 1, 1);
    await page.locator(`[data-talent-node='${pounceId}']`).hover();
    const pounce = page.getByRole('tooltip').filter({ hasText: 'Pounce' });
    const pounceDamage = pounce.locator('[data-stat-value]');
    await expect(pounceDamage).toHaveText(['13.2', '17.2']);
    partyTalentBuffs.cast(
      patient,
      [healer],
      world.training!,
      'power',
      2,
      Date.now(),
      forestDistance,
    );
    await expect(pounceDamage).toHaveText(['19.8', '25.8']);
  } finally {
    await context.close();
  }
});

testCrit('Challenge crits and shows both calculated barrier values', async ({ page, game }) => {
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
  const values = tooltip.locator('[data-stat-value]');
  await expect(values).toHaveText(['16', '24']);
  const weapon = instance(player.equipment!.weapon!, ItemStat.Power, Rarity.Common);
  player.equipmentItems = { weapon };
  await expect(values).toHaveText(['17.6', '26.4']);
  await tooltip.screenshot({ path: 'test-results/challenge-power-tooltip.png' });
});
