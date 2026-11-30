import { test, expect } from './fixtures.ts';
import {
  CLASS_IDS,
  TALENT_TREE,
  TRAINING_ZONES,
  equipTalent,
  learnTalent,
  starterEquipment,
} from '../packages/core/src/index.ts';

const stackCaps = new Map([
  ['warrior', 'Bloodletting Mastery'],
  ['ranger', 'Concentrated Venom'],
  ['mage', 'Stoked Flames'],
  ['druid', 'Savage Wounds'],
]);

test('four columns, ten rows and both ranks render for each class', async ({ page, game }) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Talent redesign');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size === 1;
  })!;
  const hero = [...world.players.values()][0];
  await page.getByRole('button', { name: 'Talents', exact: true }).click();
  const grid = page.locator('[data-talent-map]');

  for (const classId of CLASS_IDS) {
    Object.assign(hero, {
      classId,
      level: 1,
      talents: {},
      talentSlots: [null, null, null, null],
      equipment: starterEquipment(classId),
    });
    await expect(grid.locator(`[data-talent-node^="v3:${classId}:"]`)).toHaveCount(40);
    await expect(grid.getByRole('button', { name: /Available/ })).toHaveCount(4);
    await expect(grid.getByText('Lv 19 · 0/2', { exact: true })).toHaveCount(4);
    const columnCount = await grid.evaluate((el) => {
      return getComputedStyle(el).gridTemplateColumns.split(' ').length;
    });
    expect(columnCount).toBe(4);

    const cap = TALENT_TREE.find((node) => {
      return node.classId === classId && node.name === stackCaps.get(classId);
    })!;
    const button = grid.locator(`[data-talent-node="${cap.id}"]`);
    await expect(button).toHaveAccessibleName(/rank 0 of 2, Locked/);
    hero.level = 17;
    await expect(button).toHaveAccessibleName(/rank 0 of 2, Available/);
    await button.click();
    await expect(button).toHaveAccessibleName(/rank 1 of 2, Available/);
    await button.click();
    await expect(button).toHaveAccessibleName(/rank 2 of 2/);
    expect(hero.talents?.[cap.id]).toBe(2);
    await button.hover();
  }

  await expect(page.getByRole('tooltip')).toContainText(
    'Rank 2 — Bear can apply up to 15 of your Bleed stacks to each target.',
  );
  await page.screenshot({ path: 'test-results/debuff-cap-talents.png' });
});

test('training accepts a real action-bar cast of Arcane Black Hole and renders its new art', async ({
  page,
  game,
}) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Field mage');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size === 1;
  })!;
  const hero = [...world.players.values()][0];
  const node = TALENT_TREE.find((talent) => {
    return talent.name === 'Arcane Black Hole';
  })!;
  Object.assign(hero, {
    classId: 'mage',
    level: 20,
    equipment: starterEquipment('mage'),
    talents: {},
    talentSlots: [null, null, null, null],
    autoAttack: false,
    autoTarget: false,
    x: TRAINING_ZONES[0].x,
    y: TRAINING_ZONES[0].y,
  });
  learnTalent(hero, node.id);
  equipTalent(hero, 0, node.id);
  await expect(page.getByRole('button', { name: /Arcane Black Hole/ })).toBeVisible();
  await page.mouse.move(780, 480);
  await page.keyboard.press('Digit1');
  await expect
    .poll(() => {
      return hero.talentCooldowns?.[`talent:${node.id}`] ?? 0;
    })
    .toBeGreaterThan(0);
  await expect
    .poll(() => {
      return (
        world.training?.explosions?.some((effect) => {
          return effect.talentClass === 'mage' && effect.redesignEffect;
        }) ?? false
      );
    })
    .toBe(true);
  expect(hero.experience).toBe(0);
  // The displayed snapshot trails the server, and the vortex grows over the first animation frames.
  const castArtSettleMs = 450;
  await page.waitForTimeout(castArtSettleMs);
  await page.screenshot({ path: 'test-results/talent-redesign-black-hole.png' });
});

test('right-click auto-casts Vital Canopy in training without a weapon', async ({ page, game }) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Canopy caster');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size === 1;
  })!;
  const player = [...world.players.values()][0];
  const canopy = TALENT_TREE.find((talent) => {
    return talent.name === 'Vital Canopy';
  })!;
  Object.assign(player, {
    classId: canopy.classId,
    level: canopy.level,
    equipment: {},
    x: TRAINING_ZONES[0].x,
    y: TRAINING_ZONES[0].y,
  });
  learnTalent(player, canopy.id);
  equipTalent(player, 0, canopy.id);

  const bar = page.getByRole('region', { name: 'Action bar', exact: true });
  const slot = bar.getByRole('button', { name: 'Choose ability for slot 1: Vital Canopy' });
  await slot.hover();
  const tooltip = page.getByRole('tooltip');
  await expect(tooltip).toContainText(
    'Rank 1 — Party members gain 10% Maximum Health for 15 seconds',
  );
  await expect(tooltip).toContainText(
    'Rank 2 — Party members gain 20% Maximum Health for 15 seconds',
  );
  await tooltip.screenshot({ path: 'test-results/party-buff-duration-tooltip.png' });
  await expect(tooltip).not.toContainText('Manual cast only');
  await expect(slot).toHaveAttribute('data-auto-cast', 'false');
  expect(player.talentBuffIndicators?.maximumHealth).toBeUndefined();

  await slot.click({ button: 'right' });
  await expect(slot).toHaveAttribute('data-auto-cast', 'true');
  await expect(slot.getByRole('progressbar')).toBeVisible();
  expect(player.talentHealthBonus).toBeGreaterThan(0);
  await page.mouse.move(0, 0);
  await bar.screenshot({ path: 'test-results/party-buff-autocast.png' });
  await slot.click({ button: 'right' });
  await expect(slot).toHaveAttribute('data-auto-cast', 'false');
});
