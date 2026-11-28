import type { ConsumableDefinition } from '../../content/contracts.ts';

// The first scroll costs 20 gold and grants a flat +1 Power for ten minutes.
export const POWER_SCROLL = {
  id: 'power-scroll',
  name: 'Power scroll',
  kind: 'consumable',
  price: 20,
  buff: { stat: 'power', amount: 1, durationMs: 600_000 },
} as const satisfies ConsumableDefinition;
