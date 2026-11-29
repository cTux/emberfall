# Talent redesign artwork

The built-in OpenAI ImageGen tool generated the new class icon motifs,
Boar, Fire Elemental, Imp, and cast effects on November 29, 2026, in Codex.
The exact prompts are in [prompts.json](prompts.json); the selected source IDs
and source and packed dimensions are in [dimensions.json](dimensions.json).
The original PNGs are retained here. Existing Emberfall icon cells reused in
the new atlases retain the [original talent artwork credits](../../public/assets/talents/README.md).

The four icon atlases are packed in five columns and eight rows. Each
128-pixel square corresponds to a talent in branch-major order. Existing
tiles use their previously measured frame boundaries. The new tiles are
cropped from the generated four-column source grids with nearest-neighbor
sampling. Existing icons were reused by exact talent name. The production
Vite image plugin resizes these atlases to 104 pixels per icon.

The companion sheets contain four directions, down, up, left and right.
The four 128-pixel rows are idle, movement, windup and release for Fire
Elemental and Imp. Boar uses idle, movement, bash and fallen frames.
Each foreground was cropped within its authored source cell, scaled to
fit a margin and aligned to the bottom of the destination cell.
The cast sheet has four rows ordered Warrior, Ranger, Mage and Druid,
with four frames per effect. Each frame is centered in a 256-pixel cell.
The final generated Boar and cast sheets use the built-in background
extraction pass. The status icons are 32-pixel crops from the corresponding
generated icons. No external stock art or uncredited third-party art was added.
