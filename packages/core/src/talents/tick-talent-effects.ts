import { scheduled } from './scheduled-definition.ts';
import { generations } from './generations.ts';
import type { SceneState, Player } from '@emberfall/core/contracts';
import { talentRank } from '../talent-tree.ts';
import { battlefieldControl } from '../talent-redesign/battlefield-control.ts';
import { partyTalentBuffs } from '../talent-redesign/party-talent-buffs.ts';
import { tickRedesignFields } from '../talent-redesign/tick-redesign-fields.ts';

export function tickTalentEffects(scene: SceneState, players: Player[], now: number) {
  if (scene.pausedAt !== undefined || scene.phase !== 'active') {
    return;
  }

  const entries = scheduled.get(scene) ?? [];
  battlefieldControl.tick(scene, players, now);
  tickRedesignFields(scene, players, now);

  for (const player of players) {
    partyTalentBuffs.reconcileHealth(player, now, scene);
  }

  scheduled.set(
    scene,
    entries.filter((entry) => {
      if (
        entry.generation !== (generations.get(entry.owner) ?? 0) ||
        entry.owner.hitpoints <= 0 ||
        !players.includes(entry.owner) ||
        entry.classId !== (entry.owner.classId ?? 'warrior') ||
        !talentRank(entry.owner, entry.nodeId)
      ) {
        return false;
      }

      while (entry.at <= now && entry.at <= entry.until) {
        entry.run(entry.at, players);
        entry.at += entry.interval;
      }

      return entry.at <= entry.until;
    }),
  );
}
