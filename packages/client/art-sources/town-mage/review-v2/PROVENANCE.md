# Village art concept preview

Generated 2026-11-28 with the built-in ImageGen tool by the GPT-6 Astra art agent. The three selected originals were approved and supplied the shipped crops. The measurements below describe the design review.

Exact initial prompts and input paths are in `prompts.json`; the selected enchanting table uses the targeted edit in `enchanting-table-v2-prompt.txt`. Actual generation output dimensions and alpha bounds are recorded in `measurements.json`.

## Sources and selection

- `mage-tower.png`: untouched RGBA output copied from `E:/projects/.codex/generated_images/01a223c2-99eb-7200-9aa8-ac27986f7ceb/exec-0482c485-0c6a-4289-b35e-e4ad11893a46.png`. Shipped building atlas and Lodge were supplied as style references.
- `scroll-desk.png`: untouched RGBA output copied from `E:/projects/.codex/generated_images/01a223c2-99eb-7200-9aa8-ac27986f7ceb/exec-182ca34d-3de5-42d0-b83f-a118f1e0198f.png`. Shipped workstation atlas was supplied as reference.
- The first enchanting-table candidate was copied from `E:/projects/.codex/generated_images/01a223c2-99eb-7200-9aa8-ac27986f7ceb/exec-2496b0d7-b56e-4311-beb3-7f02e7e2d180.png`. Rejected for low bench-like 44 x 24 world silhouette.
- `enchanting-table.png`: selected second pass copied from `E:/projects/.codex/generated_images/01a223c2-99eb-7200-9aa8-ac27986f7ceb/exec-b44d684a-a09c-446e-81f9-d1f9e826fee0.png`. The first pass and workstation atlas were supplied as references. Legs are visibly longer and front silhouette reads as a worktable.

## Measurements and preview method

The generator included very low-alpha stray pixels beyond the real silhouettes. Raw originals remain unchanged. Comparison crops use the bounding box of alpha >= 64, retaining the original alpha within that crop. Nonzero bounds are also recorded for honest provenance. None of the sprites were stretched; preview sizes derive from width and original cropped aspect ratio, rounded to whole world pixels. `*-2x.png` are resized preview exports, not native generated resolution.

| Candidate           | Native RGBA source | Alpha >= 64 visible bounds (x0,y0,x1,y1) | Visible crop | World size | 2x preview export |
| ------------------- | ------------------ | ---------------------------------------- | ------------ | ---------- | ----------------- |
| Mage Tower          | 1122 x 1402        | 106,101,1018,1308                        | 912 x 1207   | 96 x 127   | 192 x 254         |
| Enchanting table v2 | 1402 x 1122        | 135,151,1268,968                         | 1133 x 817   | 44 x 32    | 88 x 64           |
| Scroll-writing desk | 1254 x 1254        | 167,285,1082,969                         | 915 x 684    | 44 x 33    | 88 x 66           |

Tower source door center is approximately x=555 (49% of source width), with visible doorstep contact near y=1308. No chimney is present. Foot/table ground contacts are bottom-center of the recorded visible boxes; gaps beneath both tables remain transparent.

## Visual inspection

Reviewed raw sources and the regenerated shared-ground comparison at 1x and 2x. Tower has a physically readable oak door, near-frontal facade, warm stone/timber and clay roof matching the reference family; its 127-unit height is close to Hall, much shorter than the rejected 199-unit tower. Tables have strong dark fronts, restrained props and clear gaps under square legs. The second enchanting pass improves worktable height while keeping its book and flat violet stone. Final table heights (32 and 33) remain slightly below the initial 34-41 target; this is shown accurately rather than distorted to fit. Tower is seven units taller than the initial 120-unit target. Raw low-alpha fringe needs deliberate cleanup before integration, and runtime highlight mask, in-village lighting and placement remain unverified.

The design review compared the sprites with the Hall, Lodge, Remedy table and Records desk at identical world scale and a 2x enlargement. See the [shipped crop notes](../../../public/assets/wardrobe-style/TOWN-MAGE-README.md#approved-northeast-tower-and-tables) for final packaging and the [gameplay capture](../../../../../docs/images/mage-tower-entrance.png) for the integrated layout.
