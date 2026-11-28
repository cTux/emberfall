# Town mage, tower, and scroll artwork

## Approved northeast tower and tables

The current tower, enchanting table, and scroll desk use the second generation
pass. The selected [originals, prompts, and measurements](../../../art-sources/town-mage/review-v2/PROVENANCE.md)
record the built-in ImageGen outputs from GPT-6 Astra and the existing village
building and workstation references.

The public PNGs crop those originals to their alpha-64 comparison bounds.
Packaging sets alpha below 32 to zero to remove transparent fringe from shadow and
interaction masks. The crop retains the original raster dimensions and aspect ratio.
Vite derives the smaller production PNGs from these high-resolution files.

| Runtime asset            | Shipped source PNG | Visible world box, rounded |
| ------------------------ | ------------------ | -------------------------- |
| `mage-tower.png`         | 912 × 1207         | 96 × 127                   |
| `enchanting-station.png` | 1133 × 817         | 44 × 32                    |
| `scroll-desk.png`        | 915 × 684          | 44 × 33                    |

The [village gameplay capture](../../../../../docs/images/mage-tower-entrance.png)
shows the assembled area at its approved location.

## Initial generation

Generated on 2026-11-28 with the built-in OpenAI imagegen tool by the delegated
GPT-6 Astra (`gpt-6-astra`) agent. Existing `innkeeper-walk.png`,
`building-storehouse.png`, and the collection artwork were visually inspected as
style references. The idle generation additionally used the generated walking
sheet as an image reference. No external artwork was directly composited.

These assets follow the collection's CC BY-SA 3.0 distribution and retained LPC
notices in [README.md](README.md), `LPC-CREDITS.txt`, and `LPC-LICENSE.txt`.

The village now uses the existing Mage class atlas for Iona. The generated
character sheets and their packed copies are archived with the original sources.

## Layout and source preservation

| Asset              | Original size | Packed source size |
| ------------------ | ------------- | ------------------ |
| town-mage          | 2172 x 724    | 512 x 128          |
| town-mage-walk     | 1254 x 1254   | 512 x 512          |
| mage-tower         | 1086 x 1448   | 613 x 1386         |
| enchanting-station | 1254 x 1254   | 866 x 978          |
| scroll-desk        | 1254 x 1254   | 899 x 880          |
| power-scroll       | 1254 x 1254   | 898 x 962          |

Unmodified originals are retained in `packages/client/art-sources/town-mage/`. The exact generated file
identifiers, crop rectangles, dimensions, and NPC packing scales are recorded in
[mage-sources/packaging.json](../../../art-sources/town-mage/packaging.json). Requested source sizes
were larger than some delivered images; the table records actual dimensions.

NPC sheets have 128 x 128 cells, common bottom-center anchor `(64, 120)`,
maximum visible height 100 pixels, and eight transparent rows below the feet.
Idle is one row of neutral, breathing, blink, neutral poses, all front-facing.
Walking columns are down, up, left, right; rows are contact, passing, opposite
contact, opposite passing. Match the innkeeper loader's 4-column, 4-row walking
layout. Preserve tower aspect ratio; its silhouette is deliberately tall.

Mechanical Pillow packaging trimmed alpha bounds above 30 while preserving
original alpha inside each crop. NPC poses were packed at one common scale per
sheet with nearest-neighbor sampling. Object exports only trim transparent
margins; their production reduction belongs to the Vite image pipeline.

## Generation prompts

All prompts requested actual transparent alpha, isolated complete subjects,
no checkerboard, text, labels, floor, scenery, or cast shadow. Art direction:
warm hand-painted pixel clusters, dark brown outlines, walnut/ochre/cream and
restrained purple palette, dimensional material shading, slightly overhead
frontal orthographic RPG view.

- **Mage walking:** Kindly older town mage with short silver beard, purple cap,
  short purple tunic with muted gold trim, brown belt, dark trousers, and two
  clearly visible boots. Empty hands. Exactly four columns and four rows, columns
  down/up/left/right, rows left-leading contact, right-leg passing,
  right-leading contact, left-leg passing. Both legs alternate supporting and
  leading. Consistent identity, clothing, scale; generous transparent gutters.
  Requested 2048 x 2048 source.
- **Mage idle:** Use the generated walking sheet as character/style reference.
  Four full-body sprites in one horizontal row, all down/front. Neutral planted
  boots, tiny breathing, eyes-closed blink, neutral. Same clothing, proportions,
  body scale and foot baseline. Empty hands at sides, no walking. Requested
  2048 x 512 source.
- **Tower:** Cozy cylindrical three-storey warm grey stone mage tower, purple
  shingle conical roof, gold finial, amber arched windows, oak arched door at
  bottom center, purple banner with simple gold star. Full building isolated,
  centered, readable coherent silhouette. Requested 1536 x 2048 source.
- **Enchanting station:** Sturdy small walnut table with carved legs, purple
  cloth with gold border, open cream parchment spellbook flat on tabletop, and
  small violet crystal in brass at rear corner. All legs visible. No floating
  effects. Requested 1536 x 1536 source.
- **Scroll desk:** Modest walnut table with two rolled parchments, an unfurled
  cream scroll with purple arcane marks, brass inkpot with white quill, and small
  purple wax seal. Plain wood, no cloth, book, crystal, or chair. Requested
  1536 x 1536 source.
- **Power scroll:** Partly unfurled cream parchment, curled top and bottom edges
  on gold wooden rollers, bold purple lightning symbol and tiny purple ribbon.
  Strong silhouette readable at 36 pixels. No frame, background panel, hands,
  words, or extra items. Requested 1024 x 1024 source.

## Verification

Visually inspected every generated source and both packaged NPC sheets. Verified
RGBA output and zero-alpha corners in every original. The mage has readable
boots beneath the short tunic, four intended directions, separate contact and
bent-knee passing poses, and a distinct closed-eye idle frame. All cells retain
transparent gutters and stable scale/foot anchoring. Small contact-sheet
previews confirm distinct object silhouettes and scroll lightning symbol.
Actual client animation loops, scene placement, production size, and interaction
verification belong to the integrating task; this is artwork verification only.

![Concept art preview, not a gameplay capture](../../../../../docs/images/mage-art-preview.png)
