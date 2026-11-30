import type { CombatCast } from './combat-cast.ts';
import type { Enemy } from '@emberfall/core/contracts';
import { hitEnemy } from '../combat/hit-enemy.ts';
import { battlefieldControl } from './battlefield-control.ts';
import { forestDistance } from '../scene.ts';

// Firestorm spreads its damage across three pulses, while Meteor and Arcane Collapse reward targets staying in the area.
const RANK = {
  flameDamage: [3, 3.8],
  flameStacks: [2, 3],
  stormDamage: [0.9, 1.15],
  meteorDamage: [3.6, 4.6],
  combustionDamage: [3.2, 4],
  stormRadius: [120, 150],
  stormTargets: [4, 5],
  meteorTargets: [3, 4],
  meteorStacks: [1, 2],
  combustionBonus: [0.65, 0.9],
  combustionTicks: [2, 3],
  orbRadius: [100, 125],
  orbDamage: [2.5, 3.1],
  lanceTargets: [2, 3],
  lanceDamage: [3.4, 4.2],
  collapseRadius: [125, 150],
  collapseDamage: [3.6, 4.5],
  unstableMagic: [0.05, 0.1],
  resonance: [0.08, 0.14],
  refraction: [0.08, 0.14],
  twinEmbers: [1, 2],
  moltenGround: [3000, 4000],
  steadyFlame: [0.08, 0.14],
  convergence: [0.1, 0.18],
  singularity: [10, 20],
  residualEnergy: [0.08, 0.14],
} as const;

// Fields apply focused effects without inheriting weapon projectile counts.
const FIRE = {
  reach: 125,
  pulseMs: 1000,
  embersRadius: 75,
  meteorMs: 750,
  meteorRadius: 100,
  stormPulses: 3,
} as const;
const ARCANE = {
  explosionRadius: 90,
  explosionTargets: 3,
  collapseMs: 600,
  lanceRange: 700,
  lanceHalfWidth: 55,
  resonanceOuter: 2 / 3,
  followupMs: 4000,
  fieldDurationMs: [2000, 3000],
  fieldRadius: [160, 200],
  singularityMs: 2000,
} as const;

function arcaneHit(
  cast: CombatCast,
  enemies: readonly Enemy[],
  scale: number,
  at: number,
  orbRadius = 0,
) {
  const explosionScale = cast.learned('Unstable Magic', RANK.unstableMagic, 0);
  const resonance = cast.learned('Resonance', RANK.resonance, 0);
  const fieldTargets = new Set(
    cast.node.name === 'Arcane Lance'
      ? []
      : enemies.filter((enemy) => {
          return battlefieldControl.contains(cast.scene, cast.player, enemy, at);
        }),
  );
  const convergence = fieldTargets.size ? cast.consumeMark(cast.player, 'convergence', at) : 0;
  const farthest = orbRadius && enemies.at(-1);
  let exploded = false;

  for (const [index, enemy] of enemies.entries()) {
    const burn = cast.ailment(enemy, 'burn', at);
    const field = fieldTargets.has(enemy) ? convergence : 0;
    const secondary = index === 1 ? resonance : 0;
    const edge =
      enemy === farthest && forestDistance(cast.aim, enemy) >= orbRadius * ARCANE.resonanceOuter
        ? cast.learned('Refraction', RANK.refraction, 0)
        : 0;
    const health = enemy.hitpoints;
    const amount = Math.min(health, cast.hit(enemy, scale * (1 + field + secondary + edge), at));

    if (!burn || !explosionScale || exploded) {
      continue;
    }

    exploded = true;
    const neighbors = cast.targets(enemy, ARCANE.explosionRadius).filter((other) => {
      return other !== enemy;
    });

    for (const other of neighbors.slice(0, ARCANE.explosionTargets)) {
      hitEnemy(
        cast.scene,
        other,
        amount * explosionScale,
        cast.player,
        at,
        undefined,
        'fire',
        false,
        'Unstable Magic',
        cast.stats,
        cast.context,
      );
    }
  }
}

