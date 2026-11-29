import type { Enemy, Player, SceneState } from '@emberfall/core/contracts';
import { wrappedDelta } from '@emberfall/core/geometry';
import { FOREST, forestDistance } from '../scene.ts';
import { applyTalentDisplacement } from './apply-talent-displacement.ts';
import { generations } from '../talents/generations.ts';
import type { PartyTalentBuffRank } from './party-talent-buffs.ts';

// First playtest: Repulse clears a short forward arc; eight or twelve pulses focus the pull.
const REPULSE = { range: 125, distance: [45, 65], targets: [3, 4], pullLockMs: 750 } as const;
const BLACK_HOLE = {
  radius: [160, 200],
  durationMs: [2000, 3000],
  targets: [5, 6],
  intervalMs: 250,
  step: 25,
} as const;

type Point = { x: number; y: number };
type Field = {
  owner: Player;
  generation: number;
  point: Point;
  rank: PartyTalentBuffRank;
  endsAt: number;
  nextAt: number;
};

class BattlefieldControl {
  readonly #fields = new WeakMap<SceneState, Field[]>();
  readonly #repulsedUntil = new WeakMap<Enemy, number>();

  repulse(scene: SceneState, caster: Player, aim: Point, rank: PartyTalentBuffRank, now: number) {
    const dx = wrappedDelta(aim.x, caster.x, FOREST.width);
    const dy = wrappedDelta(aim.y, caster.y, FOREST.height);
    const heading = Math.atan2(dy, dx);
    const targets = this.#targets(scene, caster, REPULSE.range).filter((enemy) => {
      const x = wrappedDelta(enemy.x, caster.x, FOREST.width);
      const y = wrappedDelta(enemy.y, caster.y, FOREST.height);

      return Math.cos(heading) * x + Math.sin(heading) * y > 0;
    });
    const moved: Enemy[] = [];

    for (const enemy of targets) {
      if ((this.#repulsedUntil.get(enemy) ?? -Infinity) > now) {
        continue;
      }

      if (
        applyTalentDisplacement({
          enemy,
          origin: caster,
          distance: REPULSE.distance[rank - 1],
          now,
        })
      ) {
        this.#repulsedUntil.set(enemy, now + REPULSE.pullLockMs);
        moved.push(enemy);
      }

      if (moved.length >= REPULSE.targets[rank - 1]) {
        break;
      }
    }

    return moved;
  }

  blackHole(
    scene: SceneState,
    caster: Player,
    point: Point,
    rank: PartyTalentBuffRank,
    now: number,
  ) {
    const field: Field = {
      owner: caster,
      generation: generations.get(caster) ?? 0,
      point: { ...point },
      rank,
      endsAt: now + BLACK_HOLE.durationMs[rank - 1],
      nextAt: now + BLACK_HOLE.intervalMs,
    };
    const fields = this.#fields.get(scene) ?? [];
    this.#fields.set(scene, [...fields, field]);
  }

  contains(scene: SceneState, caster: Player, enemy: Enemy, now: number) {
    return (this.#fields.get(scene) ?? []).some((field) => {
      return (
        field.owner === caster &&
        field.endsAt >= now &&
        forestDistance(field.point, enemy) <= BLACK_HOLE.radius[field.rank - 1]
      );
    });
  }

  tick(scene: SceneState, players: readonly Player[], now: number) {
    const fields = this.#fields.get(scene);

    if (!fields) {
      return;
    }

    const eligible = fields.filter((field) => {
      return (
        field.owner.hitpoints > 0 &&
        !field.owner.reconnecting &&
        players.includes(field.owner) &&
        field.owner.classId === 'mage' &&
        field.generation === (generations.get(field.owner) ?? 0)
      );
    });

    while (true) {
      const pulse = eligible.reduce((earliest, field) => {
        return field.nextAt <= field.endsAt ? Math.min(earliest, field.nextAt) : earliest;
      }, Infinity);

      if (pulse > now) {
        break;
      }

      this.#pulse(scene, eligible, pulse);
    }

    const pending = eligible.filter((field) => {
      return field.nextAt <= field.endsAt;
    });

    if (pending.length === 0) {
      this.#fields.delete(scene);
    } else {
      this.#fields.set(scene, pending);
    }
  }

  shift(scene: SceneState, delay: number) {
    for (const field of this.#fields.get(scene) ?? []) {
      field.endsAt += delay;
      field.nextAt += delay;
    }

    for (const enemy of scene.enemies) {
      const until = this.#repulsedUntil.get(enemy);

      if (until !== undefined) {
        this.#repulsedUntil.set(enemy, until + delay);
      }
    }
  }

  #pulse(scene: SceneState, fields: readonly Field[], at: number) {
    const moved = new Set<Enemy>();
    const due = fields
      .filter((field) => {
        return field.nextAt === at;
      })
      .sort((left, right) => {
        return right.rank - left.rank;
      });

    for (const field of due) {
      field.nextAt += BLACK_HOLE.intervalMs;
      let count = 0;

      for (const enemy of this.#targets(scene, field.point, BLACK_HOLE.radius[field.rank - 1])) {
        const overlapping = fields.some((other) => {
          return (
            other !== field &&
            other.endsAt - BLACK_HOLE.durationMs[other.rank - 1] <= at &&
            other.endsAt >= at &&
            (other.rank > field.rank ||
              (other.rank === field.rank && other.endsAt < field.endsAt)) &&
            forestDistance(other.point, enemy) <= BLACK_HOLE.radius[other.rank - 1]
          );
        });

        if (overlapping || moved.has(enemy) || (this.#repulsedUntil.get(enemy) ?? -Infinity) > at) {
          continue;
        }

        if (
          applyTalentDisplacement({
            enemy,
            origin: field.point,
            distance: -BLACK_HOLE.step,
            now: at,
          })
        ) {
          moved.add(enemy);
          count++;
        }

        if (count >= BLACK_HOLE.targets[field.rank - 1]) {
          break;
        }
      }
    }
  }

  #targets(scene: SceneState, point: Point, range: number) {
    return scene.enemies
      .filter((enemy) => {
        return (
          enemy.hitpoints > 0 && enemy.kind !== 'boss' && forestDistance(enemy, point) <= range
        );
      })
      .sort((left, right) => {
        return forestDistance(left, point) - forestDistance(right, point) || left.id - right.id;
      });
  }
}

export const battlefieldControl = new BattlefieldControl();
