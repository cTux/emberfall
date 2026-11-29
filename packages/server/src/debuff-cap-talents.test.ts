import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TALENT_COLUMNS,
  TALENT_TREE,
  canLearnTalent,
  createGame,
  GAME_MODS,
  hitWithWeapon,
  learnTalent,
  normalizeTalents,
  tickDebuffs,
} from '@emberfall/core';
import { applyTalentAilment } from '../../core/src/talent-effects.ts';
import { enemy, scene } from './classes.fixture.ts';
import { hero } from './talents.fixture.ts';

const talents = [
  ['warrior', 'Bloodletting', 'Bloodletting Mastery', 'bleed'],
  ['ranger', 'Venom', 'Concentrated Venom', 'poison'],
  ['mage', 'Fire', 'Stoked Flames', 'burn'],
  ['druid', 'Beastbond', 'Savage Wounds', 'bleed'],
] as const;

for (const [classId, branch, talent, kind] of talents) {
  test(`${classId} caps ${kind} from weapon and talent hits at 5, 10 and 15 per owner`, () => {
    const game = createGame(GAME_MODS, () => {
      return 0.09;
    });
    const node = TALENT_TREE.find((node) => {
      return node.classId === classId && node.name === talent;
    });
    assert.ok(node);
    assert.equal(node.kind, 'extension');
    assert.equal(TALENT_COLUMNS[classId][node.column], branch);
    assert.equal(node.level, 17);

    const player = { ...hero(classId), level: node.level };
    const teammate = { ...hero(classId), id: 'teammate' };
    assert.equal(canLearnTalent({ ...player, level: node.level - 1 }, node.id), false);
    assert.equal(canLearnTalent(player, node.id), true);

    for (const [rank, cap] of [5, 10, 15].entries()) {
      if (rank > 0) {
        learnTalent(player, node.id);
        normalizeTalents(player, classId);
        assert.equal(player.talents?.[node.id], rank);
      }

      const arena = scene();
      const target = enemy(1, 2480, 10000);
      arena.enemies = [target];

      for (let hit = 0; hit <= 15; hit++) {
        hitWithWeapon(
          arena,
          target,
          player,
          hit,
          kind,
          undefined,
          game.rules.characterStats(player),
          classId === 'druid',
          game,
        );
        hitWithWeapon(
          arena,
          target,
          teammate,
          hit + 1,
          kind,
          undefined,
          game.rules.characterStats(teammate),
          classId === 'druid',
          game,
        );
      }

      const [own, other] = target.debuffs!;
      assert.deepEqual([own.ownerId, own.stacks], [player.id, cap]);
      assert.deepEqual([other.ownerId, other.stacks], [teammate.id, 5]);
      assert.equal(target.debuffs!.length, 2);
      applyTalentAilment(target, player, kind, 3, 100);
      applyTalentAilment(target, teammate, kind, 3, 200);
      assert.equal(own.stacks, cap);
      assert.equal(other.stacks, 5);
      assert.equal(own.expiresAt, 5100);
      assert.equal(other.expiresAt, 5200);

      const damageStart = arena.damage.length;
      tickDebuffs(arena, [player, teammate], 1001, game);
      assert.deepEqual(
        arena.damage.slice(damageStart).map(({ ownerId, amount }) => {
          return [ownerId, amount];
        }),
        [
          [player.id, cap],
          [teammate.id, 5],
        ],
      );

      const talentTarget = enemy(2, 2480, 10000);
      applyTalentAilment(talentTarget, player, kind, cap + 1, 0);
      assert.equal(talentTarget.debuffs![0].stacks, cap);
    }

    const otherAilment = kind === 'poison' ? 'burn' : 'poison';
    const target = enemy(1, 2480, 10000);
    applyTalentAilment(target, player, otherAilment, 20, 0);
    applyTalentAilment(target, player, 'roots', 20, 0);
    assert.deepEqual(
      target.debuffs!.map(({ kind, stacks }) => {
        return [kind, stacks];
      }),
      [
        [otherAilment, 5],
        ['roots', 1],
      ],
    );
  });
}
