import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { matchPlayerPalette } from './art/match-player-palette.mjs';
import { packClassModel } from './art/pack-class-model.mjs';

const sourceRoot = 'packages/client/art-sources/class-models';
const outputRoot = 'packages/client/public/assets/wardrobe-style';
const classes = ['warrior', 'ranger', 'mage', 'druid'];
// Match the established atlas metadata JSON indentation.
const metadataIndent = 2;
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const packedClasses = [];

  for (const name of classes) {
    const folder = `${sourceRoot}/${name}`;
    const model = JSON.parse(await readFile(`${folder}/frames.json`, 'utf8'));
    const poses = [
      model.portrait,
      ...Object.values(model.standing).flat(),
      ...Object.values(model.walk).flat(),
      ...Object.values(model.action).flat(),
    ];
    const sources = {};
    const filenames = new Set(
      poses.map(({ file }) => {
        return file;
      }),
    );

    for (const filename of filenames) {
      sources[filename] = (await readFile(`${folder}/${filename}`)).toString('base64');
    }

    const rendered = await page.evaluateHandle(packClassModel, { name, model, sources });
    try {
      const packed = await page.evaluate(matchPlayerPalette, rendered);
      packedClasses.push({ name, ...packed });
    } finally {
      await rendered.dispose();
    }
  }

  // Validate and render every class before writing any shipped asset.
  for (const { name, png, frames, portrait } of packedClasses) {
    await writeFile(`${outputRoot}/${name}-atlas.png`, Buffer.from(png, 'base64'));
    await writeFile(`${outputRoot}/${name}-portrait.png`, Buffer.from(portrait, 'base64'));
    await writeFile(
      `${outputRoot}/${name}-atlas.json`,
      JSON.stringify({ frames }, null, metadataIndent) + '\n',
    );
    console.log(`${name}: packed ${frames.length} poses and portrait`);
  }
} finally {
  await browser.close();
}
