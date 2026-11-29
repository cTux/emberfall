import type { Player } from '@emberfall/core/contracts';

export function saveTalentVitals<
  T extends Pick<Player, 'hitpoints' | 'maxHitpoints'> & Partial<Pick<Player, 'talentHealthBonus'>>,
>(progress: T): T {
  const bonus = progress.talentHealthBonus ?? 0;

  if (!bonus) {
    return progress;
  }

  const maxHitpoints = progress.maxHitpoints - bonus;
  const hitpoints =
    progress.hitpoints > 0 ? Math.min(maxHitpoints, Math.max(1, progress.hitpoints - bonus)) : 0;

  return { ...progress, maxHitpoints, hitpoints, talentHealthBonus: undefined };
}
