---
name: emberfall-village-art
description: Design, generate, and size Emberfall village buildings and workstation sprites against shipped reference art. Use for new or replacement structures and work props. Excludes character sprites, inventory icons, layout-only changes, and routine art pipeline fixes.
---

# Emberfall village art

1. Inspect the shipped examples relevant to the brief. Use [the village style and size reference](references/village-style.md) to pick a building and a workstation family. Include actual reference images in the generation call and name what each reference establishes. Use the current asset as a comparison when the player requests a replacement.
2. Specify the shape, camera, materials, visible game dimensions, and ground anchor before generation. Author a large transparent RGBA original with room around the silhouette. Use one complete object per source. Keep the footprint readable at gameplay size and reserve animation, world lighting, and cast shadows for the renderer.
3. Delegate sprite generation and provenance to GPT-6 Astra using built-in ImageGen, as described in [Emberfall client guidance](../emberfall-new-client/SKILL.md). Give the generating agent the exact references and approved size envelope.
4. Measure alpha-visible bounds, preserve aspect ratio, and compare at actual world scale against the closest existing sprites on a shared ground line. Review the camera, door and leg scale, readable work surfaces, alpha edges, and runtime mask. Record actual source, visible and export sizes and retain the original with its prompt and provenance.
5. When asked for concepts, show named previews at full size and alongside shipped sprites at game size. For integrated art, follow [artwork delivery](../../../docs/development/artwork.md#artwork-delivery), update production resize bounds, and inspect the real desktop village including the interaction highlight when applicable.
