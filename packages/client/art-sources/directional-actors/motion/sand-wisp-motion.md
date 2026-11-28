# sand-wisp motion source

Built-in ImageGen, transparent_background=true. Approved reference: sand-wisp-final.png. Native original PNGs copied without image modifications. Recovered after scratch output cleanup.

## Layout QA

Walk: 1254x1254 RGBA, 4 columns x 4 rows, columns SOUTH/NORTH/WEST/EAST. Action: 1448x1086 RGBA, 4 columns x 3 rows, same directions; rows anticipation, release, defeat. All requested frames visually inspected; distinct scuttle/hover frames and collapsed/dissipated defeat silhouettes. Palette and identity retained. Walk nominal grid boundaries are fractional; downstream segmentation should account for this. This is source art review, not verified in-game animation.

Walk retried once for bottom margin; action retried once for fringe. Near-transparent red RGB fringe is exaggerated by the viewer: 95,780 red-dominant walk pixels and 38,913 action pixels have alpha greater than zero, but none has alpha above 10/255. Raw alpha preserved; check target-background compositing.

## Exact walk prompt

Generate a native high-resolution transparent sprite sheet using the provided approved sand-wisp identity reference. EXACT 4 columns x 4 rows, 16 complete separated sprites, precise equal cells on square canvas. Columns in EVERY row SOUTH front, NORTH rear with no eyes, WEST left profile, EAST right profile. Rows are four distinct phases of a fluid hovering curl loop: high hover curls winding left; center hover curls opening; low hover curls winding right; center hover opposite curls opening. Preserve golden sand flame spirit, bright turquoise eyes, grainy painted pixel sprite shading, long flame tuft, two curled arms, tapered swirling tail, exact reference palette and face. Keep same size and anchor within cells with only slight deliberate hover bob; clearly animate arm and tail curls, not duplicate static poses. Isolated true alpha background with generous empty gutters. No floor, shadows, text, drawn grid, decorations.

## Exact action prompt

Generate a native high-resolution transparent sprite sheet using the provided approved sand-wisp identity reference. EXACT 4 columns x 3 rows, 12 complete separated sprites, precise equal cells on landscape 4:3 canvas. Columns in EVERY row SOUTH front, NORTH rear with no eyes, WEST left profile, EAST right profile. Row 1 ATTACK ANTICIPATION: body compresses, both sand curls pulled back and tightly wound. Row 2 ATTACK RELEASE: body stretches in facing direction, arms thrust outward into sweeping sand curls, turquoise eyes bright. Row 3 DEFEATED: conspicuously dissipated spirit reduced to a low scattered golden sand swirl and loose granular wisps; eyes extinguished; no intact standing body. Preserve golden sand flame spirit, turquoise eyes, grainy painted pixel sprite shading, long flame tuft and curled arms, exact reference palette and identity in alive frames. Same character scale and anchor within cells. Isolated true alpha background with generous empty gutters. No floor, shadows, text, drawn grid, decorations.

## Exact walk retry prompt

Generate a native high-resolution transparent sprite sheet using the provided approved sand-wisp identity reference. EXACT 4 columns x 4 rows, 16 complete separated sprites, precise equal cells on square canvas. Columns in EVERY row SOUTH front, NORTH rear with no eyes, WEST left profile, EAST right profile. Rows are four distinct phases of a fluid hovering curl loop: high hover curls winding left; center hover curls opening; low hover curls winding right; center hover opposite curls opening. Preserve golden sand flame spirit, bright turquoise eyes, grainy painted pixel sprite shading, long flame tuft, two curled arms, tapered swirling tail, exact reference palette and face. Keep same size and anchor within cells with only slight deliberate hover bob; clearly animate arm and tail curls, not duplicate static poses. Isolated true alpha background with generous empty gutters. No floor, shadows, text, drawn grid, decorations. CRITICAL LAYOUT CORRECTION: each sprite must occupy only the central 65 percent of its cell height and width. Leave at least 15 percent transparent padding at every edge of every cell, especially above top row and below bottom row. No sand wisps or particles outside its own silhouette. Four rows must fit entirely with broad outer gutters. Keep all 16 sprites the same scale. No colored fringe, no glow outside silhouette.

## Exact action retry prompt

Generate a native high-resolution transparent sprite sheet using the provided approved sand-wisp identity reference. EXACT 4 columns x 3 rows, 12 complete separated sprites, precise equal cells on landscape 4:3 canvas. Columns in EVERY row SOUTH front, NORTH rear with no eyes, WEST left profile, EAST right profile. Row 1 ATTACK ANTICIPATION: body compresses, both sand curls pulled back and tightly wound. Row 2 ATTACK RELEASE: body stretches in facing direction, arms thrust outward into sweeping sand curls, turquoise eyes bright. Row 3 DEFEATED: conspicuously dissipated spirit reduced to a low scattered golden sand swirl and loose granular wisps; eyes extinguished; no intact standing body. Preserve golden sand flame spirit, turquoise eyes, grainy painted pixel sprite shading, long flame tuft and curled arms, exact reference palette and identity in alive frames. Same character scale and anchor within cells. Isolated true alpha background with generous empty gutters. No floor, shadows, text, drawn grid, decorations. CRITICAL: there must be absolutely NO red, orange-red, pink or yellow halo surrounding sprites. Do not copy the reference edge fringe. Every background pixel must be fully transparent RGBA alpha zero. Sand particles must be tan and gold only, contained safely within each cell. Clean hard cutout edges instead of glow.

## Selected original files

E:\projects\.codex\generated_images\01a2241b-6148-7270-8e50-6472d27968af\exec-7e4b6690-5578-4785-9977-39ad3fa67eab.png

E:\projects\.codex\generated_images\01a2241b-6148-7270-8e50-6472d27968af\exec-c4cb95e2-bf8e-4321-8eac-953f6cea8a4b.png
