import { test } from 'node:test';
import assert from 'node:assert/strict';
import { itemComparison } from '../packages/client/src/item-comparison.ts';

const item = { id: 'new', itemId: 'loot-amulet', quantity: 1, stats: { expIncrease: 20 } };

test('comparison keeps a rolled bonus and its matching enchanted bonus on distinct rows', () => {
  const enchanted = {
    ...item,
    rarity: 'epic',
    stars: 5,
    stats: { power: 1.7 },
    enchant: { stat: 'power', revision: 'enchant' },
  };
  const { rows } = itemComparison(enchanted, {
    equipment: { amulet: item.itemId },
    equipmentItems: { amulet: { ...enchanted, id: 'equipped', stars: 0, enchant: undefined } },
  })!;

  assert.deepEqual(
    rows.filter((row) => {
      return row.label === 'Power';
    }),
    [
      { label: 'Power', value: '2.55', delta: { value: '+0.85', improved: true } },
      { label: 'Power', value: '1.7', delta: { value: '+1.7', improved: true }, enchanted: true },
    ],
  );
});

test('weapon comparison uses only the active range and never exposes attack-speed rows', () => {
  const weapon = { id: 'staff', itemId: 'mage-staff', quantity: 1 };

  for (const autoTarget of [true, false]) {
    const rows = itemComparison(weapon, { classId: 'mage', equipment: {}, autoTarget })!.rows;
    assert.equal(
      rows.filter((row) => {
        return row.label === 'Range';
      }).length,
      1,
    );
    assert.deepEqual(
      rows.find((row) => {
        return row.label === 'Range';
      }),
      autoTarget
        ? { label: 'Range', value: '250', delta: { value: '+250', improved: true } }
        : { label: 'Range', value: '1,000', delta: { value: '+1,000', improved: true } },
    );
    assert(
      !rows.some((row) => {
        return /second|manual/i.test(row.label);
      }),
    );
  }
});

test('starter weapon shows its own critical chance and the loss against improved gear', () => {
  const weapon = { id: 'sword', itemId: 'warrior-sword', quantity: 1 };
  const rows = itemComparison(weapon, {
    equipment: { weapon: weapon.itemId },
    equipmentItems: { weapon: { ...weapon, id: 'improved-sword', stars: 5 } },
  })!.rows;

  assert.deepEqual(
    rows.find((row) => {
      return row.label === 'Critical Chance';
    }),
    { label: 'Critical Chance', value: '5%', delta: { value: '-2.5%', improved: false } },
  );
  const cooldown = rows.find((row) => {
    return row.label === 'Cooldown';
  });
  assert.match(cooldown?.value ?? '', /^\d+(\.\d+)? sec$/);
  assert.match(cooldown?.delta?.value ?? '', /^\+\d+(\.\d+)? sec$/);
  assert.equal(cooldown?.delta?.improved, false);
});

test('item comparison shows unchanged base stats alongside gained and lost bonuses', () => {
  const comparison = itemComparison(item, {
    equipment: { amulet: 'loot-amulet' },
    equipmentItems: {
      amulet: { id: 'old', itemId: 'loot-amulet', quantity: 1, stats: { goldIncrease: 10 } },
    },
  });
  assert.deepEqual(comparison, {
    rows: [
      { label: 'Armor', value: '1', delta: undefined },
      { label: 'Exp increase', value: '20%', delta: { value: '+20%', improved: true } },
      { label: 'Gold increase', value: '0%', delta: { value: '-10%', improved: false } },
    ],
  });
});

test('empty slots, equal stats and flat bonuses retain their units', () => {
  assert.deepEqual(
    itemComparison({ ...item, stats: { armor: 2, moreProjectiles: 1 } }, { equipment: {} })?.rows,
    [
      { label: 'Armor', value: '1', delta: { value: '+1', improved: true } },
      { label: 'Armor', value: '2', delta: { value: '+2', improved: true } },
      { label: 'More projectiles', value: '1', delta: { value: '+1', improved: true } },
    ],
  );
  assert.deepEqual(
    itemComparison(item, { equipment: { amulet: item.itemId }, equipmentItems: { amulet: item } })
      ?.rows,
    [
      { label: 'Armor', value: '1', delta: undefined },
      { label: 'Exp increase', value: '20%', delta: undefined },
    ],
  );
});

test('resources and incompatible weapons have no comparison; stale instances are ignored', () => {
  assert.equal(itemComparison({ ...item, itemId: 'empty-bottle' }, {}), undefined);
  assert.equal(
    itemComparison({ ...item, itemId: 'mage-staff' }, { classId: 'warrior' }),
    undefined,
  );
  assert.equal(
    itemComparison(item, {
      equipment: { amulet: 'loot-amulet' },
      equipmentItems: { amulet: { ...item, itemId: 'loot-ring', stats: { goldIncrease: 99 } } },
    })?.rows.length,
    2,
  );
});
