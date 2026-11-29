import { TALENT_VERSION } from '../talent-version.ts';
import type { Enemy, Player, SceneState } from '@emberfall/core/contracts';
import { combatMemory } from './combat-memory.ts';
import { redesignRank } from './redesign-rank.ts';

// Base attacks build short windows independently of talent casts and equipment attack copies.
const WEAPON = {
  followThrough: [0.1, 0.2],
  battleRhythm: [0.1, 0.2],
  steadyRhythm: [0.1, 0.15],
  predatoryBond: [0.15, 0.25],
  huntingGround: [0.1, 0.18],
  rhythmHits: 2,
  firstSecondaryTarget: 2,
  rhythmMs: 5000,
  callSpeed: [0.06, 0.1],
  callSpeedMs: 2000,
} as const;

type Swing = {
  scene: SceneState;
  at: number;
  targets: Set<Enemy>;
  rhythm: number;
  attacks: number;
};
const swings = new WeakMap<Player, Swing>();

export function redesignWeaponEffect(
  scene: SceneState,
  owner: Player,
  enemy: Enemy,
  now: number,
  critical: boolean,
  companion: boolean,
  copy: boolean,
) {
  if (owner.talentVersion !== TALENT_VERSION || copy) {
    return 1;
  }

  if (companion && owner.classId === 'druid') {
    const bond = redesignRank(owner, 'Predatory Bond');
    const ground = redesignRank(owner, 'Hunting Ground');
    const active = enemy.challengedBy === owner.bear?.id && (enemy.challengedUntil ?? 0) > now;
    const source = `${owner.id}:shared-prey`;
    const maul = combatMemory.consume(scene, enemy, source, now);
    const taunt = active && ground && !combatMemory.consume(scene, owner, 'ground-used', now);

    if (taunt) {
      combatMemory.set(scene, owner, 'ground-used', {
        value: 1,
        until: enemy.challengedUntil!,
        remaining: Infinity,
      });
    }

    return (
      1 +
      (bond ? WEAPON.predatoryBond[bond - 1] : 0) +
      (taunt ? WEAPON.huntingGround[ground - 1] : 0) +
      maul
    );
  }

  if (companion || (owner.classId !== 'warrior' && owner.classId !== 'ranger')) {
    return 1;
  }

  const previous = swings.get(owner);
  const warrior = owner.classId === 'warrior';
  const at = owner.attackAt ?? now;
  const sameScene = previous?.scene === scene;
  const fresh = !sameScene || previous.at !== at;
  const swing = fresh
    ? {
        scene,
        at,
        targets: new Set<Enemy>(),
        rhythm: 0,
        attacks: sameScene ? previous.attacks + 1 : 1,
      }
    : previous;
  swings.set(owner, swing);
  swing.targets.add(enemy);

  if (warrior) {
    const rhythm = redesignRank(owner, 'Battle Rhythm');
    const follow = redesignRank(owner, 'Follow Through');

    if (fresh && rhythm && swing.attacks % WEAPON.rhythmHits === 0) {
      combatMemory.set(scene, owner, `${owner.id}:battle-rhythm`, {
        remaining: 1,
        until: now + WEAPON.rhythmMs,
        value: WEAPON.battleRhythm[rhythm - 1],
      });
    }

    const momentum = combatMemory.consume(scene, owner, `${owner.id}:killing-momentum`, now);
    const counter = combatMemory.consume(scene, enemy, `${owner.id}:covering-counter`, now);
    const cleave =
      swing.targets.size === WEAPON.firstSecondaryTarget && follow
        ? WEAPON.followThrough[follow - 1]
        : 0;

    return 1 + momentum + counter + cleave;
  }

  const steady = redesignRank(owner, 'Steady Rhythm');

  if (fresh && steady && swing.attacks > 1 && swing.attacks % (WEAPON.rhythmHits + 1) === 0) {
    swing.rhythm = WEAPON.steadyRhythm[steady - 1];
  }

  const countershot = combatMemory.consume(scene, owner, 'countershot', now);
  const signals = redesignRank(owner, 'Quick Signals');
  const precision = combatMemory.get(scene, owner, 'precision-window', now);

  if (critical && signals && precision) {
    combatMemory.consume(scene, owner, 'precision-window', now);
    combatMemory.speed(scene, owner, WEAPON.callSpeed[signals - 1], now + WEAPON.callSpeedMs);
  }

  return 1 + swing.rhythm + countershot;
}
