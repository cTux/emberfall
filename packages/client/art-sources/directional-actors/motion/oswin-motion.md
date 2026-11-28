# oswin motion provenance and QA

Built-in ImageGen. Original identity reference: ../references/oswin.png (originally expanded/oswin-final.png).

## oswin-walk

Prompt: Create a new transparent RGBA pixel-art game animation sheet for Oswin using attached reference solely for EXACT identity/style/materials. Elderly balding gray-haired mustached round bespectacled male clerk, olive waistcoat brass buttons, cream sleeves, brown pants and boots, brown ledger under arm. EXACT 4 columns x 4 rows, 16 separate full-body sprites on equal cells, generous fully transparent gutters, no labels no lines no background no shadows. Columns EVERY row: 1 SOUTH front face toward viewer, 2 NORTH full back face invisible, 3 WEST strict left profile nose left, 4 EAST strict right profile nose right. Rows are four genuinely DIFFERENT walking animation phases: row1 contact A left boot leading/right trailing; row2 passing A right knee moving past planted left leg; row3 opposite contact B right boot leading/left trailing; row4 passing B left knee moving past planted right leg. Profile boots must visibly alternate in rows 1 vs3 and 2 vs4, not copied poses. Alternate opposing arm swing (book arm stays holding ledger). Keep identity, palette, anatomy and pixel density unchanged, all sprites equal scale, same ground baseline per cell; natural tiny walk bob only. Square canvas 1536x1536 with uniform 384px cells. Painted pixel-art as reference, not realistic or vector.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-631aacba-5029-45c5-8adc-af89c2f9e088.png

## oswin-walk-retry

Prompt: Edit attached Oswin 4x4 walk sprite sheet. Preserve exact 4 columns SOUTH NORTH WEST EAST, 4 rows, identity, same scale/palette/transparent gutters. Critical correction ONLY gait: WEST and EAST currently repeat near-identical leg and arm positions in row1 and row3, row2 and row4. Change row3 to opposite-leg contact: the near-camera leg now swings BEHIND the body while far-camera leg leads, and reverse free arm swing. Change row4 to opposite-leg passing: near leg planted vertical, far knee bends forward, reversed arm swing. Row1 near leg forward/far back, row2 near knee passing far planted. ALL directions must cycle contact A, passing A, opposite contact B, passing B, then smoothly back to A. No skipping or backward jump in leg trajectory. Keep cell feet baseline fixed, tiny consistent head bob. Every row unique. Actual transparent RGBA background, no shadow.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-f38240c2-933d-470e-b59b-a805dc55fc88.png

## oswin-action

Prompt: Create transparent RGBA pixel-art game sprite sheet of Oswin EXACTLY matching attached reference identity/materials/palette/anatomy. Elderly balding gray-haired mustached clerk, round glasses, olive brass-button waistcoat, cream shirt, brown trousers/boots, leather ledger. EXACT 4 columns x 2 rows, 8 full-body separate figures in equal cells with generous transparent gutters. Columns BOTH rows SOUTH front, NORTH full back no visible face, WEST nose pointing left strict profile, EAST nose pointing right strict profile. Row1 standing checking an OPEN ledger, eyes lowered reading, both hands support book. Row2 visibly DIFFERENT actual writing in open ledger, book supported left hand, right hand raised with quill touching page; head tilted toward page. In back view arms/book/quill may be occluded naturally but right writing elbow silhouette distinguishable. Preserve equal height, stable planted boots/ground baseline across rows, no walking. No UI, text, frames, shadows, floor, backdrop. Only sprites on actual alpha. Wide canvas, 4x2 uniform grid.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-582a8b1d-5684-4782-b66e-c5a10ec9d36c.png

## oswin-west-repair

Prompt: Generate FOUR-frame side-view walking cycle for Oswin, elderly balding grey haired moustached clerk with glasses olive waistcoat cream sleeves brown pants boots, ledger held securely, EXACT same identity and painted pixel style of attached reference. Use ONLY WEST side profile from reference: nose always points LEFT in ALL four cells. 2 columns x 2 rows, FOUR full bodies on true transparent alpha, equal cell size, same scale, stable hips and feet ground line. Frames spatially: upper-left 1 contact A; upper-right 2 passing A; lower-left 3 opposite contact B; lower-right 4 passing B. Near-camera boot has discreet brass buckle on outer ankle, far-camera boot plain/darker. This SAME anatomical buckled foot leads forward in frame1, planted near body in frame2, extends BACKWARD BEHIND hip in frame3 while plain far foot leads, then buckled knee bends forward passing in frame4. Frame3 MUST SHOW BUCKLED FOOT BEHIND BODY (RIGHT of hip), not another forward pose. Reverse free arm swing. Profiles never change facing. Compressed legs under hip in passing frames, fully extended opposing legs on contact frames. Genuinely alternating near/far feet not duplicated poses. No numbering text labels lines UI shadow floor. Preserve all equipment and palette and anatomy. Spacious alpha gutters. Smooth four-phase loop including 4->1.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-bee04548-f0c5-4874-98f8-52c9c3ab04a4.png

## oswin-east-repair

Prompt: Generate FOUR-frame side-view walking cycle for Oswin, elderly balding grey haired moustached clerk with glasses olive waistcoat cream sleeves brown pants boots, ledger held securely, EXACT same identity and painted pixel style of attached reference. Use ONLY EAST side profile from reference: nose always points RIGHT in ALL four cells. 2 columns x 2 rows, FOUR full bodies on true transparent alpha, equal cell size, same scale, stable hips and feet ground line. Frames spatially: upper-left 1 contact A; upper-right 2 passing A; lower-left 3 opposite contact B; lower-right 4 passing B. Near-camera boot has discreet brass buckle on outer ankle, far-camera boot plain/darker. This SAME anatomical buckled foot leads forward in frame1, planted near body in frame2, extends BACKWARD BEHIND hip in frame3 while plain far foot leads, then buckled knee bends forward passing in frame4. Frame3 MUST SHOW BUCKLED FOOT BEHIND BODY (LEFT of hip), not another forward pose. Reverse free arm swing. Profiles never change facing. Compressed legs under hip in passing frames, fully extended opposing legs on contact frames. Genuinely alternating near/far feet not duplicated poses. No numbering text labels lines UI shadow floor. Preserve all equipment and palette and anatomy. Spacious alpha gutters. Smooth four-phase loop including 4->1.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-42271016-2713-4b1f-881c-9cedf0f3ec85.png

## QA

Walk 4x4 and action 4x2 columns S/N/W/E. Initial walk/retry sheets retain ambiguous duplicate side gait; do not use their W/E cells. Action has distinct authentic work poses and correct facings. Walk sources 1254x1254, action 1774x887, RGBA alpha 0..255. Normalize grid extraction.

Repairs are independent 2x2 row-major phases: contact A, passing A, contact B, passing B. Visual inspection verifies same facing all cells, buckled near boot forward at 1 and behind at 3, compressed opposite passing poses 2 and 4. Equipment retained. Oswin W/E and Nell W/E all have actual alternating buckled leg; no alternate cell order needed. Natural loop topology passes static pose review; runtime anchor/timing review remains required. Nell repair referenced own first generated walk sheet because test runner deleted original reference mid-task; identity preserved. No procedural drawing.
