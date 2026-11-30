import assert from 'node:assert/strict';
import test from 'node:test';
import {
  castTalentAbility,
  createGame,
  equipTalent,
  learnTalent,
  TALENT_TREE,
  FOREST,
} from '@emberfall/core';
import { GAME_MODS } from '../../core/src/mods/index.ts';
import { tickCompanion } from '../../core/src/simulation/companion.ts';
import { tickPlayerShots } from '../../core/src/combat/tick-player-shots.ts';
import { tickTalentEffects } from '../../core/src/talents/tick-talent-effects.ts';
import { combatMemory } from '../../core/src/talent-redesign/combat-memory.ts';
import { arena, hero } from './talents.fixture.ts';

const now = 1000;

function nodeNamed(name: string) {
  return TALENT_TREE.find((node) => {
    return node.name === name;
  })!;
}

test('Fire Elemental pulses across the wrap seam, damages bosses, and stops when passive or recalled', () => {
  const mage = hero('mage');
  const scene = arena();
  const rules = createGame(GAME_MODS, () => {
    return 0.99;
  });
  mage.x = FOREST.width - 10;
  const boss = { ...scene.enemies[0], x: 70, kind: 'boss' } as const;
  const edge = { ...boss, id: 2, x: mage.x, y: mage.y + 90, kind: 'normal' } as const;
  const outside = { ...edge, id: 3, y: edge.y + 1 };
  scene.enemies = [boss, edge, outside];
  learnTalent(mage, nodeNamed('Elemental Bond').id);

  const power = rules.rules.characterStats(mage, now).power;
  tickCompanion(mage, scene, now, 0, rules);
  assert.equal(boss.hitpoints, 1000 - power * 0.4);
  assert.equal(edge.hitpoints, boss.hitpoints);
  assert.equal(outside.hitpoints, 1000);
  assert.equal(mage.damageMeter?.abilities['Fire Elemental'].damage, power * 0.4 * 2);
  const firstHit = boss.hitpoints;
  learnTalent(mage, nodeNamed('Ember Aura').id);
  tickCompanion(mage, scene, now + 999, 0, rules);
  assert.equal(boss.hitpoints, firstHit);
  tickCompanion(mage, scene, now + 1000, 0, rules);
  assert.equal(boss.hitpoints, firstHit - power * 0.55);
  assert.equal(combatMemory.slowFraction(boss, now + 1000), 0);
  assert.equal(combatMemory.slowFraction(edge, now + 1000), 0.2);

  const afterPulse = boss.hitpoints;
  const recall = nodeNamed('Recall Elemental');
  learnTalent(mage, recall.id);
  equipTalent(mage, 0, recall.id);
  const command = { slot: 0, classId: 'mage', epoch: scene.id, aimX: boss.x, aimY: boss.y };
  assert.equal(castTalentAbility(scene, mage, command, now + 1900, rules), true);
  tickCompanion(mage, scene, now + 2000, 0, rules);
  assert.equal(boss.hitpoints, afterPulse);
  assert.equal(mage.bear?.returning, true);

  mage.tactics = { ...mage.tactics!, stance: 'passive' };
  tickCompanion(mage, scene, now + 4000, 0, rules);
  assert.equal(boss.hitpoints, afterPulse);

  mage.tactics = undefined;
  mage.equipment = {};
  tickCompanion(mage, scene, now + 5000, 0, rules);
  assert.equal(boss.hitpoints, afterPulse);
  assert.equal(mage.bear?.returning, true);
});

test('the Fire Elemental can land a melee attack after approaching at an angle', () => {
  const mage = hero('mage');
  const scene = arena();
  Object.assign(mage, { x: 2000, y: 2500 });
  Object.assign(scene.enemies[0], { x: 2105, y: 2600 });
  learnTalent(mage, nodeNamed('Elemental Bond').id);

  for (let frame = 0; frame < 100; frame++) {
    tickCompanion(mage, scene, now + frame * 50, 0.05);
  }

  assert.ok(mage.bear?.attackAt !== undefined);
});

test('both Imp bolts hit a small target near maximum range and credit the Imp', () => {
  const mage = hero('mage');
  const scene = arena();
  const rules = createGame(GAME_MODS, () => {
    return 0.99;
  });
  Object.assign(scene.enemies[0], { archetype: 'runner', x: mage.x + 250, y: mage.y });
  const imp = nodeNamed('Summon Imp');
  learnTalent(mage, imp.id);
  equipTalent(mage, 0, imp.id);
  const command = { slot: 0, classId: 'mage', epoch: scene.id, aimX: mage.x + 250, aimY: mage.y };
  assert.equal(castTalentAbility(scene, mage, command, now, rules), true);
  tickCompanion(mage, scene, now, 0, rules);
  assert.equal(scene.playerShots?.length, 2);
  tickPlayerShots(scene, [mage], now + 1000, 1, rules);
  assert.equal(scene.damage.length, 2);
  assert.equal(
    mage.damageMeter?.abilities.Imp.damage,
    rules.rules.characterStats(mage, now).power * 1.7,
  );
  tickCompanion(mage, scene, now + 1249, 0, rules);
  assert.equal(scene.playerShots?.length, 0);
  tickCompanion(mage, scene, now + 1250, 0, rules);
  assert.equal(scene.playerShots?.length, 2);
});

test('Meteor deals delayed direct damage under its own meter entry and still applies Burn', () => {
  const mage = hero('mage');
  const scene = arena();
  const rules = createGame(GAME_MODS, () => {
    return 0.99;
  });
  const meteor = nodeNamed('Meteor');
  learnTalent(mage, meteor.id);
  equipTalent(mage, 0, meteor.id);
  const command = { slot: 0, classId: 'mage', epoch: scene.id, aimX: 1050, aimY: 1000 };
  assert.equal(castTalentAbility(scene, mage, command, now, rules), true);
  tickTalentEffects(scene, [mage], now + 749);
  assert.equal(scene.enemies[0].hitpoints, 1000);
  tickTalentEffects(scene, [mage], now + 750);
  assert.equal(
    mage.damageMeter?.abilities.Meteor.damage,
    rules.rules.characterStats(mage, now).power * 3.6,
  );
  assert.equal(scene.enemies[0].debuffs?.[0]?.kind, 'burn');
});
