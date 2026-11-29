# Class walk source art

This records the previous character designs. The [current class models](../class-models/README.md) supersede these walk sources.

GPT-6 Astra generated these transparent originals with built-in OpenAI ImageGen on November 29, 2026. Each class used its existing Emberfall atlas as the character, palette, and equipment reference. The source files and exact prompts sit alongside their packaging inputs.

| Walk direction        | Generated originals and prompts                                                                                                                                | Packager input                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Warrior down and up   | [First pass](warrior-first-pass.png), [prompt](warrior-first-pass-prompt.txt), [revision](warrior-generated.png), [prompt](warrior-prompt.txt), both 1024×1536 | [1536×1536](warrior-packed.png) |
| Ranger up             | [First pass](ranger-first-pass.png), [prompt](ranger-first-pass-prompt.md), [revision](ranger-up-generated.png), [prompt](ranger-up-prompt.md), both 887×1774  | [1182×1774](ranger-packed.png)  |
| Ranger left and right | [Revision](ranger-sides-generated.png), [prompt](ranger-sides-prompt.md), 887×1774                                                                             | [1182×1774](ranger-packed.png)  |
| Druid right           | [Original](druid-generated.png), [prompt](druid-prompt.txt), 2172×724                                                                                          | [1024×1536](druid-packed.png)   |

The packaging inputs arrange four columns (down, up, left, right) and six rows in playback order:

- Warrior uses both generated columns, narrowed from 1024 to 880 pixels with nearest-neighbor sampling to match the standing silhouette and placed at x=72. The prior repair sheet's right half starts at x=1024 for scale calibration. The packager pulls the approved left and right walks from the earlier stride sheet.
- Ranger uses the first 296 pixels of the up revision at x=295 and the last 591 pixels of the sides revision at x=591. The approved down frames use their original source. Copies of the measured down frames at x=70, y=38 plus the corresponding row's start provide scale calibration. Alpha below 32 is cleared to remove gutter noise.
- Druid keeps the first three columns of the previous repair sheet. The right-facing strip splits into six 362 px cells. Each cell is cropped vertically from y=137 to y=553, resized to 210×241 with nearest-neighbor sampling, and placed at x=795, y=9 plus 256 pixels per row. Alpha below 32 is cleared before resizing.

At commit `24e72291`, `node scripts/package-player-art.mjs` applied the standing palette, anchored every frame, and exported 512×1280 atlases with 128 px cells. Pixel comparisons covered all 160 class atlas cells and confirmed 36 replacement walking cells across the three classes.

See [artwork credits](../../public/assets/wardrobe-style/README.md) and the [desktop movement comparison](../../../../docs/images/class-walk-comparison.gif).
