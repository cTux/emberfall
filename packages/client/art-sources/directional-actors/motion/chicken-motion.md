# chicken motion generation

Built-in ImageGen; native output preserved without repainting or resizing. Reference was the expanded chicken-final.png directional identity sheet. Recovered from original generated outputs after temporary preview cleanup.

Native dimensions verified: walk 1254 x 1254; action 1774 x 887. Both RGBA with alpha range 0..255. Equal-grid boundaries are fractional: round boundaries when extracting.

## Exact walk prompt

Use case: stylized-concept. Create a production pixel-art WALK sprite sheet of exactly the cream chicken in the reference image, preserving its red comb and wattle, gold beak and two gold feet, cream fan tail, rounded proportions and dark brown outline. Transparent RGBA background. EXACTLY 16 sprites in uniform 4 columns x 4 rows, each centered in its own equal cell with generous transparent gutters, no lines or labels. Columns left to right SOUTH front, NORTH back, WEST profile facing left, EAST profile facing right. Rows are sequential physically different gait poses: 1 left foot extended contacting ground and right foot trailing; 2 left supporting foot beneath body and right lifted bent knee passing forward; 3 right foot extended contacting ground and left foot trailing; 4 right supporting foot beneath body and left lifted bent knee passing forward. Show clear changes in foot position and bent knees in all four rows, not repeated idle poses or whole-body translations. Consistent scale, anatomy, markings and tail identity across all 16. Feather wings stay folded, small natural body bob. Elevated RPG camera matching reference. Readable silhouettes at 24px sprite height. No ground shadows, scenery, text, grids, props or extra animals. Square canvas.

## Exact action prompt

Use case: stylized-concept. Create a pixel-art ACTION sprite sheet of exactly the cream chicken in the reference image. Preserve cream plumage, red comb and wattle, golden beak and feet, cream fan tail, rounded proportions, dark brown outlines and pixel-art RPG style. Transparent RGBA. EXACTLY 8 sprites in equal 4 columns x 2 rows. Columns left to right SOUTH front, NORTH back, WEST left profile, EAST right profile. Row 1 active PECKING at the ground: bent legs, body pitched forward and neck stretched down so beak nearly touches ground. Row 2 SLEEPING: chicken settled low, legs tucked fully under body, closed eyes where visible, head tucked toward shoulder, same cream fan tail. Distinct physical postures in each row, not standing idles. Stable anatomy and color markings, no extra legs or wings, one tail per chicken. Each sprite centered inside equal cell with generous transparent gutters and consistent scale. Readable at 24px height. No text, grids, scenery, shadows, food, props or extra creatures. Landscape canvas.

## Layout and visual QA

- Walk: 4 columns x 4 rows; columns south, north, west, east. Sixteen complete separated figures. Different foot contacts and bent passing limbs present; generated gait attempts are not mechanically validated timing.
- Action: 4 columns x 2 rows, same directions. First row pecking with beak lowered; second row settled sleeping with tucked legs and closed visible eyes.
- Reference identity, palette, outlines and tail type preserved. No obvious extra limbs or duplicate tails; back-facing heads omit facial features.
- Transparent spacing visually inspected. Some scale/anchor variation: extraction should normalize anchors for smooth loops.
- Native sheet visual inspection passed; parent pipeline owns actual 24px rendering and animation validation. No gameplay runtime claim.
- No critical visual defect requiring retry was found.

## Original output filenames

- Walk: exec-ad0e9816-74fe-4291-a899-2188fe9aac2b.png
- Action: exec-65d53194-f617-4df4-98d6-1c7f121d7e94.png
