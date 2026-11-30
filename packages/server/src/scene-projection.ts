import type { SceneState } from '@emberfall/core/contracts';
import type { Scene } from './scenes.ts';

export function sceneState(scene?: Scene, viewerId?: string): SceneState | undefined {
  if (!scene) {
    return undefined;
  }

  const {
    id,
    type,
    difficulty,
    dimension,
    phase,
    ready,
    countdownAt,
    endsAt,
    enemies,
    damage,
    portals,
    sequence,
    nextSpawn,
    bossId,
    spawnCount,
    spawns,
    projectiles,
    drops,
    playerShots,
    explosions,
    pausedAt,
  } = scene;

  return {
    id,
    type,
    difficulty,
    dimension,
    phase,
    ready,
    countdownAt,
    endsAt,
    enemies,
    damage,
    portals,
    sequence,
    nextSpawn,
    bossId,
    spawnCount,
    spawns,
    projectiles,
    drops: drops?.filter(({ recipientId }) => {
      return recipientId === undefined || recipientId === viewerId;
    }),
    playerShots,
    explosions,
    pausedAt,
  };
}
