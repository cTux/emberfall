import {
  ARENA,
  createTrainingScene,
  equipTalent,
  learnTalent,
  starterEquipment,
  talentNodeId,
  TRAINING_ZONES,
} from '../packages/core/src/index.ts';
import { test, expect } from './fixtures.ts';

test.use({ graphicsPreset: 'Low' });

for (const scene of ['forest', 'training'] as const) {
  test(`Imp, Fire Elemental, Boar and Bear render in ${scene}`, async ({ page, game }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        'emberfall-new.preferences',
        JSON.stringify({ hideHealthBarsInTown: false }),
      );
      const upload = Reflect.get(WebGL2RenderingContext.prototype, 'texImage2D');
      WebGL2RenderingContext.prototype.texImage2D = function (...args: unknown[]) {
        Reflect.apply(upload, this, args);
        const source = args.at(-1);

        if (!(source instanceof HTMLImageElement) || !(this.canvas instanceof HTMLCanvasElement)) {
          return;
        }

        const atlas =
          /\/(?:talents\/redesign\/(imp|elemental|boar)|directional\/(bear-cub))\.png$/.exec(
            source.src,
          );

        if (atlas) {
          this.canvas.setAttribute(`data-companion-${atlas[1] ?? atlas[2]}`, 'uploaded');
        }
      };
    });
    await page.goto('/');
    await page.getByLabel('Your adventurer name').fill('Companion Handler');
    await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
    await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
    const world = [...game.runtime.worlds.values()].find((entry) => {
      return entry.players.size === 1;
    })!;
    const player = [...world.players.values()][0];
    const training = TRAINING_ZONES[0];

    if (scene === 'forest') {
      game.runtime.parties(world).run(player).scene = {
        ...createTrainingScene(Date.now()),
        id: 'companions-forest',
        electorate: '',
        training: false,
        enemies: [],
        nextSpawn: Infinity,
      };
      player.scene = 'forest';
    } else {
      player.x = training.x;
      player.y = training.y;
    }

    Object.assign(player, {
      classId: 'mage',
      level: 20,
      equipment: starterEquipment('mage'),
      talents: {},
      talentSlots: [null, null, null, null],
      autoAttack: false,
    });
    const summon = talentNodeId('mage', 3, 1);
    learnTalent(player, talentNodeId('mage', 3, 0));
    learnTalent(player, summon);
    learnTalent(player, summon);
    equipTalent(player, 0, summon);

    const canvas = page.locator('canvas[data-renderer]');
    await expect(canvas).toHaveAttribute('data-companion-elemental', 'uploaded');
    const slot = page.getByRole('button', { name: 'Choose ability for slot 1: Summon Imp' });
    await slot.hover();
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toContainText('Summons a ranged Imp for 14 seconds');
    await expect(tooltip).toContainText('The Imp lasts 20 seconds');
    await page.mouse.move(780, 480);
    await page.keyboard.press('Digit1');
    await expect
      .poll(() => {
        return player.imp?.species;
      })
      .toBe('imp');
    expect(player.bear?.species).toBe('elemental');

    if (scene === 'training') {
      // Put the ranged Imp across the village seam, still within range of the dummy.
      const imp = player.imp!;
      imp.x = ARENA.width - 55;
      imp.y = training.y + 60;

      await expect
        .poll(async () => {
          // At the default desktop viewport the wrapped Imp is below and left of the Mage.
          const png = (
            await page.screenshot({ clip: { x: 480, y: 520, width: 140, height: 120 } })
          ).toString('base64');

          return page.evaluate(async (png) => {
            const image = new Image();
            image.src = `data:image/png;base64,${png}`;
            await image.decode();
            const capture = document.createElement('canvas');
            capture.width = image.width;
            capture.height = image.height;
            const context = capture.getContext('2d')!;
            context.drawImage(image, 0, 0);
            const pixels = context.getImageData(0, 0, capture.width, capture.height).data;

            return pixels.some((red, index) => {
              return (
                index % 4 === 0 &&
                red === 134 &&
                pixels[index + 1] === 217 &&
                pixels[index + 2] === 162
              );
            });
          }, png);
        })
        .toBe(true);
    } else {
      player.imp!.x = player.x + 40;
    }

    await expect(canvas).toHaveAttribute('data-companion-imp', 'uploaded');
    await page.screenshot({ path: `test-results/companions-${scene}.png` });

    Object.assign(player, {
      classId: 'ranger',
      equipment: starterEquipment('ranger'),
      bear: undefined,
    });
    learnTalent(player, talentNodeId('ranger', 3, 0));
    await expect(canvas).toHaveAttribute('data-companion-boar', 'uploaded');

    Object.assign(player, {
      classId: 'druid',
      equipment: starterEquipment('druid'),
      bear: undefined,
    });
    await expect(canvas).toHaveAttribute('data-companion-bear-cub', 'uploaded');
  });
}
