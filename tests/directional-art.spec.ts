import { test, expect } from './fixtures';
import { starterEquipment } from '../packages/core/src/index.ts';

test('the village loads its dedicated residents and uses the directional bear portrait', async ({
  page,
  game,
}) => {
  const names = ['marta', 'bram', 'oswin', 'nell', 'iona', 'bear-cub'];
  const loads = names.map((name) => {
    return page.waitForResponse((response) => {
      return response.url().endsWith(`/directional/${name}.png`);
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: /^Join Playtest Default/ }).click();
  await expect(page.getByRole('button', { name: 'Leave world' })).toBeVisible();
  const scene = [...game.runtime.worlds.values()].find((world) => {
    return world.players.size;
  })!;
  const player = [...scene.players.values()][0];
  player.classId = 'druid';
  player.equipment = starterEquipment('druid');
  // The camera centers on the crossroads, in range of all four central residents.
  Object.assign(player, { x: 695, y: 375 });
  await expect(page.getByRole('img', { name: /Bear portrait/ })).toBeVisible();
  const responses = await Promise.all(loads);
  expect(
    responses.map((response) => {
      return response.status();
    }),
  ).toEqual(
    names.map(() => {
      return 200;
    }),
  );
  await expect(page.getByRole('img', { name: /Bear portrait/ })).toHaveCSS(
    'background-size',
    '400% 800%',
  );
  await page.screenshot({ path: 'test-results/directional-review/village-gameplay.png' });
});

test('directional resident and creature atlases have grounded steps and one shared color palette', async ({
  page,
}) => {
  await page.goto('/?art-gallery');
  const issues = await page.evaluate(
    async (names) => {
      // The runtime expects four directions, eight action rows and twice the logical 64px backing.
      const cell = 128;
      const directions = 4;
      const actions = 8;
      // The approved idle reference supplies this maximum number of colors per actor.
      const paletteSize = 160;
      // Frames are packed to a common baseline with two deliberate airborne toad poses.
      const ground = 119;
      // This rejects planted front and rear contacts that stay on nearly the same pixels.
      const minimumContactSeparation = 4;
      const alternatingGroundContacts = new Set([
        'marta',
        'bram',
        'oswin',
        'nell',
        'iona',
        'mireling',
        'moss-golem',
        'mire-matriarch',
        'dune-colossus',
        'sunstone-sovereign',
        'chicken',
      ]);
      const canvas = document.createElement('canvas');
      canvas.width = cell;
      canvas.height = cell;
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      const failures: string[] = [];

      for (const name of names) {
        const image = new Image();
        image.src = `/assets/wardrobe-style/directional/${name}.png`;
        await image.decode();

        if (image.width !== cell * directions || image.height !== cell * actions) {
          failures.push(`${name}: incorrect atlas dimensions`);
          continue;
        }

        const palette = new Set<number>();

        for (let direction = 0; direction < directions; direction++) {
          const steps = new Set<string>();
          const plantedContacts: number[] = [];

          for (let action = 0; action < actions; action++) {
            ctx.clearRect(0, 0, cell, cell);
            ctx.drawImage(image, direction * cell, action * cell, cell, cell, 0, 0, cell, cell);
            const pixels = ctx.getImageData(0, 0, cell, cell).data;
            let bottom = 0;
            let lowerSilhouette = '';

            for (let y = 0; y < cell; y++) {
              for (let x = 0; x < cell; x++) {
                const offset = (y * cell + x) * 4;
                const opaque = pixels[offset + 3] === 255;

                if (opaque) {
                  palette.add(
                    (pixels[offset] << 16) | (pixels[offset + 1] << 8) | pixels[offset + 2],
                  );
                  bottom = y;

                  if (!x || x === cell - 1 || !y || y === cell - 1) {
                    failures.push(
                      `${name}: direction ${direction} pose ${action} clips at the cell edge`,
                    );
                  }
                }

                if (y > cell / 2) {
                  lowerSilhouette += opaque ? '1' : '0';
                }
              }
            }

            if (!bottom || bottom > 120) {
              failures.push(
                `${name}: direction ${direction} pose ${action} has an invalid ground anchor`,
              );
            }

            if (action >= 1 && action <= 4) {
              steps.add(lowerSilhouette);

              if ((name !== 'bog-toad' || action === 1 || action === 4) && bottom !== ground) {
                failures.push(
                  `${name}: direction ${direction} step ${action} shifts the ground anchor`,
                );
              }
            }

            if (
              (action === 1 || action === 3) &&
              direction < 2 &&
              alternatingGroundContacts.has(name)
            ) {
              let contactX = 0;
              let groundPixels = 0;

              for (let x = 0; x < cell; x++) {
                if (pixels[(ground * cell + x) * 4 + 3] === 255) {
                  contactX += x;
                  groundPixels++;
                }
              }

              plantedContacts.push(contactX / groundPixels);
            }
          }

          if (steps.size !== 4) {
            failures.push(`${name}: direction ${direction} repeats a step silhouette`);
          }

          if (
            plantedContacts.length &&
            Math.abs(plantedContacts[0] - plantedContacts[1]) < minimumContactSeparation
          ) {
            failures.push(`${name}: direction ${direction} repeats the planted contact`);
          }
        }

        if (palette.size > paletteSize) {
          failures.push(`${name}: ${palette.size} colors across directions and poses`);
        }
      }

      return failures;
    },
    [
      'marta',
      'bram',
      'oswin',
      'nell',
      'iona',
      'mireling',
      'bog-toad',
      'moss-golem',
      'mire-matriarch',
      'scarab',
      'sand-wisp',
      'dune-colossus',
      'sunstone-sovereign',
      'boar',
      'cat',
      'chicken',
      'raccoon',
      'bear-cub',
    ],
  );
  expect(issues).toEqual([]);
});
