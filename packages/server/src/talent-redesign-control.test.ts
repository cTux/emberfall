import assert from 'node:assert/strict';
import test from 'node:test';
import { battlefieldControl } from '../../core/src/talent-redesign/battlefield-control.ts';
import { frostControl } from '../../core/src/talent-redesign/frost-control.ts';
import { player } from './player.fixture.ts';
import { arena } from './talents-arena.fixture.ts';

test('Black Hole moves an enemy per pulse and leaves a boss and attack windup alone', () => {
  const scene = arena();
  const mage = { ...player(1000, 1000), classId: 'mage' };
  const [target] = scene.enemies;
  const boss = { ...target, id: 2, kind: 'boss' as const };
  scene.enemies.push(boss);
  target.attack = { x: 1050, y: 1000, radius: 30, ranged: false, startedAt: 1000, endsAt: 2000 };
  battlefieldControl.blackHole(scene, mage, mage, 1, 1000);
  battlefieldControl.tick(scene, [mage], 1249);
  assert.equal(target.x, 1050);
  battlefieldControl.tick(scene, [mage], 1250);
  assert.ok(target.x < 1050);
  assert.equal(boss.x, 1050);
  assert.equal(target.attack.endsAt, 2000);
});

test('Freeze consumes ten owned Chill and gives other casters the same immunity window', () => {
  const [enemy] = arena().enemies;
  const mage = { ...player(1000, 1000), classId: 'mage' };
  const other = { ...mage, id: 'other' };
  frostControl.apply(enemy, mage, 9, 1000, 2);
  frostControl.apply(enemy, other, 8, 1000, 2);
  assert.equal(enemy.controlledUntil, undefined);
  frostControl.apply(enemy, mage, 1, 1200, 2);
  assert.equal(enemy.controlledUntil, 3200);
  assert.equal(frostControl.stacks(enemy, mage, 1200), 0);
  frostControl.apply(enemy, other, 10, 9199, 2);
  assert.equal(enemy.controlledUntil, 3200);
  frostControl.apply(enemy, other, 10, 9200, 1);
  assert.equal(enemy.controlledUntil, 10200);
});

test('an offset higher-rank Black Hole suppresses weaker overlapping pulses', () => {
  const scene = arena();
  const first = { ...player(1000, 1000), classId: 'mage' };
  const stronger = { ...first, id: 'second' };
  const [target] = scene.enemies;
  battlefieldControl.blackHole(scene, first, first, 1, 1000);
  battlefieldControl.blackHole(scene, stronger, stronger, 2, 1100);
  battlefieldControl.tick(scene, [first, stronger], 1250);
  assert.equal(target.x, 1050);
  battlefieldControl.tick(scene, [first, stronger], 1350);
  assert.equal(target.x, 1025);
});
