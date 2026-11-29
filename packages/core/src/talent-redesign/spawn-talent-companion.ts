import type { Bear, Player } from '@emberfall/core/contracts';
import { SUMMON_TUNING } from './summon-tuning.ts';
import { partyTalentBuffs } from './party-talent-buffs.ts';

export function spawnTalentCompanion(player: Player, species: 'boar' | 'elemental' | 'imp'): Bear {
  const definition = SUMMON_TUNING[species];
  const health = partyTalentBuffs.unbuffedMaximum(player) * definition.hp;

  return {
    species,
    id: `${species}:${player.id}`,
    name: definition.name,
    x: player.x,
    y: player.y,
    hitpoints: health,
    maxHitpoints: health,
    range: definition.range,
    size: definition.size,
    returning: false,
  };
}
