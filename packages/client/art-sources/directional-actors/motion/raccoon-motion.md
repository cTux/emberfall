# raccoon motion generation

Built-in ImageGen; native output preserved without repainting or resizing. Reference was the expanded raccoon-final.png directional identity sheet. Recovered from original generated outputs after temporary preview cleanup.

Native dimensions verified: walk 1254 x 1254; action 1774 x 887. Both RGBA with alpha range 0..255. Equal-grid boundaries are fractional: round boundaries when extracting.

## Exact walk prompt

Use case: stylized-concept. Create a production pixel-art WALK sprite sheet of exactly the raccoon in the reference image. Preserve its warm brown-gray fur, black eye mask, cream brows muzzle and ear rims, four dark paws, one bushy upright curved tail with alternating dark charcoal and brown rings and a charcoal tip. EXACTLY 16 sprites in uniform 4 columns x 4 rows. Columns left to right SOUTH front, NORTH back, WEST profile facing left, EAST profile facing right. Rows sequential gait phases: 1 left forepaw and right hindpaw reaching forward contacting ground, opposite pair trailing; 2 supporting paws beneath torso while opposite paws lift bent and pass forward; 3 right forepaw and left hindpaw contacting forward, opposite pair trailing; 4 other support/passing stance with different bent limbs. Anatomically real quadruped walk, four legs only, visible limb articulation rather than copied idle poses or shifting entire image. Same tail base attachment at rump, curved ringed tail identity and markings in every frame. Match reference pixel-art RPG camera, dark outlines, chunky silhouettes readable at 24px. Transparent RGBA canvas. Each sprite centered within equal cell with wide empty gutters; consistent scale. No ground shadow, scenery, props, labels, text or grid. Square canvas.

## Exact action prompt

Use case: stylized-concept. Create a pixel-art ACTION sprite sheet of exactly the raccoon in the reference image. Preserve warm brown-gray fur, black eye mask, cream brows muzzle ear rims, four dark paws and exactly one bushy curved ringed tail with alternating charcoal and brown rings and charcoal tip. EXACTLY 8 sprites in equal 4 columns x 2 rows. Columns left to right SOUTH front, NORTH back, WEST left profile, EAST right profile. Row 1 FORAGING: crouch forward head lowered nose near ground, one front paw reaching to investigate ground, weight on other three paws; keep visible nose near floor. Row 2 SLEEPING: curled low body on ground, paws tucked, eyes closed where visible, head resting down and its ONE attached ringed tail curled alongside body. Preserve same tail rings and tail identity, do not create a second tail. Real physical action silhouettes clearly distinct from reference standing. Match reference chunky pixel-art RPG style and elevated camera. Readable at 24px sprite height. Consistent scale, centered equal cells, wide transparent gutters, actual transparent RGBA background. No props, ground shadows, food, extra creatures, text, labels or grid. Landscape canvas.

## Layout and visual QA

- Walk: 4 columns x 4 rows; columns south, north, west, east. Sixteen complete separated figures. Different foot contacts and bent passing limbs present; generated gait attempts are not mechanically validated timing.
- Action: 4 columns x 2 rows, same directions. First row foraging with lowered nose and reaching forepaw; second row curled sleeping with tucked paws and closed visible eyes.
- Reference identity, palette, outlines and tail type preserved. No obvious extra limbs or duplicate tails; back-facing heads omit facial features.
- Transparent spacing visually inspected. Some scale/anchor variation: extraction should normalize anchors for smooth loops.
- Native sheet visual inspection passed; parent pipeline owns actual 24px rendering and animation validation. No gameplay runtime claim.
- No critical visual defect requiring retry was found.

## Original output filenames

- Walk: exec-09d89cb9-9ce0-4d4e-bcd8-ab7f33775688.png
- Action: exec-81463939-988a-47b5-840c-2315dcc840dc.png
