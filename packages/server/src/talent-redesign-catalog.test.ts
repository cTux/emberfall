import assert from 'node:assert/strict';
import test from 'node:test';
import { redesignedTalents } from '../../core/src/talent-redesign/redesigned-talents.ts';

test('each class has ten two-rank talents in each of its four directions', () => {
  assert.deepEqual([...redesignedTalents.levels], [1, 3, 5, 7, 9, 11, 13, 15, 17, 19]);
  assert.equal(Object.keys(redesignedTalents.branches).length, 4);

  for (const branches of Object.values(redesignedTalents.branches)) {
    assert.equal(branches.length, 4);
    const talents = branches.flatMap((branch) => {
      assert.equal(branch.talents.length, redesignedTalents.levels.length);

      return [...branch.talents];
    });
    assert.equal(
      new Set(
        talents.map((talent) => {
          assert.equal(talent.ranks.length, 2);
          assert.notEqual(talent.ranks[0], talent.ranks[1]);

          return talent.name;
        }),
      ).size,
      40,
    );
  }
});
