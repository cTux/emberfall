import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FOREST,
  TALENT_TREE,
  TREES,
  WARDROBE,
  forestDistance,
  forestTrees,
  learnTalent,
  tickCompanion,
  wrap,
} from '@emberfall/core';
import { COLLISION } from '../../core/src/definitions/collision.ts';
import { VILLAGE_TREE } from '../../core/src/village-tree.ts';
import { arena, hero } from './talents.fixture.ts';

test('newly summoned talent companions follow out of the wardrobe without teleporting', () => {
  for (const [classId, bond] of [
    ['ranger', 'Boar Bond'],
    ['mage', 'Elemental Bond'],
  ] as const) {
    const owner = hero(classId);
    const talent = TALENT_TREE.find((node) => {
      return node.name === bond;
    })!;
    learnTalent(owner, talent.id);
    owner.scene = undefined;
    owner.x = WARDROBE.x;
    owner.y = WARDROBE.y - COLLISION.feetOffset;
    tickCompanion(owner, undefined, 0, 0);
    const companion = owner.bear!;
    assert.equal(companion.x, WARDROBE.x);

    owner.x += 120;

    for (let now = 50; now <= 2000; now += 50) {
      tickCompanion(owner, undefined, now, 0.05);
    }

    assert(forestDistance(companion, owner) <= 45.01, `${bond} must leave the wardrobe`);
    assert(forestDistance(companion, owner) > 0, `${bond} must walk to follow distance`);
  }
});

test('Bear detours around a village trunk instead of waiting for its owner to leave the leash', () => {
  const tree = TREES[0];
  const trunkY = tree.y - VILLAGE_TREE.trunkOffsetY;
  const owner = hero('druid');
  owner.scene = undefined;
  owner.x = tree.x - 90;
  owner.y = trunkY - COLLISION.feetOffset;
  tickCompanion(owner, undefined, 0, 0);
  const bear = owner.bear!;
  owner.x = tree.x + 90;

  for (let now = 50; now <= 2000; now += 50) {
    tickCompanion(owner, undefined, now, 0.05);
    assert(
      forestDistance({ x: tree.x, y: trunkY }, { x: bear.x, y: bear.y + COLLISION.feetOffset }) >=
        tree.radius + COLLISION.companionRadius - 1e-8,
    );
  }

  assert(forestDistance(bear, owner) <= 20.01, 'Bear must follow past the trunk');
  assert(forestDistance(bear, owner) > 0, 'Bear must walk to follow distance');
});

test('Boar and Bear can attack past a forest trunk across the wrap seam', () => {
  const tree = forestTrees(0, 400, 80).find((trunk) => {
    return trunk.x >= 0 && trunk.x < 80;
  })!;
  const bond = TALENT_TREE.find((node) => {
    return node.name === 'Boar Bond';
  })!;

  for (const [classId, stop] of [
    ['ranger', 45],
    ['druid', 20],
  ] as const) {
    const owner = hero(classId);

    if (classId === 'ranger') {
      learnTalent(owner, bond.id);
    }

    owner.x = wrap(tree.x - 90, FOREST.width);
    owner.y = tree.y - COLLISION.feetOffset;
    const scene = arena();
    const enemy = scene.enemies[0];
    enemy.x = tree.x + 90;
    enemy.y = owner.y;
    tickCompanion(owner, scene, 0, 0);
    const companion = owner.bear!;
    const tick = (now: number) => {
      const previous = { x: companion.x, y: companion.y };
      tickCompanion(owner, scene, now, 0.05);
      assert(forestDistance(companion, previous) <= 9 + 1e-8, 'companion must walk');
      assert(
        forestDistance(tree, { x: companion.x, y: companion.y + COLLISION.feetOffset }) >=
          tree.radius + COLLISION.companionRadius - 1e-8,
      );
    };

    for (let now = 50; now <= 2000; now += 50) {
      tick(now);
    }

    assert(enemy.hitpoints < 1000, `${classId} companion must reach and hit the enemy`);
    enemy.hitpoints = 0;

    for (let now = 2050; now <= 4000; now += 50) {
      tick(now);
    }

    assert(forestDistance(companion, owner) <= stop + 0.01, 'companion must return past the trunk');
  }
});
