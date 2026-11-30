import type { Bear, Player, SceneState } from '@emberfall/core/contracts';
import type { CharacterStats } from '../content/rules.ts';
import { hitEnemy } from '../combat/hit-enemy.ts';
import { forestDistance } from '../scene.ts';
import type { Game } from '../talent-combat-game.ts';
import { combatMemory } from './combat-memory.ts';
import { partyTalentBuffs } from './party-talent-buffs.ts';
import { redesignRank } from './redesign-rank.ts';
import { summonMemory } from './summon-memory.ts';
import { SUMMON_TUNING } from './summon-tuning.ts';

// One pulse per second keeps sustained damage readable. The slow lingers across a few server ticks.
const AURA = {
  pulseMs: 1000,
  power: [0.4, 0.55, 0.7],
  slow: [0, 0.2, 0.3],
  lingerMs: 150,
} as const;

export function tickElementalAura(
  owner: Player,
  body: Bear,
  scene: SceneState,
  now: number,
  stats: CharacterStats,
  context: Game,
) {
  const state = summonMemory.get(body)!;
  const rank = redesignRank(owner, 'Ember Aura');
  const pulse = now - (state.lastAuraAt ?? -Infinity) >= AURA.pulseMs;

  if (!pulse && !rank) {
    return;
  }

  if (pulse) {
    state.lastAuraAt = now;
  }

  const power =
    stats.power -
    partyTalentBuffs.value(owner, 'power', now, scene) +
    partyTalentBuffs.value(body, 'power', now, scene);
  const damage = power * AURA.power[rank];

  for (const enemy of scene.enemies) {
    if (enemy.hitpoints <= 0 || forestDistance(enemy, body) > SUMMON_TUNING.elemental.auraRadius) {
      continue;
    }

    if (pulse) {
      hitEnemy(
        scene,
        enemy,
        damage,
        owner,
        now,
        undefined,
        'fire',
        false,
        body.name,
        stats,
        context,
      );
    }

    if (rank && enemy.hitpoints > 0 && enemy.kind !== 'boss') {
      combatMemory.slow(enemy, AURA.slow[rank], now + AURA.lingerMs);
    }
  }
}
