import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIMENSION_IDS } from '@emberfall/core/contracts';
import { damagePerSecond, hitEnemy, recordCombatTotal } from '@emberfall/core';
import { sceneAction, tickScene, type SceneWorld } from './scenes.ts';
import { hero } from './scenes.fixture.ts';
import { scene as combatScene } from './classes.fixture.ts';

for (const dimension of DIMENSION_IDS) {
  test(`${dimension}: countdown entry, village return and late entry reset combat meters`, () => {
    const player = hero('p');
    player.autoAttack = false;
    const world: SceneWorld = { players: new Map([[player.id, player]]), skipTraining: true };
    const recordCombat = (now: number) => {
      const enemy = { id: 1, x: 0, y: 0, hitpoints: 100, angle: 0 };
      hitEnemy(combatScene(), enemy, 10, player, now);
      player.dps = damagePerSecond(player, now);
      recordCombatTotal(player, 'healingMeter', 5, now);
      recordCombatTotal(player, 'receivedMeter', 3, now);
    };

    const assertReset = (now: number) => {
      assert.equal(player.damageMeter, undefined);
      assert.equal(player.healingMeter, undefined);
      assert.equal(player.receivedMeter, undefined);
      assert.equal(player.dps, 0);
      assert.equal(damagePerSecond(player, now), 0);
    };

    sceneAction(
      world,
      player,
      { type: 'createScene', scene: 'Forest', difficulty: 'Easy', dimension },
      0,
    );
    sceneAction(world, player, { type: 'ready', ready: true }, 0);
    recordCombat(4999);
    tickScene(world, 4999, 0);
    assert.equal(player.damageMeter?.total, 10);
    tickScene(world, 5000, 0);
    assert.equal(player.dimension, dimension);
    assertReset(5000);

    recordCombat(5001);
    assert.equal(player.damageMeter?.total, 10);
    sceneAction(world, player, { type: 'leaveScene' }, 5002);
    assert.equal(player.dimension, undefined);
    assertReset(5002);

    const portal = hero('portal');
    player.x = portal.x;
    player.y = portal.y;
    recordCombat(5003);
    sceneAction(world, player, { type: 'joinScene' }, 5004);
    assert.equal(player.dimension, dimension);
    assertReset(5004);
  });
}
