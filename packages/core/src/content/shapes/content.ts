import { z } from 'zod';
import { PERCENT } from '@emberfall/core/contracts';
import type { RegistryName } from '../contracts.ts';
import { id, positive, nonnegative, data } from './primitives.ts';

// Four ten-row talent columns reserve one registry position per grid cell, encoded 0 through 39.
const MAX_TALENT_SLOT = 39;
// Eight shots cover a complete colossus sunburst while bounding per-attack entities.
const MAX_ENEMY_VOLLEY = 8;

export const contentShapes: Record<RegistryName, z.ZodType> = {
  items: z.discriminatedUnion('kind', [
    z.object({
      id,
      name: z.string().min(1),
      kind: z.literal('gear'),
      gearType: id,
      stats: z.record(id, z.number().finite()),
      price: nonnegative.int().max(Number.MAX_SAFE_INTEGER).optional(),
      loot: z.boolean().optional(),
      damageType: z.enum(['physical', 'fire', 'poison', 'nature']).optional(),
    }),
    z
      .object({
        id,
        name: z.string().min(1),
        kind: z.literal('consumable'),
        healing: positive.optional(),
        buff: z
          .object({
            stat: z.enum(['power', 'armor', 'range']),
            amount: positive,
            durationMs: positive.int(),
          })
          .optional(),
        price: nonnegative.int().max(Number.MAX_SAFE_INTEGER).optional(),
      })
      .refine((item) => {
        return (item.healing === undefined) !== (item.buff === undefined);
      }),
    z.object({
      id,
      name: z.string().min(1),
      kind: z.literal('resource'),
      price: nonnegative.int().max(Number.MAX_SAFE_INTEGER).optional(),
    }),
  ]),
  gearTypes: z.object({ id, label: z.string().min(1) }),
  slots: z.object({
    id,
    label: z.string().min(1),
    gearTypes: z.array(id).min(1),
    classRestricted: z.boolean().optional(),
    column: positive.int(),
    row: positive.int(),
  }),
  stats: z.object({
    id,
    label: z.string().min(1),
    default: z.number().finite(),
    aggregation: z.literal('sum'),
    format: z.enum(['number', 'percent']),
  }),
  classes: z.object({
    id,
    label: z.string().min(1),
    attack: id,
    ailment: id,
    companion: id.optional(),
    sprite: z.string().min(1),
    art: z.enum(['warrior', 'ranger', 'mage', 'druid']),
    starterWeapon: id,
    details: z
      .object({
        weapon: z.string(),
        weaponDescription: z.string(),
        spell: z.string(),
        spellDescription: z.string(),
      })
      .optional(),
    gearTypes: z.array(id).min(1),
  }),
  abilities: z.object({
    id,
    name: z.string().min(1).optional(),
    classId: id.optional(),
    talentSlot: nonnegative.int().max(MAX_TALENT_SLOT).optional(),
    powerScale: positive.optional(),
    kind: z.enum(['slash', 'arrow', 'fireball', 'roots']),
    range: positive,
    manualRange: positive,
    damage: nonnegative,
    intervalMs: positive,
    durationMs: positive,
    aimSmoothingSeconds: positive,
    speed: nonnegative,
    count: nonnegative.int(),
    spreadRadians: nonnegative,
    piercing: z.boolean(),
    pierce: nonnegative.int().optional(),
    splashRadius: nonnegative,
    splashDamage: nonnegative,
    bounces: nonnegative.int(),
    bounceRadius: nonnegative,
  }),
  spawnRules: z.object({
    id,
    enemy: id,
    chance: nonnegative.max(1),
    dimension: z.enum(['forest', 'swamp', 'desert']).optional(),
  }),
  enemies: z.object({
    id,
    sprite: z
      .enum(['mireling', 'bogToad', 'mossGolem', 'scarab', 'sandWisp', 'duneColossus'])
      .optional(),
    skill: z
      .discriminatedUnion('kind', [
        z.object({
          name: z.string().min(1),
          kind: z.literal('ground'),
          radius: positive,
          targeted: z.boolean(),
        }),
        z.object({
          name: z.string().min(1),
          kind: z.literal('volley'),
          count: positive.int().max(MAX_ENEMY_VOLLEY),
          spread: nonnegative.max(Math.PI * 2),
        }),
      ])
      .optional(),
    behavior: z.enum(['melee', 'ranged']),
    art: z.enum(['skeleton', 'runner', 'brute', 'caster']),
    speed: positive,
    radius: positive,
    size: positive,
    reach: positive,
    windup: positive,
    cooldown: positive,
    hitPoints: positive,
    damage: nonnegative,
  }),
  bosses: z.object({ id, name: z.string().min(1), archetype: id, kind: z.literal('boss') }),
  companions: z.object({
    id,
    name: z.string().min(1),
    sprite: z.string().min(1),
    attack: id,
    damageType: z.enum(['physical', 'fire', 'poison', 'nature']),
    healthMultiplier: positive,
    range: positive,
    huntRadius: positive,
    spacing: nonnegative,
    returnRadius: positive,
    teleportRadius: positive,
    decisionMs: positive,
    resurrectionMs: positive,
  }),
  ailments: z.object({
    id,
    kind: z.enum(['bleed', 'poison', 'burn', 'roots', 'silence']),
    durationMs: positive,
    chance: nonnegative.max(1),
    tickMs: positive,
    damagePerStack: nonnegative,
    slowFraction: nonnegative.max(1).optional(),
    maxStacks: positive.int().optional(),
    affectsBoss: z.boolean().optional(),
  }),
  pickups: data,
  encounters: data,
  worlds: data,
  effects: data,
  settings: data,
  critters: z.object({ id, sprite: z.string().min(1) }),
  enemyTypes: z.object({
    id,
    multiplier: positive,
    dropChance: nonnegative.max(PERCENT),
    dropCount: z.union([nonnegative, z.object({ min: nonnegative, max: nonnegative })]),
    spawnChance: nonnegative.max(PERCENT).optional(),
  }),
  difficulties: z.object({ id, multiplier: positive, speedMultiplier: positive }),
};