export const mageAttacks: ReadonlyMap<string, (cast: CombatCast) => void> = new Map([
  [
    'Flame Burst',
    (cast) => {
      const enemy = cast.primary(FIRE.reach);

      if (!enemy) {
        return;
      }

      cast.hit(enemy, cast.at(RANK.flameDamage));
      cast.addAilment(enemy, 'burn', cast.at(RANK.flameStacks));
      const twin = cast.learned('Twin Embers', RANK.twinEmbers, 0);
      const neighbor = cast.targets(enemy, FIRE.embersRadius).find((other) => {
        return other !== enemy;
      });

      if (neighbor && twin) {
        cast.addAilment(neighbor, 'burn', twin);
      }
    },
  ],
  [
    'Firestorm',
    (cast) => {
      const ticks = FIRE.stormPulses;
      const refresh = cast.learned('Molten Ground', RANK.moltenGround, 0);
      cast.repeat(FIRE.pulseMs, ticks, (at) => {
        for (const enemy of cast
          .targets(cast.aim, cast.at(RANK.stormRadius))
          .slice(0, cast.at(RANK.stormTargets))) {
          cast.hit(enemy, cast.at(RANK.stormDamage), at);
          const existing = cast.ailment(enemy, 'burn', at)?.expiresAt;
          cast.addAilment(enemy, 'burn', 1, at);
          const entry = cast.ailment(enemy, 'burn', at);

          if (entry && existing && refresh && at === cast.now + ticks * FIRE.pulseMs) {
            entry.expiresAt = Math.max(existing, at + refresh);
          }
        }
      });
    },
  ],
  [
    'Meteor',
    (cast) => {
      cast.after(FIRE.meteorMs, (at) => {
        for (const enemy of cast
          .targets(cast.aim, FIRE.meteorRadius)
          .slice(0, cast.at(RANK.meteorTargets))) {
          cast.hit(enemy, cast.at(RANK.meteorDamage), at);
          cast.addAilment(enemy, 'burn', cast.at(RANK.meteorStacks), at);
        }
      });
    },
  ],
  [
    'Combustion',
    (cast) => {
      const enemy = cast.primary(FIRE.reach);
      const burn = enemy && cast.ailment(enemy, 'burn');

      if (enemy && burn) {
        cast.hit(enemy, cast.at(RANK.combustionDamage));
        cast.mark(
          enemy,
          'burn-tick',
          cast.at(RANK.combustionBonus),
          burn.expiresAt + 1,
          cast.at(RANK.combustionTicks),
        );
        const steady = cast.learned('Steady Flame', RANK.steadyFlame, 0);

        if (steady) {
          cast.mark(enemy, 'burn-first-tick', steady, burn.expiresAt + 1);
        }
      }
    },
  ],
  [
    'Prismatic Orb',
    (cast) => {
      const radius = cast.at(RANK.orbRadius) + cast.consumeMark(cast.player, 'singularity');
      arcaneHit(
        cast,
        cast.targets(cast.aim, radius),
        cast.at(RANK.orbDamage),
        cast.now,
        cast.reach(radius),
      );
    },
  ],
  [
    'Arcane Black Hole',
    (cast) => {
      battlefieldControl.blackHole(cast.scene, cast.player, cast.aim, cast.rank, cast.now);
      const duration = cast.at(ARCANE.fieldDurationMs);
      cast.visual(cast.aim, duration);
      const convergence = cast.learned('Convergence', RANK.convergence, 0);

      if (convergence) {
        cast.mark(cast.player, 'convergence', convergence, cast.now + duration);
      }

      const singularity = cast.learned('Singularity', RANK.singularity, 0);

      if (singularity) {
        cast.after(duration, (at) => {
          cast.mark(cast.player, 'singularity', singularity, at + ARCANE.singularityMs);
        });
      }
    },
  ],
  [
    'Arcane Lance',
    (cast) => {
      const residual = cast.consumeMark(cast.player, 'arcane-residual');
      const enemies = cast
        .forward(ARCANE.lanceRange, ARCANE.lanceHalfWidth)
        .slice(0, cast.at(RANK.lanceTargets));
      arcaneHit(cast, enemies, cast.at(RANK.lanceDamage) * (1 + residual), cast.now);
    },
  ],
  [
    'Arcane Collapse',
    (cast) => {
      cast.after(ARCANE.collapseMs, (at) => {
        arcaneHit(
          cast,
          cast.targets(cast.aim, cast.at(RANK.collapseRadius)),
          cast.at(RANK.collapseDamage),
          at,
        );
        const residual = cast.learned('Residual Energy', RANK.residualEnergy, 0);

        if (residual) {
          cast.mark(cast.player, 'arcane-residual', residual, at + ARCANE.followupMs);
        }
      });
    },
  ],
]);
