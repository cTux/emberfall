import type { DebuffKind, Player } from '@emberfall/core/contracts';
import { redesignRank } from './talent-redesign/redesign-rank.ts';
import { TALENT_AILMENTS } from './talent-ailment-tuning.ts';

const talents = new Map<string, { kind: DebuffKind; name: string }>([
  ['warrior', { kind: 'bleed', name: 'Bloodletting Mastery' }],
  ['ranger', { kind: 'poison', name: 'Concentrated Venom' }],
  ['mage', { kind: 'burn', name: 'Stoked Flames' }],
  ['druid', { kind: 'bleed', name: 'Savage Wounds' }],
]);

// Rank zero retains the talent ailment baseline. Each learned rank adds five stacks.
const caps = [TALENT_AILMENTS.maxStacks, 10, 15] as const;

export function debuffStackCap(owner: Player, kind: DebuffKind) {
  if (kind !== 'bleed' && kind !== 'poison' && kind !== 'burn') {
    return undefined;
  }

  const talent = talents.get(owner.classId ?? 'warrior');
  const rank = talent?.kind === kind ? redesignRank(owner, talent.name) : 0;

  return caps[rank];
}
