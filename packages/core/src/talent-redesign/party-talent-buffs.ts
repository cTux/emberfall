import {
  MILLISECONDS_PER_SECOND,
  type Bear,
  type Player,
  type SceneState,
} from '@emberfall/core/contracts';
import { PARTY_TALENT_BUFF_SECONDS } from './party-talent-buff-seconds.ts';

// First playtest values keep a visible window and at least 7.5 s downtime per caster.
const BUFF = {
  range: 1000,
  durationMs: PARTY_TALENT_BUFF_SECONDS * MILLISECONDS_PER_SECOND,
  cooldownMs: 30000,
  minimumCooldownMs: 22500,
  power: [1, 2],
  criticalChance: [0.025, 0.05],
  experience: [0.25, 0.5],
  maximumHealth: [0.1, 0.2],
} as const;

export type PartyTalentBuff = 'power' | 'criticalChance' | 'experience' | 'maximumHealth';
export type PartyTalentBuffRank = 1 | 2;
type Recipient = Player | Bear;
type Distance = (left: Pick<Player, 'x' | 'y'>, right: Pick<Player, 'x' | 'y'>) => number;

type Application = {
  body: Recipient;
  rank: PartyTalentBuffRank;
  expiresAt: number;
  owner: Player;
  partyId?: string;
  classId?: string;
  runId?: string;
  area?: Player['scene'];
  scene: SceneState;
};

class PartyTalentBuffs {
  readonly range = BUFF.range;
  readonly cooldownMs = BUFF.cooldownMs;
  readonly minimumCooldownMs = BUFF.minimumCooldownMs;
  readonly #applications = new WeakMap<object, Map<PartyTalentBuff, Application>>();

  cast(
    caster: Player,
    players: readonly Player[],
    scene: SceneState,
    buff: PartyTalentBuff,
    rank: PartyTalentBuffRank,
    now: number,
    distance: Distance,
  ) {
    const recipients = new Set<Player>([caster, ...players]);

    for (const ally of recipients) {
      const differentParty =
        ally !== caster && (!caster.partyId || caster.partyId !== ally.partyId);

      if (
        differentParty ||
        ally.hitpoints <= 0 ||
        ally.reconnecting ||
        ally.scene !== caster.scene ||
        ally.runId !== caster.runId
      ) {
        continue;
      }

      for (const body of [ally, buff === 'experience' ? undefined : ally.bear]) {
        if (!body || body.hitpoints <= 0 || distance(caster, body) > BUFF.range) {
          continue;
        }

        const current = this.#current(body, buff, now, scene);

        if (current && current.rank > rank) {
          continue;
        }

        if (buff === 'maximumHealth' && !current) {
          this.#setHealth(body, 0);
        }

        const entries = this.#applications.get(body) ?? new Map<PartyTalentBuff, Application>();
        entries.set(buff, {
          body,
          rank,
          expiresAt: now + BUFF.durationMs,
          owner: ally,
          partyId: ally.partyId,
          classId: ally.classId,
          runId: ally.runId,
          area: ally.scene,
          scene,
        });
        this.#applications.set(body, entries);
        body.talentBuffIndicators = { ...body.talentBuffIndicators, [buff]: now + BUFF.durationMs };

        if (buff === 'maximumHealth') {
          this.reconcileHealth(body, now, scene);
        }
      }
    }
  }

  value(body: object, buff: PartyTalentBuff, now: number, scene?: SceneState) {
    const active = this.#current(body, buff, now, scene);

    return active ? BUFF[buff][active.rank - 1] : 0;
  }

  reconcileHealth(body: Recipient, now: number, scene?: SceneState, baseMaximum?: number) {
    const unbuffed = baseMaximum ?? this.unbuffedMaximum(body);
    this.#setHealth(body, unbuffed * this.value(body, 'maximumHealth', now, scene), unbuffed);
  }

  unbuffedMaximum(body: Recipient) {
    return body.maxHitpoints - (body.talentHealthBonus ?? 0);
  }

  remove(body: Recipient) {
    this.#applications.delete(body);
    body.talentBuffIndicators = undefined;
    this.#setHealth(body, 0);
  }

  #current(body: object, buff: PartyTalentBuff, now: number, scene?: SceneState) {
    const entries = this.#applications.get(body);
    const application = entries?.get(buff);

    if (!application) {
      return undefined;
    }

    const { owner } = application;

    if (
      application.body.hitpoints <= 0 ||
      owner.hitpoints <= 0 ||
      owner.partyId !== application.partyId ||
      owner.classId !== application.classId ||
      owner.runId !== application.runId ||
      owner.scene !== application.area ||
      (scene !== undefined && scene !== application.scene) ||
      now >= application.expiresAt
    ) {
      entries!.delete(buff);
      delete application.body.talentBuffIndicators?.[buff];

      return undefined;
    }

    return application;
  }

  #setHealth(body: Recipient, bonus: number, unbuffed = this.unbuffedMaximum(body)) {
    const previous = body.talentHealthBonus ?? 0;

    if (bonus === previous && body.maxHitpoints === unbuffed + bonus) {
      return;
    }

    body.maxHitpoints = unbuffed + bonus;
    body.talentHealthBonus = bonus || undefined;

    if (body.hitpoints > 0) {
      body.hitpoints = Math.min(body.maxHitpoints, Math.max(1, body.hitpoints + bonus - previous));
    }
  }
}

export const partyTalentBuffs = new PartyTalentBuffs();
