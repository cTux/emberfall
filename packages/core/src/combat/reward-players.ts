import type { SceneState, Player } from '@emberfall/core/contracts';

export const rewardPlayers = new WeakMap<SceneState, { party: Player[]; scene: Player[] }>();
