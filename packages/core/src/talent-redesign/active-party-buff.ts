import { MILLISECONDS_PER_SECOND, type Player, type SceneState } from '@emberfall/core/contracts';
import { partyTalentBuffs, type PartyTalentBuffRank } from './party-talent-buffs.ts';
import { talentVisual } from '../talents/talent-visual.ts';
import { combatMemory } from './combat-memory.ts';
import { partyTalentBuffNames } from './party-talent-buff-names.ts';
import { forestDistance } from '../forest-distance.ts';
import { PARTY_TALENT_BUFF_SECONDS } from './party-talent-buff-seconds.ts';

// Quick Signals can spend one critical hit during the standard 15-second Precision Call.
const PRECISION_WINDOW_MS = PARTY_TALENT_BUFF_SECONDS * MILLISECONDS_PER_SECOND;

export function activePartyBuff(
  scene: SceneState,
  caster: Player,
  name: string,
  column: number,
  rank: PartyTalentBuffRank,
  players: Player[],
  now: number,
) {
  const kind = partyTalentBuffNames.get(name);

  if (!kind) {
    return false;
  }

  partyTalentBuffs.cast(caster, players, scene, kind, rank, now, forestDistance);

  if (kind === 'criticalChance') {
    combatMemory.set(scene, caster, 'precision-window', {
      value: 1,
      remaining: 1,
      until: now + PRECISION_WINDOW_MS,
    });
  }

  talentVisual(scene, caster, column, caster, now, undefined, name === 'Precision Call');

  return true;
}
