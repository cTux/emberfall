import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TALENT_TREE,
  TALENT_LEVELS,
  talentNodeId,
  talentRank,
  availableTalentPoints,
  canLearnTalent,
  learnTalent,
  normalizeTalents,
  characterStats,
} from '@emberfall/core';

import { hero, ability } from './talents.fixture.ts';

test('all classes have four ten-row specialization columns', () => {
  assert.equal(TALENT_TREE.length, 160);

  for (const classId of ['warrior', 'ranger', 'mage', 'druid']) {
    const nodes = TALENT_TREE.filter((node) => {
      return node.classId === classId;
    });
    assert.equal(nodes.length, 40);
    assert.equal(
      nodes.filter((node) => {
        return node.kind === 'ability';
      }).length,
      classId === 'mage' || classId === 'ranger' ? 15 : 16,
    );
    assert.deepEqual(
      nodes
        .filter((node) => {
          return node.column === 0;
        })
        .map((node) => {
          return node.level;
        }),
      TALENT_LEVELS,
    );
  }
});

test('one starting point, two ranks, level-only gates, no stat bonuses and no paragon points', () => {
  const player = hero();
  player.level = 1;
  assert.equal(availableTalentPoints(player), 1);
  const first = talentNodeId('warrior', 0, 0),
    high = talentNodeId('warrior', 2, 9);
  assert.equal(canLearnTalent(player, high), false);
  learnTalent(player, first);
  assert.equal(availableTalentPoints(player), 0);
  assert.throws(() => {
    return learnTalent(player, first);
  });
  player.level = 2;
  learnTalent(player, first);
  assert.equal(talentRank(player, first), 2);
  assert.throws(() => {
    return learnTalent(player, first);
  });
  player.level = 20;
  player.paragon = 999;
  learnTalent(player, high);
  assert.equal(availableTalentPoints(player), 17);
  assert.throws(() => {
    return learnTalent(player, talentNodeId('mage', 0, 0));
  });
  const learned = characterStats(player);
  assert.deepEqual(learned, characterStats({ ...player, talents: {} }));
});

test('a whole column costs exactly twenty points; mixing columns and inactive extensions is allowed', () => {
  for (const classId of ['warrior', 'ranger', 'mage', 'druid']) {
    const player = hero(classId);
    const column = classId === 'mage' ? 1 : 0;

    for (let row = 0; row < 10; row++) {
      for (let n = 0; n < 2; n++) {
        learnTalent(player, talentNodeId(classId, column, row));
      }
    }

    assert.equal(availableTalentPoints(player), 0);
    assert.throws(() => {
      return learnTalent(player, talentNodeId(classId, column === 0 ? 1 : 0, 0));
    });
  }

  const player = hero();
  learnTalent(player, talentNodeId('warrior', 0, 6));
  learnTalent(player, talentNodeId('warrior', 2, 8));
  assert.equal(availableTalentPoints(player), 18);
});

test('migration refunds old allocations once and repairs wrong-class, overbudget and locked ranks', () => {
  const player = hero();
  player.talentVersion = undefined;
  player.talents = { 'path-0-1': 1, strength: 99 };
  normalizeTalents(player, 'warrior');
  assert.deepEqual(player.talents, {});
  assert.equal(availableTalentPoints(player), 20);
  player.talentVersion = 2;
  player.talents = { 'v2:warrior:0:1': 2 };
  player.talentSlots = ['v2:warrior:0:1', null, null, null];
  normalizeTalents(player, 'warrior');
  assert.deepEqual(player.talents, {});
  assert.deepEqual(player.talentSlots, [null, null, null, null]);
  ability(player, 1, 1, 2);
  const snapshot = structuredClone(player);
  normalizeTalents(player, 'warrior');
  assert.deepEqual(player, snapshot);
  player.talents[talentNodeId('mage', 0, 0)] = 1;
  normalizeTalents(player, 'warrior');
  assert.deepEqual(player.talents, {});
  player.level = 1;
  player.talents = { [talentNodeId('warrior', 0, 9)]: 2 };
  normalizeTalents(player, 'warrior');
  assert.equal(availableTalentPoints(player), 1);
});
