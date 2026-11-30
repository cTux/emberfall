import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LocalMovement } from '../../client/src/local-movement.ts';

import { FOREST, fireClassAttack } from '@emberfall/core';

import { fixture, frame } from '../../../tests/local-projectiles.fixture.ts';

test('confirmation preserves launch trajectory, suppresses duplicates and retires completed casts', async () => {
  const source = fixture(),
    movement = new LocalMovement('p', () => {});
  frame(movement, source, 0);
  movement.input(1, 0, 0);
  const cast = frame(movement, source, 100);
  const confirmed = structuredClone(source);
  confirmed.serverNow = 10100;
  confirmed.players[0].attackAt = 10100;
  fireClassAttack(confirmed.scene!, confirmed.players[0]);
  confirmed.scene!.playerShots!.push({
    ...confirmed.scene!.playerShots![0],
    ownerId: 'remote',
    id: 90,
  });
  const result = frame(movement, confirmed, 150);
  const local = result.scene.playerShots!.filter((s) => {
    return s.ownerId === 'p';
  });
  assert.equal(local.length, 2);
  assert(
    local.every((s) => {
      return s.x > cast.player.x;
    }),
    'confirmation cannot snap shots back to the server origin',
  );
  assert.equal(
    result.scene.playerShots!.filter((s) => {
      return s.ownerId === 'remote';
    }).length,
    1,
  );
  confirmed.scene!.playerShots = [];
  const completed = structuredClone(confirmed);
  completed.serverNow = 10150;
  assert.equal(frame(movement, completed, 200).scene.playerShots!.length, 0);
});

for (const targetId of [1, 3]) {
  test(`a server aim correction for target ${targetId} replaces the wrong heading without replaying`, async () => {
    const source = fixture(),
      movement = new LocalMovement('p', () => {});
    frame(movement, source, 0);
    frame(movement, source, 100);
    const reply = structuredClone(source);
    reply.serverNow = 10100;
    reply.players[0].attackAt = 10100;
    const player = reply.players[0];
    reply.scene!.enemies = [
      { ...reply.scene!.enemies[0], id: targetId, x: player.x, y: player.y - 100 },
    ];
    reply.players[0].attackAngle = fireClassAttack(reply.scene!, reply.players[0]);
    const result = frame(movement, reply, 150);
    const corrected = result.scene.playerShots!;
    assert.equal(corrected.length, 2);
    assert.equal(corrected[0].targetId, targetId);
    assert.equal(result.player.attackAngle, -Math.PI / 2);
    assert.deepEqual(
      corrected.map((shot) => {
        return shot.angle;
      }),
      reply.scene!.playerShots!.map((shot) => {
        return shot.angle;
      }),
    );
    const rejected = structuredClone(reply);
    rejected.scene!.playerShots = [];
    rejected.serverNow = 10150;
    assert.equal(frame(movement, rejected, 200).scene.playerShots!.length, 0);
  });
}

test('a late server cast retains its in-flight position and remaining range without relaunching', async () => {
  const source = fixture(),
    movement = new LocalMovement('p', () => {});
  source.scene!.enemies = [];
  frame(movement, source, 0);
  movement.input(1, 0, 0);
  assert.equal(frame(movement, source, 100).scene.playerShots!.length, 0);
  const reply = fixture();
  reply.serverNow = 10100;
  reply.players[0].attackAt = 10100;
  fireClassAttack(reply.scene!, reply.players[0]);

  for (const shot of reply.scene!.playerShots!) {
    shot.x += 80;
    shot.remaining -= 80;
  }

  const result = frame(movement, reply, 150);
  assert.equal(result.scene.playerShots!.length, 2);
  assert.deepEqual(
    result.scene.playerShots!.map((s) => {
      return [s.x, s.y, s.remaining];
    }),
    reply.scene!.playerShots!.map((s) => {
      return [s.x + result.player.x - reply.players[0].x, s.y, s.remaining];
    }),
  );
  assert.equal(frame(movement, reply, 200).scene.playerShots!.length, 2);

  for (let now = 250; now <= 650; now += 50) {
    frame(movement, reply, now);
  }

  assert.equal(frame(movement, reply, 650).scene.playerShots!.length, 0);
});

