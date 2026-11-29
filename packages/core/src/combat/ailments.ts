import { TALENT_VERSION } from '../talent-version.ts';
import { game, type createGame } from '../game.ts';
type Game = ReturnType<typeof createGame>;
import type { SceneState, Player } from '@emberfall/core/contracts';
import { AILMENT_DEFINITIONS } from '../definitions/effects/ailments.ts';
import { hitEnemy } from './damage.ts';
import { redesignAilmentEffect } from '../talent-redesign/redesign-ailment-effect.ts';

export function tickDebuffs(
  scene: SceneState,
  players: Player[],
  now: number,
  context: Game = game,
) {
  for (const enemy of scene.enemies) {
    for (const debuff of enemy.debuffs ?? []) {
      if (AILMENT_DEFINITIONS[debuff.kind].damagePerStack === 0) {
        continue;
      }

      while (debuff.nextTick <= Math.min(now, debuff.expiresAt) && enemy.hitpoints > 0) {
        const owner = players.find((p) => {
          return p.id === debuff.ownerId;
        });
        const scale =
          owner?.talentVersion === TALENT_VERSION
            ? redesignAilmentEffect.tick(scene, owner, enemy, debuff, now)
            : 1;
        hitEnemy(
          scene,
          enemy,
          debuff.stacks * AILMENT_DEFINITIONS[debuff.kind].damagePerStack * scale,
          owner,
          now,
          undefined,
          debuff.kind === 'burn' ? 'fire' : debuff.kind === 'poison' ? 'poison' : 'physical',
          false,
          debuff.kind[0].toUpperCase() + debuff.kind.slice(1),
          owner ? context.rules.characterStats(owner) : undefined,
          context,
        );

        if (enemy.hitpoints <= 0 && owner?.talentVersion === TALENT_VERSION) {
          redesignAilmentEffect.spread(scene, owner, enemy, debuff, now);
        }

        debuff.nextTick += debuff.tickIntervalMs ?? AILMENT_DEFINITIONS[debuff.kind].tickMs;
      }
    }

    enemy.debuffs = enemy.debuffs?.filter((d) => {
      return d.expiresAt > now;
    });
  }
}
