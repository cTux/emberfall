# nell motion provenance and QA

Built-in ImageGen. Original identity reference: ../references/nell.png (originally expanded/nell-final.png).

## nell-walk

Prompt: Create new transparent RGBA pixel-art 4-direction WALK animation sprite sheet matching attached Nell EXACT identity style palette anatomy: young auburn ponytail female ranger, olive short cape with gold leaf motifs, cream sleeves, brown leather outfit belt pouches boots, bow on back rolled map at hip. EXACT 4 columns x4 rows 16 full-body sprites, uniform square cells, generous fully transparent gutters no labels. EVERY row columns SOUTH front; NORTH full back face invisible; WEST strict nose-left profile; EAST strict nose-right profile. Four chronological rows: 1 CONTACT A near-camera leg forward/far back in profiles (left boot forward for front); 2 PASSING A lead leg planted under hip other knee traveling forward; 3 CONTACT B opposite foot forward (near-camera leg behind/far leads in profiles, right boot forward for front); 4 PASSING B opposite knee traveling forward. Smooth continuous leg cycle including row4->row1. MUST visibly reverse which leg overlaps in rows1 and3, and reverse arm swing; row2 and4 not duplicates. No feet teleport, body keeps same center and scale and each cell same foot baseline, tiny natural consistent head bob. Preserve bow/map equipment, exact reference pixel-painted warm outlines, no new equipment no backgrounds shadows or effects. Square large source sheet.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-d2be1e30-ac04-4408-8f8f-bd008c06377b.png

## nell-walk-retry

Prompt: Correct gait ONLY of attached Nell 4x4 transparent sprite sheet. Maintain EXACT identity, materials, equipment, palette, 4 cols S N W E and 4 rows. Existing row3 repeats same leading boot as row1 in SOUTH and profile views. Draw row3 with opposite boot forward: SOUTH viewer-right boot nearest and viewer-left boot trailing; NORTH viewer-left boot closest bottom and viewer-right boot raised/trailing. WEST row3 near visible leg extends BACK to right and far leg extends FORWARD left (far leg darker), EAST row3 near visible leg extends BACK left and far leg extends FORWARD right. Reverse arms on row3 too. Row2 and row4 are opposite passing poses with legs close under torso, alternate bent knees, not extended stride. Ensure smooth contact-pass-contact-pass loop with no hops. Eyes remain open all frames. Keep scale, cell centers and ground level stable; exact transparent alpha no floor/shadow/text.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-ca26ae86-ae4c-4898-80c6-8a94a211ff86.png

## nell-action

Prompt: Generate pixel-art game action animation sheet of Nell from attached identity reference. Exact same auburn ponytail, olive cape with gold leaves, cream sleeves brown leather clothes, pouches boots, bow stays strapped to back. Authentic cartographer work using map. EXACT uniform 4 columns x2 rows 8 separate full-body sprites. Columns EVERY row SOUTH front, NORTH full back face invisible, WEST strict nose-left profile, EAST strict nose-right profile. Row1 ready pose holding partly unrolled parchment map in both hands at waist, looking down. Row2 action pose opens map wider and points right index finger at route on parchment while left hand holds edge, head follows finger. Genuine different arm silhouette and map opening, not duplicate pose. Back view naturally occludes map center but visible parchment edges and outward arms show action. Equal scale stable planted boots and feet baseline per cell. Large wide sheet, generous truly transparent alpha gutters, NO UI no panels no text no ground no shadows. Preserve pixel-painted reference quality and warm palette.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-2d1a7e3e-f5da-4a3f-b4cc-45d52c92269a.png

## nell-west-repair

Prompt: Generate FOUR-frame side-view walking cycle for Nell, auburn ponytail ranger olive gold-leaf cape cream sleeves brown leather outfit boots bow on back map at hip, EXACT same identity and painted pixel style of attached reference. Use ONLY WEST side profile from reference: nose always points LEFT in ALL four cells. 2 columns x 2 rows, FOUR full bodies on true transparent alpha, equal cell size, same scale, stable hips and feet ground line. Frames spatially: upper-left 1 contact A; upper-right 2 passing A; lower-left 3 opposite contact B; lower-right 4 passing B. Near-camera boot has discreet brass buckle on outer ankle, far-camera boot plain/darker. This SAME anatomical buckled foot leads forward in frame1, planted near body in frame2, extends BACKWARD BEHIND hip in frame3 while plain far foot leads, then buckled knee bends forward passing in frame4. Frame3 MUST SHOW BUCKLED FOOT BEHIND BODY (RIGHT of hip), not another forward pose. Reverse free arm swing. Profiles never change facing. Compressed legs under hip in passing frames, fully extended opposing legs on contact frames. Genuinely alternating near/far feet not duplicated poses. No numbering text labels lines UI shadow floor. Preserve all equipment and palette and anatomy. Spacious alpha gutters. Smooth four-phase loop including 4->1.
Attached sheet is walk identity reference; use just closest west side pose as identity.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-8a6cb8fb-4245-4c5c-b4dc-ba9bab9dd04d.png

## nell-east-repair

Prompt: Generate FOUR-frame side-view walking cycle for Nell, auburn ponytail ranger olive gold-leaf cape cream sleeves brown leather outfit boots bow on back map at hip, EXACT same identity and painted pixel style of attached reference. Use ONLY EAST side profile from reference: nose always points RIGHT in ALL four cells. 2 columns x 2 rows, FOUR full bodies on true transparent alpha, equal cell size, same scale, stable hips and feet ground line. Frames spatially: upper-left 1 contact A; upper-right 2 passing A; lower-left 3 opposite contact B; lower-right 4 passing B. Near-camera boot has discreet brass buckle on outer ankle, far-camera boot plain/darker. This SAME anatomical buckled foot leads forward in frame1, planted near body in frame2, extends BACKWARD BEHIND hip in frame3 while plain far foot leads, then buckled knee bends forward passing in frame4. Frame3 MUST SHOW BUCKLED FOOT BEHIND BODY (LEFT of hip), not another forward pose. Reverse free arm swing. Profiles never change facing. Compressed legs under hip in passing frames, fully extended opposing legs on contact frames. Genuinely alternating near/far feet not duplicated poses. No numbering text labels lines UI shadow floor. Preserve all equipment and palette and anatomy. Spacious alpha gutters. Smooth four-phase loop including 4->1.
Attached sheet is walk identity reference; use just closest east side pose as identity.

Native source: E:/projects/.codex/generated_images/01a2241b-0c49-7b43-81ab-121fce4cb1bf/exec-a0d8439e-8588-42ea-a8dd-50d00da6a7cc.png

## QA

Walk 4x4 and action 4x2 columns S/N/W/E. Initial walk/retry sheets retain ambiguous duplicate side gait; do not use their W/E cells. Action has distinct authentic work poses and correct facings. Walk sources 1254x1254, action 1774x887, RGBA alpha 0..255. Normalize grid extraction.

Repairs are independent 2x2 row-major phases: contact A, passing A, contact B, passing B. Visual inspection verifies same facing all cells, buckled near boot forward at 1 and behind at 3, compressed opposite passing poses 2 and 4. Equipment retained. Oswin W/E and Nell W/E all have actual alternating buckled leg; no alternate cell order needed. Natural loop topology passes static pose review; runtime anchor/timing review remains required. Nell repair referenced own first generated walk sheet because test runner deleted original reference mid-task; identity preserved. No procedural drawing.