test('confirmation corrects projectiles when the caster crossed an unchanged target', () => {
  const source = fixture();
  const player = source.players[0];
  source.scene!.enemies = [{ id: 1, x: player.x + 15, y: player.y, hitpoints: 10, angle: 0 }];
  const movement = new LocalMovement('p', () => {});
  frame(movement, source, 0);
  const predicted = frame(movement, source, 100).scene.playerShots!;
  assert(
    predicted.every((shot) => {
      return Math.cos(shot.angle) > 0;
    }),
  );
  const reply = structuredClone(source);
  reply.serverNow = 10100;
  const caster = reply.players[0];
  caster.x += 30;
  caster.attackAt = reply.serverNow;
  caster.attackAngle = fireClassAttack(reply.scene!, caster);
  const corrected = frame(movement, reply, 150);

  assert.equal(corrected.player.attackAngle, Math.PI);
  assert.equal(corrected.scene.playerShots!.length, 2);
  assert(
    corrected.scene.playerShots!.every((shot) => {
      return Math.cos(shot.angle) < 0;
    }),
  );
});

test('newly confirmed moving casts attach once to the displayed pose in both areas and across seams', () => {
  for (const training of [false, true]) {
    for (const delay of [50, 200, 700]) {
      const source = fixture('mage', training);
      source.players[0].x = FOREST.width - 5;
      source.players[0].attackAt = undefined;
      const movement = new LocalMovement('p', () => {});
      frame(movement, source, 0);
      movement.input(1, 0, 0);

      for (let t = 50; t < delay; t += 50) {
        frame(movement, source, t);
      }

      const reply = structuredClone(source);
      reply.serverNow! += delay;
      reply.players[0].attackAt = reply.serverNow;
      reply.players[0].autoTarget = false;
      reply.players[0].aimX = 200;
      reply.players[0].aimY = reply.players[0].y;
      fireClassAttack((training ? reply.training : reply.scene)!, reply.players[0]);
      const result = frame(movement, reply, delay);
      assert.equal(result.scene.playerShots!.length, 2);

      for (const shot of result.scene.playerShots!) {
        assert(Math.abs(shot.x - result.player.x) < 1e-8);
        assert.equal(shot.y, result.player.y);
      }

      const next = frame(movement, reply, delay + 10);
      assert.equal(next.scene.playerShots!.length, 2);
      assert(next.scene.playerShots![0].remaining < result.scene.playerShots![0].remaining);
      assert.equal((training ? reply.training : reply.scene)!.playerShots![0].x, FOREST.width - 5);
    }
  }
});

test('confirmation cannot bend a moving cast or rebind its surviving projectile to a sibling', () => {
  for (const training of [false, true]) {
    const source = fixture('ranger', training);
    const movement = new LocalMovement('p', () => {});
    frame(movement, source, 0);
    movement.input(0, 1, 0);
    const cast = frame(movement, source, 100);
    const angles = cast.scene.playerShots!.map((s) => {
      return s.angle;
    });
    const reply = structuredClone(source);
    reply.serverNow = 10100;
    reply.players[0].attackAt = 10100;
    const scene = (training ? reply.training : reply.scene)!;
    fireClassAttack(scene, reply.players[0]);
    assert.notEqual(scene.playerShots![0].angle, angles[0]);
    assert.deepEqual(
      frame(movement, reply, 150).scene.playerShots!.map((s) => {
        return s.angle;
      }),
      angles,
    );
    const next = structuredClone(reply);
    next.serverNow = 10150;
    const nextScene = (training ? next.training : next.scene)!;
    nextScene.playerShots!.shift();
    const remaining = frame(movement, next, 200).scene.playerShots!;
    assert.equal(remaining.length, 1);
    assert.equal(remaining[0].id, nextScene.playerShots![0].id);
    assert.equal(remaining[0].angle, angles[1]);
    assert.equal(frame(movement, next, 220).scene.playerShots![0].angle, angles[1]);
  }
});
