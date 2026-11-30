import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  randomSource,
  Rarity,
  ItemStat,
  itemTypeStats,
  statValue,
  GEAR_DEFINITIONS,
  hitWithWeapon,
  hitEnemy,
  setRewardPlayers,
  learnTalent,
  equipTalent,
  talentNodeId,
  castTalentAbility,
  TALENT_TREE,
} from '@emberfall/core';

import { frostControl } from '../../core/src/talent-redesign/frost-control.ts';
import { tickTalentEffects } from '../../core/src/talents/tick-talent-effects.ts';
import { hero, instance, equip, arena } from './item-rolls.fixture.ts';

test('Additional Attack still applies to weapon hits without multiplying named cleaves', (t) => {
  t.mock.method(randomSource, 'next', () => {
    return 0.5;
  });
  const attacker = hero();
  equip(attacker, 'weapon', 'warrior-sword', ItemStat.AdditionalAttack);
  const scene = arena(false);
  const enemy = { id: 1, x: attacker.x + 30, y: attacker.y, hitpoints: 1000, angle: 0 };
  scene.enemies = [enemy];
  hitWithWeapon(scene, enemy, attacker, 1000);
  assert.equal(scene.damage.length, 2);
  const node = talentNodeId('warrior', 0, 1);
  learnTalent(attacker, node);
  equipTalent(attacker, 0, node);
  assert(
    castTalentAbility(
      scene,
      attacker,
      {
        slot: 0,
        classId: 'warrior',
        epoch: scene.id,
        aimX: enemy.x,
        aimY: enemy.y,
      },
      2000,
    ),
  );
  assert.equal(scene.damage.length, 3);
});

test('one Range roll increases both reach and blast radius of Prismatic Orb', () => {
  const attacker = hero('mage');
  equip(attacker, 'weapon', 'mage-staff', ItemStat.Range);
  const node = talentNodeId('mage', 1, 1);
  learnTalent(attacker, node);
  equipTalent(attacker, 0, node);
  attacker.autoTarget = true;
  const scene = arena(false);
  const primary = { id: 1, x: attacker.x + 800, y: attacker.y, hitpoints: 1000, angle: 0 };
  const side = { ...primary, id: 2, y: primary.y + 110 };
  scene.enemies = [primary, side];
  assert(
    castTalentAbility(
      scene,
      attacker,
      {
        slot: 0,
        classId: 'mage',
        epoch: scene.id,
        aimX: 0,
        aimY: 0,
      },
      1000,
    ),
  );
  assert.ok(primary.hitpoints < 1000);
  assert.ok(side.hitpoints < 1000);
});

test('Frozen Perimeter follows the Range-scaled Frost Nova radius', () => {
  const mage = hero('mage');
  equip(mage, 'amulet', 'loot-amulet', ItemStat.Range);
  const nova = TALENT_TREE.find((node) => {
    return node.name === 'Frost Nova';
  })!;
  const perimeter = TALENT_TREE.find((node) => {
    return node.name === 'Frozen Perimeter';
  })!;
  learnTalent(mage, nova.id);
  learnTalent(mage, perimeter.id);
  equipTalent(mage, 0, nova.id);
  const scene = arena(false);
  const enemy = { id: 1, x: mage.x + 140, y: mage.y, hitpoints: 1000, angle: 0 };
  scene.enemies = [enemy];
  const cast = { slot: 0, classId: 'mage', epoch: scene.id, aimX: mage.x, aimY: mage.y };
  assert(castTalentAbility(scene, mage, cast, 1000));
  assert.equal(frostControl.stacks(enemy, mage, 1000), 3);
  tickTalentEffects(scene, [mage], 2000);
  assert.equal(frostControl.stacks(enemy, mage, 2000), 4);
});

test('whole party bonuses add once at drop generation, with guaranteed extras and fractional chance; training stays reward-free', (t) => {
  const killer = hero();
  killer.partyId = 'party';
  const member = hero('mage', 'support');
  member.partyId = 'party';
  member.scene = undefined;
  const stranger = hero('mage', 'stranger');

  for (const player of [killer, member, stranger]) {
    for (const [slot, itemId] of [
      ['helmet', 'loot-helmet'],
      ['bodyArmor', 'loot-bodyArmor'],
      ['leggings', 'loot-leggings'],
      ['boots', 'loot-boots'],
      ['amulet', 'loot-amulet'],
      ['ring', 'loot-ring'],
    ]) {
      const item = instance(itemId, ItemStat.GoldIncrease);
      item.stats = {
        goldIncrease: 20,
        expIncrease: 40,
        [itemTypeStats[GEAR_DEFINITIONS[itemId].gearType][0]]: statValue(
          itemTypeStats[GEAR_DEFINITIONS[itemId].gearType][0],
          Rarity.Legendary,
        ),
      };
      player.equipment![slot] = itemId;
      player.equipmentItems = { ...player.equipmentItems, [slot]: item };
    }
  }

  for (const [roll, expectedGold, expectedXp] of [
    [0.3, 4, 6],
    [0.9, 3, 5],
  ] as const) {
    const scene = arena(false);
    setRewardPlayers(scene, [killer, member, member, stranger]);
    // Gold gate succeeds, then the two independent bonus remainder rolls use the selected value.
    const values = [roll, 0, roll, 0.99];
    t.mock.method(randomSource, 'next', () => {
      return values.shift() ?? 0.99;
    });
    const target = { id: 1, x: 2400, y: 1280, hitpoints: 1, angle: 0 };
    hitEnemy(scene, target, 1, killer, 1000);
    assert.equal(
      scene.drops!.filter((drop) => {
        return drop.kind === 'gold';
      }).length,
      expectedGold,
    );
    assert.equal(
      scene.drops!.filter((drop) => {
        return drop.kind === 'experience';
      }).length,
      expectedXp,
    );
    hitEnemy(scene, target, 1, killer, 1000);
    assert.equal(scene.drops!.length, expectedGold + expectedXp);
    t.mock.restoreAll();
  }

  const scene = arena();
  setRewardPlayers(scene, [killer, member]);
  hitEnemy(scene, { id: 1, x: 2400, y: 1280, hitpoints: 1, angle: 0 }, 1, killer, 1000);
  assert.equal(scene.drops?.length ?? 0, 0);
});
