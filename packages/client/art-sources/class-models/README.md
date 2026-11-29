# Player class artwork

The regenerated [Warrior](warrior/README.md), [Ranger](ranger/README.md),
[Mage](mage/README.md), and [Druid](druid/README.md) use the approved class
turnarounds. GPT-6 Astra generated the retained transparent sources with
built-in OpenAI ImageGen on November 29–30, 2026. Each class folder records
the original dimensions, exact prompts, and measured source rectangles.

Run `node scripts/package-player-art.mjs` from the repository root with
Playwright Chromium installed. The packager writes four 512×1280, 2× sprite
atlases and four 96×96 portraits. The atlas order is down, up, left, right.
Row 0 stands, rows 1–4 and 8–9 walk in order, and rows 5–7 show windup, release,
and collapse. Portraits use crops from the down-facing standing art.

Each pose manifest selects the authored crop, draw scale, and optional body
center. All poses use the established foot anchor. Low-alpha image residue is
cleared, and walking colors are matched to the standing palette for that facing.
The Ranger's two rear bow actions use a reflected crop to correct the source
sheet's swapped bow and quiver sides. The Mage's right-facing art uses the
corrected foreground staff arm.

See the [desktop client capture](../../../../docs/specs/graphics/artwork.md#graphics-05--wardrobe-style-art-in-the-new-client)
and [existing asset credits](../../public/assets/wardrobe-style/README.md).
