# Village buildings and work props

## Buildings

Use the [native Inn, Hall, and Workshop atlas](../../../../packages/client/public/assets/wardrobe-style/buildings.png) as the primary camera/material reference, plus the [Storehouse](../../../../packages/client/public/assets/wardrobe-style/building-storehouse.png) or [Lodge](../../../../packages/client/public/assets/wardrobe-style/building-lodge.png) as needed. The approved family shows a broad front facade, vertical uprights, a nearly horizontal foundation, a moderate view of the roof, and slight side depth. Use warm dark-brown edges with upper-left surface light, blocked grey foundation stones, ivory plaster, dark oak beams, large red clay, moss-green, or straw roof clusters, and a few legible shutters or fittings. Reuse the material grammar and door scale when inventing a new silhouette.

| Shipped sprite        | Native crop or standalone source | World box | Identity cue                                                  |
| --------------------- | -------------------------------- | --------- | ------------------------------------------------------------- |
| Inn                   | 638 × 652 crop                   | 128 × 131 | Tiled gable, blue shutters, flower box and barrels            |
| Hall                  | 661 × 674 crop                   | 128 × 131 | Stone lower storey, large timber gable, teal banner           |
| Workshop              | 689 × 605 crop                   | 128 × 112 | Low straw roof, climbing foliage and firewood                 |
| Storehouse            | 768 × 656 source                 | 128 × 109 | Wide closed timber doors, plain gable and crates              |
| Lodge                 | 762 × 768 source                 | 96 × 97   | Moss roof, antlers and timber cabin entrance                  |
| Existing Mage’s Tower | 613 × 1386 trim                  | 88 × 199  | Three-storey round tower, purple cone and repeated lit arches |

The first five building boxes span height-to-width ratios of about 0.85–1.02. The existing tower is an outlier at 2.26. For a replacement that still reads as a tower, use a broad square or gently octagonal base and start around **96 × 120 world units**. A single short upper chamber and one accent window can distinguish it while keeping the visual weight close to the Lodge and Hall. Render the new sprite at its intended width and derive height from the source aspect ratio. Measure visible alpha and document the bottom-center contact line, the door’s horizontal coordinate, and any chimney mouth. The world supplies cast shadows and smoke.

## Workstations

Use [workstations.png](../../../../packages/client/public/assets/wardrobe-style/workstations.png), an ordered 4 × 2 atlas with 128px cells. The renderer packs at 2× and draws each full cell in a 48 × 48 world-unit square. The visible figures inside are smaller. These approximate dimensions use shipped alpha trims and the shared packing scale. Standalone mage props currently fill their full 48-unit width.

| Shipped prop                | Visible width × height in world units | Main cue                                                   |
| --------------------------- | ------------------------------------- | ---------------------------------------------------------- |
| Cooking pot                 | 41 × 42                               | Three-leg timber frame, dark pot, stone fire ring          |
| Brewing kettle              | 30 × 46                               | Copper neck, dark barrel hoops                             |
| Remedy table                | 44 × 34                               | Low oak worktop, bottles, mortar, broad simple feet        |
| Records desk                | 41 × 41                               | Squared oak, stepped drawers, book and upright quill       |
| Smithing anvil              | 39 × 39                               | Dark iron profile above a short barrel base                |
| Smelting furnace            | 41 × 43                               | Dense stone profile around one warm fire opening           |
| Archery target              | 33 × 41                               | Straw disc and plain support legs                          |
| Leather rack                | 44 × 41                               | Simple wood frame and broad tan hide                       |
| Existing enchanting station | 48 × 54                               | Tall turned legs, purple-gold cloth, open book and crystal |
| Existing scroll desk        | 48 × 47                               | Tall legs, near-overhead writing surface and large page    |

For compact tables, use the remedy table and records desk as primary references. Keep a modest view of the worktop, a strong front apron or drawers, heavy short legs, visible gaps beneath, restrained dark honey oak, and a nearly level floor line. Aim for **40–44 × 34–41 visible world units**. Distinguish each job with one or two readable tabletop shapes. An open grimoire and a small inset stone are enough for enchanting. A shallow shelf of rolls, a narrow parchment strip, and an inkpot read as scroll writing. Keep cloth, metal trim, filigree, and magic light subordinate to the silhouette.

## Preview and handoff

- Ask for true alpha, an isolated full object, no ground tile or baked cast shadow, sufficient transparent margins, and crisp painted pixel clusters without artificial pixelation or dense tiny ornament.
- Use a shared green or actual terrain background for the review sheet. Draw every preview and comparison at the same world-unit scale and bottom align them. Show render-size and a modest magnification. An enlarged source alone hides proportion and legibility problems.
- Measure the visible silhouette separately from the source canvas. Existing building crops use alpha 32. If a generated PNG contains a wide translucent fringe, inspect it over light and dark backgrounds and choose the threshold that captures the solid object. Record the raw alpha bounds, chosen threshold, and final ground line. Preserve clear gaps under legs and check flags and quills for clipping.
- Record native and export dimensions honestly. Keep the high-resolution source. Recalculate Vite image bounds from the new visible world dimensions and source crop, with 2× backing for village scenery. Runtime atlas and placement verification use [the production sizing table](../../../../packages/client/image-render-bounds.ts) and [desktop building checks](../../../../tests/buildings.spec.ts).
