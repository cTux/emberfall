import type { CombatCast } from './combat-cast.ts';
import { activePartyBuff } from './active-party-buff.ts';
import { warriorAttacks } from './warrior-attacks.ts';
import { warriorDefense } from './warrior-defense.ts';
import { rangerAttacks } from './ranger-attacks.ts';
import { rangerSupport } from './ranger-support.ts';
import { mageAttacks } from './mage-attacks.ts';
import { mageFrost } from './mage-frost.ts';
import { druidAttacks } from './druid-attacks.ts';
import { druidRestoration } from './druid-restoration.ts';
import { druidTrailwarden } from './druid-trailwarden.ts';
import { companionCommands } from './companion-commands.ts';
import { combatMemory } from './combat-memory.ts';

const commands = new Map([
  ...warriorAttacks,
  ...warriorDefense,
  ...rangerAttacks,
  ...rangerSupport,
  ...mageAttacks,
  ...mageFrost,
  ...druidAttacks,
  ...druidRestoration,
  ...druidTrailwarden,
  ...companionCommands,
]);
// Ranger's sequence rewards two different casts within the agreed five-second window.
const SEQUENCE_MS = 5000;
const positionedEffects = new Set([
  'Arcane Black Hole',
  'Warning Call',
  'Rallying Banner',
  'Wind Screen',
  'Mending Seed',
  'Renewal',
  'Safe Passage',
  'Bramble Gate',
  'Rally Point',
  'Elemental Flare',
]);

export function executeRedesignCast(cast: CombatCast) {
  if (
    activePartyBuff(
      cast.scene,
      cast.player,
      cast.node.name,
      cast.node.column,
      cast.rank,
      cast.players,
      cast.now,
    )
  ) {
    return true;
  }

  const command = commands.get(cast.node.name);

  if (!command) {
    return false;
  }

  if (!positionedEffects.has(cast.node.name)) {
    cast.visual();
  }

  command(cast);
  combatMemory.set(cast.scene, cast.player, `cast:${cast.node.name}`, {
    value: 1,
    remaining: 1,
    until: cast.now + SEQUENCE_MS,
  });

  return true;
}
