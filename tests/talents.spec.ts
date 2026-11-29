import { test, expect } from './fixtures';
import {
  TRAINING_ZONES,
  CLASS_IDS,
  TALENT_TREE,
  TALENT_COLUMNS,
  starterEquipment,
  learnTalent,
  equipTalent,
  talentNodeId,
} from '../packages/core/src/index.ts';

import './talents-healing.cases.ts';
import './talents-window.cases.ts';
test('trained Boar follows in the village and Stout Frame changes its appearance', async ({
  page,
  game,
}) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Boar Handler');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size === 1;
  })!;
  const player = [...world.players.values()][0];
  Object.assign(player, {
    classId: 'ranger',
    level: 20,
    equipment: starterEquipment('ranger'),
    talents: {},
    talentSlots: [null, null, null, null],
    autoAttack: false,
  });
  learnTalent(player, talentNodeId('ranger', 3, 0));
  await expect
    .poll(() => {
      return player.bear?.species;
    })
    .toBe('boar');
  await expect(page.getByLabel('Boar portrait')).toBeVisible();
  const body = player.bear!;
  const base = body.size!;
  learnTalent(player, talentNodeId('ranger', 3, 4));
  await expect
    .poll(() => {
      return player.bear?.renderSize;
    })
    .toBe(base * 1.1);
  expect(player.bear?.size).toBe(base);
  await page.screenshot({ path: 'test-results/talent-redesign-boar.png' });
});

test('all class columns, generated icons and confirmed cast effects render in the game', async ({
  page,
  game,
}) => {
  await page.goto('/');
  await page.getByLabel('Your adventurer name').fill('Talent artwork');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  const world = [...game.runtime.worlds.values()].find((entry) => {
    return entry.players.size;
  })!;
  const player = [...world.players.values()][0];

  for (const classId of CLASS_IDS) {
    Object.assign(player, {
      classId,
      level: 20,
      talents: {},
      talentSlots: [null, null, null, null],
      talentVersion: 3,
      equipment: starterEquipment(classId),
      x: TRAINING_ZONES[0].x,
      y: TRAINING_ZONES[0].y - 15,
    });

    for (const node of TALENT_TREE.filter((node) => {
      return node.classId === classId && node.kind === 'ability';
    })) {
      learnTalent(player, node.id);
    }

    await page.getByRole('button', { name: 'Talents' }).click();
    const tree = page.getByRole('region', { name: 'Talents', exact: true });

    for (const column of TALENT_COLUMNS[classId]) {
      await expect(tree.getByText(column, { exact: true })).toBeVisible();
    }

    await expect(tree.locator('[data-talent-node]')).toHaveCount(40);

    for (const node of TALENT_TREE.filter((node) => {
      return node.classId === classId;
    })) {
      const icon = tree.locator(`[data-talent-node="${node.id}"] > div`).first();
      await expect(icon).toHaveCSS('outline-style', node.kind === 'ability' ? 'solid' : 'none');
    }

    // Forty authored icons use five columns and eight rows of uniform frames.
    const lastIcon = tree.locator(`[data-talent-node="v3:${classId}:3:9"] span[aria-hidden]`);
    const size = await lastIcon.evaluate((element) => {
      return getComputedStyle(element).backgroundSize;
    });
    expect(Number.parseFloat(size.split(' ')[1])).toBe(800);
    await page.mouse.move(0, 0);
    await page.screenshot({ path: `test-results/talents-${classId}.png` });
    await page.keyboard.press('n');

    if (classId === 'ranger') {
      learnTalent(player, talentNodeId('ranger', 3, 0));
      await expect
        .poll(() => {
          return player.bear?.species;
        })
        .toBe('boar');
    }

    for (let column = 0; column < 4; column++) {
      const node = TALENT_TREE.find((node) => {
        return node.classId === classId && node.column === column && node.row === 1;
      })!;

      if (classId === 'druid' && column === 2) {
        player.hitpoints = player.maxHitpoints * 0.75;
      }

      equipTalent(player, 0, node.id);
      player.talentCooldowns = {};
      await expect(
        page.getByRole('button', { name: `Choose ability for slot 1: ${node.name}` }),
      ).toBeVisible();
      await page.mouse.move(780, 480);
      const before = world.training?.sequence ?? 0;
      await page.keyboard.press('1');
      await expect
        .poll(() => {
          return world.training?.explosions?.some((effect) => {
            return (
              effect.id > before && effect.talentClass === classId && effect.talentColumn === column
            );
          });
        })
        .toBe(true);
      await page.screenshot({ path: `test-results/talent-cast-${classId}-${column}.png` });
    }
  }
});
