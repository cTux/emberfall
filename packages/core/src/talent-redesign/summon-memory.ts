import type { Bear, SceneState } from '@emberfall/core/contracts';

type SummonState = {
  scene?: SceneState;
  lastAttackAt?: number;
  lastAuraAt?: number;
  expiresAt?: number;
  recallUntil?: number;
  recallSpeed?: number;
  impDamage?: number;
  projectiles?: number;
  igniteChance?: number;
  firstVolley?: number;
};

export const summonMemory = new WeakMap<Bear, SummonState>();
