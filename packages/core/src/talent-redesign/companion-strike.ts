import type { CombatCast } from './combat-cast.ts';
import type { Bear, Enemy } from '@emberfall/core/contracts';
import { hitEnemy } from '../combat/hit-enemy.ts';
import { partyTalentBuffs } from './party-talent-buffs.ts';
import { SUMMON_TUNING } from './summon-tuning.ts';

export function companionStrike(cast: CombatCast, companion: Bear, target: Enemy, scale: number) {
  const species = companion.species ?? 'bear';
  const reference =
    species === 'boar' || species === 'elemental' ? SUMMON_TUNING[species].power : 1;
  const power =
    (cast.stats.power - partyTalentBuffs.value(cast.player, 'power', cast.now, cast.scene)) *
      reference +
    partyTalentBuffs.value(companion, 'power', cast.now, cast.scene);
  const criticalChance =
    cast.stats.criticalChance -
    partyTalentBuffs.value(cast.player, 'criticalChance', cast.now, cast.scene) +
    partyTalentBuffs.value(companion, 'criticalChance', cast.now, cast.scene);
  const critical = cast.context.random() < criticalChance;
  hitEnemy(
    cast.scene,
    target,
    power * scale * (critical ? cast.stats.criticalMultiplier : 1),
    cast.player,
    cast.now,
    undefined,
    species === 'elemental' ? 'fire' : 'physical',
    critical,
    cast.node.name,
    cast.stats,
    cast.context,
  );
}
