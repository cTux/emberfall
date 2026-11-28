# Directional actors

The [approved Emberfall designs](https://chatgpt.com/space/page_f0264b5397d881918e4a1887554bebe8)
are preserved in `references/` with their native dimensions and source names in
[`approved-sources.json`](approved-sources.json). GPT-6 Astra agents used built-in
OpenAI ImageGen for the concept and motion art on November 28, 2026. The selected
motion sources and their prompts are in `motion/`. The collection follows the
[wardrobe artwork credits and license](../../public/assets/wardrobe-style/README.md).

[`pack-motion.py`](pack-motion.py) uses Pillow to extract alpha silhouettes,
register scale and ground anchors, and map every pose to a single 160-color
palette sampled from the actor's approved idle facings. The resulting PNGs are
512 × 1024. Their 128-pixel cells retain twice the client's 64-pixel logical
resolution. Marta uses her existing painted four-phase walk with the shared
palette. The approved designs and the source motion sheets remain unmodified.

| Rows | Poses                                                                                     |
| ---- | ----------------------------------------------------------------------------------------- |
| 0    | Idle                                                                                      |
| 1–4  | First contact, first passing pose, opposite contact, opposite passing pose                |
| 5–6  | Work or attack preparation and release, or forage and settle for critters                 |
| 7    | Defeat for combat actors, alternate idle for Marta, idle reserved for other noncombatants |

Columns run south, north, west, east. Grounded poses share the cell baseline.
The Bog Toad leaves the ground during the two airborne phases of its hop.
The drawing, lighting mask and hit flash all sample the current cell. The
gait advances in sequence when a chicken changes speed during a panic.

Rebuild the public atlases using `python packages/client/art-sources/directional-actors/pack-motion.py`
with Pillow 13. Run the desktop art and gameplay tests against a rebuilt client.
The artwork tests check all 18 sheets for populated cells, gutters, ground
bounds, distinct step silhouettes, and the shared palette. The front and rear
contact check catches repeated ground positions. Visual playback is required to
judge the order of limb contacts and the loop seam.
