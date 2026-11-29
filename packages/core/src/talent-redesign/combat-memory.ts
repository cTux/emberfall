import type { Enemy, Player, SceneState } from '@emberfall/core/contracts';

export type CombatMemoryEntry = { until: number; value: number; remaining: number };
type Unit = Player | Enemy;
type SpatialField = {
  source: Player;
  center: { x: number; y: number };
  radius: number;
  kind: 'banner' | 'wind-screen' | 'safe-passage';
  until: number;
  value: number;
  used?: WeakSet<Player>;
};

class CombatMemory {
  readonly #scenes = new WeakMap<SceneState, WeakMap<Unit, Map<string, CombatMemoryEntry>>>();
  readonly #slows = new WeakMap<Enemy, { fraction: number; until: number }[]>();
  readonly #fields = new WeakMap<SceneState, SpatialField[]>();
  readonly #recovery = new WeakMap<object, CombatMemoryEntry>();

  recovery(player: Player, entry: CombatMemoryEntry) {
    this.#recovery.set(player, entry);
  }

  consumeRecovery(target: object, now: number) {
    const recovery = this.#recovery.get(target);

    if (!recovery) {
      return 0;
    }

    this.#recovery.delete(target);

    return recovery.until > now ? recovery.value : 0;
  }

  field(scene: SceneState, field: SpatialField) {
    const fields = this.#fields.get(scene) ?? [];
    const active = fields.filter((entry) => {
      return entry.kind !== field.kind || entry.source !== field.source;
    });
    this.#fields.set(scene, [...active, field]);
  }

  fields(scene: SceneState, now: number) {
    const fields = this.#fields.get(scene);

    if (!fields) {
      return [];
    }

    const active = fields.filter((entry) => {
      return entry.until > now && entry.source.hitpoints > 0 && !entry.source.reconnecting;
    });

    if (active.length) {
      this.#fields.set(scene, active);
    } else {
      this.#fields.delete(scene);
    }

    return active;
  }

  speed(scene: SceneState, player: Player, value: number, until: number) {
    if (!value) {
      return;
    }

    if (
      !player.talentSpeed ||
      value >= player.talentSpeed.fraction ||
      player.talentSpeed.until <= until
    ) {
      player.talentSpeed = { fraction: value, until };
    }

    this.set(scene, player, 'redesign-speed', { until, value, remaining: Infinity });
  }

  slow(enemy: Enemy, fraction: number, until: number) {
    const entries = this.#slows.get(enemy) ?? [];
    const equal = entries.find((entry) => {
      return entry.fraction === fraction;
    });

    if (equal) {
      equal.until = Math.max(equal.until, until);
    } else {
      entries.push({ fraction, until });
    }

    this.#slows.set(enemy, entries);
  }

  slowFraction(enemy: Enemy, now: number) {
    const entries = this.#slows.get(enemy);

    if (!entries) {
      return 0;
    }

    const active = entries.filter((entry) => {
      return entry.until > now;
    });

    if (active.length) {
      this.#slows.set(enemy, active);
    } else {
      this.#slows.delete(enemy);
    }

    return Math.max(
      0,
      ...active.map((entry) => {
        return entry.fraction;
      }),
    );
  }

  set(scene: SceneState, target: Unit, key: string, entry: CombatMemoryEntry) {
    const actors = this.#scenes.get(scene) ?? new WeakMap<Unit, Map<string, CombatMemoryEntry>>();
    const state = actors.get(target) ?? new Map<string, CombatMemoryEntry>();
    state.set(key, entry);
    actors.set(target, state);
    this.#scenes.set(scene, actors);
  }

  get(scene: SceneState, target: Unit, key: string, now: number) {
    const entry = this.#scenes.get(scene)?.get(target)?.get(key);

    return entry && entry.until > now && entry.remaining > 0 ? entry : undefined;
  }

  consume(scene: SceneState, target: Unit, key: string, now: number) {
    const entry = this.get(scene, target, key, now);

    if (entry) {
      entry.remaining--;
    }

    return entry?.value ?? 0;
  }
}

export const combatMemory = new CombatMemory();
