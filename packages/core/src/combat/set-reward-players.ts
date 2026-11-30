import { rewardPlayers } from './reward-players.ts';
import type { SceneState, Player } from '@emberfall/core/contracts';

export function setRewardPlayers(scene: SceneState, party: Player[], participants = party) {
  rewardPlayers.set(scene, { party, scene: participants });
}
