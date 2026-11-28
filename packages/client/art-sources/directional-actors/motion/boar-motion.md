# boar motion source

Generated with built-in ImageGen. Identity reference: boar-final.png from original expanded audit. Native selected output copied without resizing. No runtime changes.

## Layout and QA

Walk is 4 columns x 4 rows, action 4 columns x 2 rows. Columns S/N/W/E. Walk rows alternate contact/passing leg poses; action rows sniff/forage then rest/sleep. Native walk 1206 x 1305; action 1774 x 887; RGBA alpha range 0..255. Generated columns are unequal widths; downstream packing must use individual bounds. Fine leg identity at 24px needs actual animation review; not gameplay verified.

Visual inspection: all cells present, visible leg changes, forage head lowering and belly-rest poses. No clipping or missing directions.

## Exact walk prompt

Use case: stylized-concept. Production pixel-art sprite animation sheet for a cooperative fantasy browser game. Input reference is identity/style reference only, not a layout template. Preserve pixel edges, fur palette and anatomy. Actual transparent background, no ground shadow, no labels or grid lines. Equal-sized cells with generous empty transparent gutters, consistent character scale and centered registration. Render large native source, designed to remain legible at 24px. Same rust-brown stocky wild boar, spiky mane, curled tail, ivory tusks, dark hooves. Exactly 4 columns and 4 rows, 16 sprites. Every row columns left to right: SOUTH/front, NORTH/rear, WEST/left profile, EAST/right profile. Each COLUMN is four successive walk-cycle phases: row 1 left foreleg + right hindleg extended contact; row 2 those legs pass beneath body while opposite feet support; row 3 right foreleg + left hindleg extended contact; row 4 opposite passing pose. Clearly change individual leg poses, lifted feet and alternating silhouette. Do not make four standing duplicates or rotate directions between rows.

## Exact action prompt

Use case: stylized-concept. Production pixel-art sprite animation sheet for a cooperative fantasy browser game. Input reference is identity/style reference only, not a layout template. Preserve pixel edges, fur palette and anatomy. Actual transparent background, no ground shadow, no labels or grid lines. Equal-sized cells with generous empty transparent gutters, consistent character scale and centered registration. Render large native source, designed to remain legible at 24px. Same rust-brown stocky wild boar, spiky mane, curled tail, ivory tusks, dark hooves. Exactly 4 columns and 2 rows, 8 sprites. Both rows columns left to right: SOUTH/front, NORTH/rear, WEST/left profile, EAST/right profile. Row 1: foraging/sniffing ground, head down and nose reaching, legs planted. Row 2: settling to sleep, body low with legs tucked, head lowered and eyes closed; boar resting on belly or cat curled comfortably, preserve requested facing. Strong pose difference from row 1.
