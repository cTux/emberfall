import type { Enemy, Player, SceneState } from '@emberfall/core/contracts';
import { control } from '../talents/control.ts';
import type { PartyTalentBuffRank } from './party-talent-buffs.ts';

// First playtest: building ten stacks buys a short opening followed by a shared recovery window.
const FROST = {
  stacks: 10,
  stackDurationMs: 5000,
  freezeDurationMs: [1000, 2000],
  immunityMs: 6000,
  eliteDurationFactor: 0.5,
} as const;

type Chill = { count: number; expiresAt: number };
type Freeze = { ownerId: string; endsAt: number; immuneUntil: number };

class FrostControl {
  readonly #chill = new WeakMap<Enemy, Map<string, Chill>>();
  readonly #freeze = new WeakMap<Enemy, Freeze>();

  stacks(enemy: Enemy, caster: Player, now: number) {
    const entry = this.#chill.get(enemy)?.get(caster.id);

    return entry && entry.expiresAt > now ? entry.count : 0;
  }

  isOwnFreeze(enemy: Enemy, caster: Player, now: number) {
    const freeze = this.#freeze.get(enemy);

    return !!freeze && freeze.ownerId === caster.id && freeze.endsAt > now;
  }

  apply(
    enemy: Enemy,
    caster: Player,
    amount: number,
    now: number,
    freezeRank: PartyTalentBuffRank | 0,
  ) {
    if (enemy.hitpoints <= 0 || (this.#freeze.get(enemy)?.immuneUntil ?? 0) > now) {
      return;
    }

    const stacks = Math.min(this.stacks(enemy, caster, now) + amount, FROST.stacks);
    const byCaster = this.#chill.get(enemy) ?? new Map<string, Chill>();
    this.#chill.set(enemy, byCaster);

    if (stacks < FROST.stacks || !freezeRank || enemy.kind === 'boss') {
      byCaster.set(caster.id, { count: stacks, expiresAt: now + FROST.stackDurationMs });
      enemy.talentStatusIndicators = {
        ...enemy.talentStatusIndicators,
        chill: { expiresAt: now + FROST.stackDurationMs, stacks },
      };

      return;
    }

    byCaster.delete(caster.id);
    const duration =
      FROST.freezeDurationMs[freezeRank - 1] *
      (enemy.kind === 'elite' ? FROST.eliteDurationFactor : 1);
    control(enemy, now, duration);
    this.#freeze.set(enemy, {
      ownerId: caster.id,
      endsAt: now + duration,
      immuneUntil: now + duration + FROST.immunityMs,
    });
    enemy.talentStatusIndicators = { freeze: { expiresAt: now + duration } };
  }

  shift(scene: SceneState, delay: number) {
    for (const enemy of scene.enemies) {
      const freeze = this.#freeze.get(enemy);

      if (freeze) {
        freeze.endsAt += delay;
        freeze.immuneUntil += delay;
      }

      for (const chill of this.#chill.get(enemy)?.values() ?? []) {
        chill.expiresAt += delay;
      }
    }
  }
}

export const frostControl = new FrostControl();
