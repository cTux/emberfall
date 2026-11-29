import type { Debuff, DebuffKind, Enemy, Player, SceneState } from '@emberfall/core/contracts';
import { redesignRank } from './redesign-rank.ts';
import { combatMemory } from './combat-memory.ts';
import { forestDistance } from '../scene.ts';
import { applyTalentAilment } from '../apply-talent-ailment.ts';

// These procs reward ownership without triggering new attack or splash chains.
const AILMENT = {
  bleedChance: [0.2, 0.35],
  poisonChance: [0.12, 0.2],
  burnChance: [0.1, 0.18],
  deepCuts: [0.15, 0.25],
  deepCutsThreshold: 5,
  deepCutsMs: 6000,
  spreadRange: 75,
  spreadProtectionMs: 5000,
} as const;

class RedesignAilmentEffect {
  chance(owner: Player, kind: DebuffKind) {
    const rank = redesignRank(
      owner,
      kind === 'bleed' ? 'Open Wounds' : kind === 'poison' ? 'Toxic Tips' : 'Kindling',
    );

    if (!rank) {
      return 0;
    }

    if (kind === 'bleed') {
      return AILMENT.bleedChance[rank - 1];
    }

    return kind === 'poison'
      ? AILMENT.poisonChance[rank - 1]
      : kind === 'burn'
        ? AILMENT.burnChance[rank - 1]
        : 0;
  }

  tick(scene: SceneState, owner: Player, enemy: Enemy, entry: Debuff, now: number) {
    const mark = `${owner.id}:${entry.kind}-tick`;
    const first = `${owner.id}:${entry.kind}-first-tick`;
    let bonus =
      combatMemory.consume(scene, enemy, mark, now) +
      combatMemory.consume(scene, enemy, first, now);
    const deep = entry.kind === 'bleed' ? redesignRank(owner, 'Deep Cuts') : 0;
    const key = `${owner.id}:deep-cuts`;

    if (
      deep &&
      entry.stacks >= AILMENT.deepCutsThreshold &&
      !combatMemory.get(scene, enemy, key, now)
    ) {
      combatMemory.set(scene, enemy, key, {
        until: now + AILMENT.deepCutsMs,
        value: 1,
        remaining: 1,
      });
      bonus += AILMENT.deepCuts[deep - 1];
    }

    return 1 + bonus;
  }

  spread(scene: SceneState, owner: Player, dead: Enemy, entry: Debuff, now: number) {
    const kind = entry.kind;
    const rank =
      kind === 'poison'
        ? redesignRank(owner, 'Plague Carrier')
        : kind === 'burn'
          ? redesignRank(owner, 'Ashes to Ashes')
          : 0;
    const key = `${owner.id}:${kind}-spread-blocked`;

    if (!rank || combatMemory.get(scene, dead, key, now)) {
      return;
    }

    const targets = scene.enemies
      .filter((enemy) => {
        return enemy.hitpoints > 0 && forestDistance(dead, enemy) <= AILMENT.spreadRange;
      })
      .sort((left, right) => {
        return forestDistance(dead, left) - forestDistance(dead, right) || left.id - right.id;
      });

    for (const enemy of targets.slice(0, kind === 'poison' ? rank : 1)) {
      applyTalentAilment(enemy, owner, kind, kind === 'poison' ? 1 : rank, now);
      combatMemory.set(scene, enemy, key, {
        until: now + AILMENT.spreadProtectionMs,
        value: 1,
        remaining: 1,
      });
    }
  }
}

export const redesignAilmentEffect = new RedesignAilmentEffect();
