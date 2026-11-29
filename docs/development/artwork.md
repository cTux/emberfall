# Artwork delivery

[Back to Development and verification](../development.md).

## Artwork delivery

Run `node scripts/package-player-art.mjs` to rebuild the four class atlases and
portraits from the [class art manifests](../../packages/client/art-sources/class-models/README.md).
Each manifest records the selected source crop and draw scale for every pose.
`scripts/art/pack-class-model.mjs` packs the existing renderer's row order and foot
anchor. `match-player-palette.mjs` matches walking colors to the standing palette.
Keep authored handedness and measure altered crops against the existing atlas
layout before writing production copies.

Apply the item/entity artwork rule in [AGENTS.md](../../AGENTS.md) when adding or
changing game content. Use the existing art as a style reference and the
[client skill](../../.agents/skills/emberfall-new-client/SKILL.md) for generation
ownership. Save the selected generated asset in the client asset collection,
retain transparency where required, and record its prompt, tool, generating
agent/model, date, source/export dimensions and any mechanical packaging alongside
the asset. Keep the collection's attribution and license notices.

Generate large source images with enough detail for clean cropping and future
exports. Preserve those originals and their provenance. Resize production copies
through the client's Vite image plugins to the largest actual render use, with
the existing 2x backing detail where required. Include transparent gutters,
trimmed visible-frame bounds, atlas layouts and terrain overlap when deriving
the size; a sheet's outer dimensions alone do not establish sufficient detail.
Register new oversized artwork in
[`asset-render-sizes.ts`](../../packages/client/asset-render-sizes.ts) and update
the bound when a larger consumer is added. Keep alpha, source-coordinate crops
and progressive PNG encoding, and leave already-small art at its existing size.
Verify the built production copies at game size, including relevant atlas
frames, masks and repeating seams; development serves the large originals.
See [build assets](build-assets.md#render-sized-production-copies) for the pipeline.

Wire the dedicated artwork into every affected presentation, including inventory
and trading for items. Inspect the generated image and verify it at its actual
display size in the client. Completion requires the asset, provenance and working
consumer together; a gameplay-only implementation with placeholder art is unfinished.

## Directional sprite palettes

Use one shared color palette for each sprite across every angle, side, and
animation frame. Establish the palette from the approved reference before
generation. Keep each recurring material or feature on the same base colors and
shade ramp as the sprite turns, and use shades from that ramp to show lighting
and form. When replacing individual frames, match the approved frames' palette.
Compare all directions side by side before shipping and correct any color drift.
