import type { AbilityDefinition } from '../../../content/contracts.ts';
import { TALENT_TREE } from '../../../talent-tree-nodes.ts';
import { BASE_ATTACK_TIMING } from './attacks.ts';

// Four cooldown tiers distinguish repeatable attacks from stronger finishers and long defensive windows.
const TUNING = {
  cooldownByRow: new Map([
    [1, 6000],
    [2, 9000],
    [5, 11000],
    [6, 14000],
  ]),
  cooldownByName: new Map([
    ['Arcane Black Hole', 16000],
    ['Summon Imp', 30000],
    ['Repulse', 10000],
    ['Power Shout', 30000],
    ['Precision Call', 30000],
    ['Scholar’s Insight', 30000],
    ['Vital Canopy', 30000],
  ]),
  warriorRange: 350,
  rangedRange: 700,
  manualRange: 1000,
  minimumProjectileSpeed: 420,
  supportedSplashRadius: 100,
  supportedBounceRadius: 90,
} as const;

const kinds = new Map<string, AbilityDefinition['kind']>([
  ['warrior', 'slash'],
  ['ranger', 'arrow'],
  ['mage', 'fireball'],
]);

export const TALENT_ABILITIES: readonly AbilityDefinition[] = TALENT_TREE.flatMap((node) => {
  if (node.slot === undefined) {
    return [];
  }

  const kind = kinds.get(node.classId) ?? 'roots';
  const range = kind === 'slash' ? TUNING.warriorRange : TUNING.rangedRange;
  const intervalMs = TUNING.cooldownByName.get(node.name) ?? TUNING.cooldownByRow.get(node.row);

  if (!intervalMs) {
    throw new Error(`Missing base cooldown for ${node.name}`);
  }

  return [
    {
      id: `talent:${node.id}`,
      name: node.name,
      classId: node.classId,
      talentSlot: node.slot,
      kind,
      range,
      manualRange: kind === 'slash' ? range : TUNING.manualRange,
      damage: 0,
      intervalMs,
      durationMs: BASE_ATTACK_TIMING.durationMs,
      aimSmoothingSeconds: BASE_ATTACK_TIMING.aimSmoothingSeconds,
      speed: TUNING.minimumProjectileSpeed,
      count: kind === 'slash' ? 0 : 1,
      spreadRadians: 0,
      piercing: kind === 'arrow',
      splashRadius: TUNING.supportedSplashRadius,
      splashDamage: 0,
      bounces: 0,
      bounceRadius: TUNING.supportedBounceRadius,
    },
  ];
});
