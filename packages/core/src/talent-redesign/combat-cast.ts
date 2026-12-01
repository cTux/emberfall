import type { DebuffKind, Enemy, Player, SceneState } from '@emberfall/core/contracts';
import { wrappedDelta } from '@emberfall/core/geometry';
import { FOREST, forestDistance } from '../scene.ts';
import type { CharacterStats } from '../content/rules.ts';
import { hitEnemy } from '../combat/hit-enemy.ts';
import { talentVisual } from '../talents/talent-visual.ts';
import { schedule } from '../talents/schedule.ts';
import type { TalentNode } from '../talent-node.ts';
import type { Game } from '../talent-combat-game.ts';
import { redesignRank } from './redesign-rank.ts';
import type { PartyTalentBuffRank } from './party-talent-buffs.ts';
import { applyTalentAilment } from '../apply-talent-ailment.ts';
import { combatMemory } from './combat-memory.ts';
import { scaledAbilityRange } from '../combat/scaled-ability-range.ts';
import { applyHealing } from '../combat/apply-healing.ts';
import { powerScaledBarrier } from '../combat/power-scaled-barrier.ts';
import { rollSupportCritical } from '../combat/roll-support-critical.ts';

type Point = Pick<Player, 'x' | 'y'>;
// These abilities have dedicated feedback on the new four-row cast sheet.
const SPECIAL_EFFECTS = new Set([
  'Repulse',
  'Arcane Black Hole',
  'Safe Passage',
  'Bramble Gate',
  'Rally Point',
]);
export type RankPair<T> = readonly [rankOne: T, rankTwo: T];
type CombatCastInputs = {
  scene: SceneState;
  player: Player;
  node: TalentNode;
  rank: PartyTalentBuffRank;
  aim: Point;
  now: number;
  stats: CharacterStats;
  players: Player[];
  context: Game;
  healBelow: number;
  abilityRange: number;
};

export class CombatCast {
  readonly scene: SceneState;
  readonly player: Player;
  readonly node: TalentNode;
  readonly rank: PartyTalentBuffRank;
  readonly aim: Point;
  readonly now: number;
  readonly stats: CharacterStats;
  readonly players: Player[];
  readonly context: Game;
  readonly healBelow: number;
  readonly abilityRange: number;

  constructor(inputs: CombatCastInputs) {
    this.scene = inputs.scene;
    this.player = inputs.player;
    this.node = inputs.node;
    this.rank = inputs.rank;
    this.aim = inputs.aim;
    this.now = inputs.now;
    this.stats = inputs.stats;
    this.players = inputs.players;
    this.context = inputs.context;
    this.healBelow = inputs.healBelow;
    this.abilityRange = inputs.abilityRange;
  }

  at<T>(values: RankPair<T>) {
    return values[this.rank - 1];
  }

  learned<T>(name: string, values: RankPair<T>, fallback: T) {
    const rank = redesignRank(this.player, name);

    return rank ? values[rank - 1] : fallback;
  }

  reach(distance: number) {
    return scaledAbilityRange(distance, this.stats.bonuses.range);
  }

  targets(center: Point, radius: number) {
    const reach = this.reach(radius);

    return this.scene.enemies
      .filter((enemy) => {
        return enemy.hitpoints > 0 && forestDistance(enemy, center) <= reach;
      })
      .sort((left, right) => {
        return forestDistance(left, center) - forestDistance(right, center) || left.id - right.id;
      });
  }

  forward(radius: number, halfWidth = Infinity) {
    const origin = this.player;
    const directionX = wrappedDelta(this.aim.x, origin.x, FOREST.width);
    const directionY = wrappedDelta(this.aim.y, origin.y, FOREST.height);
    const heading = Math.atan2(directionY, directionX);
    const forwardX = Math.cos(heading);
    const forwardY = Math.sin(heading);

    const width = this.reach(halfWidth);

    return this.targets(origin, radius).filter((enemy) => {
      const x = wrappedDelta(enemy.x, origin.x, FOREST.width);
      const y = wrappedDelta(enemy.y, origin.y, FOREST.height);

      return x * forwardX + y * forwardY >= 0 && Math.abs(x * forwardY - y * forwardX) <= width;
    });
  }

  primary(radius: number) {
    return this.targets(this.aim, radius)[0];
  }

  ailment(enemy: Enemy, kind: DebuffKind, now = this.now) {
    return enemy.debuffs?.find((entry) => {
      return (
        entry.kind === kind &&
        entry.expiresAt > now &&
        entry.ownerId === this.player.id &&
        entry.stacks > 0
      );
    });
  }

  addAilment(enemy: Enemy, kind: DebuffKind, stacks: number, now = this.now) {
    applyTalentAilment(enemy, this.player, kind, stacks, now, undefined, this.stats);
  }

  mark(target: Enemy | Player, name: string, value: number, until: number, remaining = 1) {
    combatMemory.set(this.scene, target, `${this.player.id}:${name}`, {
      value,
      until,
      remaining,
    });
  }

  consumeMark(target: Enemy | Player, name: string, now = this.now) {
    return combatMemory.consume(this.scene, target, `${this.player.id}:${name}`, now);
  }

  heal(target: Pick<Player, 'hitpoints' | 'maxHitpoints'>, amount: number, now = this.now) {
    return applyHealing(target, this.supportAmount(amount), this.player, now);
  }

  supportAmount(amount: number) {
    return rollSupportCritical(amount, this.stats, this.context.random);
  }

  barrierAmount(maximumHealth: number, fraction: number) {
    return this.supportAmount(powerScaledBarrier(maximumHealth, fraction, this.stats.power));
  }

  lifestealChance(now: number) {
    // Scheduled hits keep their cast damage but use the gear equipped at impact.
    const stats =
      now === this.now ? this.stats : this.context.rules.characterStats(this.player, now);

    return stats.bonuses.lifesteal;
  }

  hit(enemy: Enemy, scale: number, now = this.now, source = this.node.name) {
    const critical = this.context.random() < this.stats.criticalChance;
    const amount = this.stats.power * scale * (critical ? this.stats.criticalMultiplier : 1);
    hitEnemy(
      this.scene,
      enemy,
      amount,
      this.player,
      now,
      undefined,
      this.stats.damageType,
      critical,
      source,
      this.stats,
      this.context,
      { lifestealChance: this.lifestealChance(now) },
    );

    return amount;
  }

  visual(point: Point = this.aim, durationMs?: number) {
    talentVisual(
      this.scene,
      this.player,
      this.node.column,
      point,
      this.now,
      durationMs,
      SPECIAL_EFFECTS.has(this.node.name),
    );
  }

  after(delay: number, run: (at: number) => void) {
    schedule(this.scene, this.player, this.node.id, this.now + delay, 0, delay, run);
  }

  repeat(interval: number, ticks: number, run: (at: number, players: Player[]) => void) {
    schedule(
      this.scene,
      this.player,
      this.node.id,
      this.now + interval,
      (ticks - 1) * interval,
      interval,
      run,
    );
  }
}
