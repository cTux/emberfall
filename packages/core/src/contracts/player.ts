import type { CharacterProgress } from './progress.ts';
import type { ClassId } from './content.ts';

export interface Player extends CharacterProgress {
  dimension?: import('./dimension.ts').DimensionId;
  partyId?: string;
  partyLeaderId?: string;
  homeRunId?: string;
  runId?: string;
  gathering?: TimedActivity & { nodeId: string; epoch: string };
  // coins and storages project the account Storehouse, not the selected class.
  reconnecting?: boolean;
  chat?: string;
  dps?: number;
  healingMeter?: CombatTotal;
  receivedMeter?: CombatTotal;
  damageMeter?: {
    classId: ClassId;
    total: number;
    abilities: Record<string, { damage: number; dps: number }>;
  };
  bear?: Bear;
  imp?: Bear;
  classId?: ClassId;
  classes?: Record<ClassId, CharacterProgress>;
  id: string;
  name: string;
  x: number;
  y: number;
  color: number;
  scene?: 'forest';
  attackAt?: number;
  /** Last processed manual request and the request that started the current attack. */
  castSeq?: number;
  talentCooldowns?: Record<string, number>;
  talentBuffIndicators?: Record<string, number>;
  /** Server-projected Power when a temporary talent modifies it. */
  effectivePower?: number;
  /** Server-projected temporary Power granted directly to the player's permanent companion. */
  companionPowerBonus?: number;
  talentHealthBonus?: number;
  talentSpeed?: { fraction: number; until: number };
  attackId?: number;
  attackAngle?: number;
  attackTargetId?: number;
  autoAttack?: boolean;
  autoLoot?: boolean;
  autoTarget?: boolean;
  attacking?: boolean;
  aimX?: number;
  aimY?: number;
  combatInputAt?: number;
  hurtAt?: number;
  inputSeq?: number;
  inputElapsed?: number;
  inputX?: number;
  inputY?: number;
  inputAt?: number;
}
export interface CombatTotal {
  classId: ClassId;
  total: number;
  perSecond: number;
}
export interface Bear {
  talentBuffIndicators?: Record<string, number>;
  talentHealthBonus?: number;
  species?: 'bear' | 'boar' | 'elemental' | 'imp';
  size?: number;
  renderSize?: number;
  range?: number;
  id: string;
  name: string;
  x: number;
  y: number;
  hitpoints: number;
  maxHitpoints: number;
  attackAt?: number;
  attackAngle?: number;
  hurtAt?: number;
  resurrectAt?: number;
  returning: boolean;
  moving?: boolean;
}
export interface TimedActivity {
  startedAt: number;
  endsAt: number;
  durationMs: number;
  zoneStart: number;
  zoneAt: number;
  checkId: string;
}
