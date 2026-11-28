import type { VillageNpc } from '@emberfall/core/contracts';
import { directionalActorArt } from './directional-actor-art.ts';
import { ACTOR_ROWS } from './actor-rows.ts';
import { makeMask } from './lighting';
import { movementFacing } from './facing';
import { actorFrame } from './actor-frame.ts';
import { playerFrame } from './player-frame.ts';
import { characterImages } from './characters';
import { VILLAGE_DEFINITION } from '@emberfall/core/definitions/worlds/village';
import type { Scenery } from './village';

// Keep the native 64-pixel logical cells, 48-unit draw size, and existing work-cycle timing.
const NPC_POSES = {
  cell: 64,
  workCycleMs: 1600,
  windupMs: 650,
  drawnSize: 48,
  // Marta holds each of her two planted idle drawings long enough to read as breathing.
  idleFrameMs: 400,
};

const residentArt: Readonly<Partial<Record<string, HTMLImageElement>>> = {
  innkeeper: directionalActorArt('marta'),
  hallkeeper: directionalActorArt('oswin'),
  craftsman: directionalActorArt('bram'),
  lodgekeeper: directionalActorArt('nell'),
  mage: directionalActorArt('iona'),
};
const frames = new WeakMap<
  HTMLImageElement,
  Map<string, { sprite: HTMLCanvasElement; mask: HTMLCanvasElement }>
>();

/** Cache only the finite atlas cells; positions always come from server snapshots. */
export function npcScenery(npcs: VillageNpc[], now: number): Scenery[] {
  return npcs.flatMap((npc) => {
    const column = movementFacing(Math.cos(npc.angle), Math.sin(npc.angle), 0);
    const station = VILLAGE_DEFINITION.workstations.find((s) => {
      return s.id === npc.workstationId;
    });
    const resident = Object.hasOwn(residentArt, npc.id) ? residentArt[npc.id] : undefined;
    const image = resident ?? characterImages.ranger.walk;

    if (!image.naturalWidth) {
      return [];
    }

    const phase = Math.max(0, now - (npc.workStartedAt ?? now));
    const row = npc.moving
      ? (resident ? actorFrame : playerFrame)(now, true, true)
      : station
        ? phase % NPC_POSES.workCycleMs < NPC_POSES.windupMs
          ? ACTOR_ROWS.windup
          : ACTOR_ROWS.release
        : npc.id === 'innkeeper' && Math.floor(now / NPC_POSES.idleFrameMs) % 2
          ? ACTOR_ROWS.fallen
          : ACTOR_ROWS.idle;
    let atlas = frames.get(image);

    if (!atlas) {
      frames.set(image, (atlas = new Map()));
    }

    const key = `${column}:${row}`;
    let frame = atlas.get(key);

    if (!frame) {
      const sprite = document.createElement('canvas');
      const cell = NPC_POSES.cell * Number(image.dataset.artResolution ?? 1);
      sprite.width = sprite.height = cell;
      sprite
        .getContext('2d')!
        .drawImage(image, column * cell, row * cell, cell, cell, 0, 0, cell, cell);
      frame = { sprite, mask: makeMask(sprite) };
      atlas.set(key, frame);
    }

    return [
      {
        id: `npc:${npc.id}`,
        x: npc.x,
        y: npc.y,
        width: NPC_POSES.drawnSize,
        height: NPC_POSES.drawnSize,
        name: npc.name,
        npc,
        ...frame,
      },
    ];
  });
}
