import { TALENT_MAX_RANK } from './talent-max-rank.ts';
import type { Game } from './talent-combat-game.ts';
import { equippedTalent } from './equipped-talent.ts';
import { talentAbility } from './talent-ability.ts';
import { talentCooldownMs } from './talent-cooldown-ms.ts';
import type { SceneState, Player } from '@emberfall/core/contracts';
import { DEFAULT_TACTICS } from '@emberfall/core/contracts';
import { wrappedDelta, wrap } from '@emberfall/core/geometry';
import { game } from './game.ts';
import { effectiveAbility, setRewardPlayers, nearestSpellTarget } from './class-combat.ts';
import { TALENT_ACTION_SLOTS } from './talent-catalog.ts';
import { FOREST, forestDistance } from './scene.ts';
import { talentRank } from './talent-rank.ts';
import { inTrainingZone } from './world.ts';
import { healingTarget } from './healing-target.ts';
import { partyTalentBuffNames } from './talent-redesign/party-talent-buff-names.ts';
import { CombatCast } from './talent-redesign/combat-cast.ts';
import { executeRedesignCast } from './talent-redesign/execute-redesign-cast.ts';

const companionSpells = new Map<string, 'boar' | 'elemental' | 'bear'>([
  ['Tusk Bash', 'boar'],
  ['Tusk Sweep', 'boar'],
  ['Recall Boar', 'boar'],
  ['Recall Elemental', 'elemental'],
  ['Elemental Flare', 'elemental'],
  ['Pounce', 'bear'],
  ['Pack Howl', 'bear'],
  ['Maul Command', 'bear'],
  ['Savage Rush', 'bear'],
]);
const healingSpells = new Set(['Mending Seed', 'Healing Grove', 'Renewal']);
// The stationary grove uses a smaller healing radius than the two targeted spell casts.
const GROVE_RADIUS = 200;

export function castTalentAbility(
  scene: SceneState | undefined,
  player: Player,
  request: {
    slot: number;
    classId: string;
    epoch: string;
    aimX: number;
    aimY: number;
    automatic?: boolean;
  },
  now: number,
  context: Game = game,
  players: Player[] = [player],
) {
  const node = equippedTalent(player, request.slot);
  const base = node?.slot === undefined ? undefined : talentAbility(player, node.slot, context);
  const rank = node && talentRank(player, node.id);

  if (
    !scene ||
    !node ||
    !base ||
    (rank !== 1 && rank !== TALENT_MAX_RANK) ||
    !Number.isInteger(request.slot) ||
    request.slot < 0 ||
    request.slot >= TALENT_ACTION_SLOTS ||
    !Number.isFinite(request.aimX) ||
    !Number.isFinite(request.aimY) ||
    request.aimX < 0 ||
    request.aimX > FOREST.width ||
    request.aimY < 0 ||
    request.aimY > FOREST.height ||
    player.hitpoints <= 0 ||
    player.reconnecting ||
    scene.phase !== 'active' ||
    scene.pausedAt !== undefined ||
    request.classId !== (player.classId ?? 'warrior') ||
    request.epoch !== (player.scene === 'forest' ? scene.id : 'lobby') ||
    (!player.scene && !inTrainingZone(player)) ||
    now < (player.talentCooldowns?.[base.id] ?? -Infinity)
  ) {
    return false;
  }

  const stats = context.rules.characterStats(player, now);
  const partyBuff = partyTalentBuffNames.has(node.name);
  const cooldown = talentCooldownMs(player, node.slot!, context);
  const required = companionSpells.get(node.name);
  const body = player.bear;

  if (
    (!partyBuff && !stats.hasWeapon) ||
    !Number.isFinite(cooldown) ||
    (partyBuff && request.automatic) ||
    (required && (!body || body.hitpoints <= 0 || (body.species ?? 'bear') !== required))
  ) {
    return false;
  }

  const ability = effectiveAbility(player, base, context);
  const selfHeal = healingSpells.has(node.name);

  if (request.automatic && selfHeal) {
    const radius = node.name === 'Healing Grove' ? GROVE_RADIUS : ability.range;
    const threshold = (player.tactics ?? DEFAULT_TACTICS).healBelow;

    if (!healingTarget(players, player, player, radius, threshold)) {
      return false;
    }
  }

  const automaticTarget =
    player.autoTarget !== false && !selfHeal && !partyBuff
      ? nearestSpellTarget(player, scene.enemies, ability.range)
      : undefined;
  const point = automaticTarget ?? { x: request.aimX, y: request.aimY };
  const reach = automaticTarget ? ability.range : ability.manualRange;
  const distance = forestDistance(player, point);
  const ratio = distance > reach ? reach / distance : 1;
  const aim = {
    x: wrap(player.x + wrappedDelta(point.x, player.x, FOREST.width) * ratio, FOREST.width),
    y: wrap(player.y + wrappedDelta(point.y, player.y, FOREST.height) * ratio, FOREST.height),
  };
  setRewardPlayers(scene, players);

  if (
    !executeRedesignCast(
      new CombatCast({
        scene,
        player,
        node,
        rank,
        aim,
        now,
        stats,
        players,
        context,
        healBelow: request.automatic ? (player.tactics ?? DEFAULT_TACTICS).healBelow : 1,
      }),
    )
  ) {
    return false;
  }

  player.talentCooldowns = { ...player.talentCooldowns, [base.id]: now + cooldown };

  return true;
}
