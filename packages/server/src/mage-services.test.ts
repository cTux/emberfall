import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  baseMod,
  createGame,
  ENCHANTING_STATION,
  GAME_MODS,
  itemPrice,
  ItemStat,
  Rarity,
  statValue,
} from '@emberfall/core';
import type { BackpackItem, ClientMessage, ServerMessage } from '@emberfall/core/contracts';
import { commitCharacterCommand } from './commands/character.ts';
import { hero, instance } from './item-rolls.fixture.ts';
import { freshProgress } from './characters.ts';
import { createRuntime } from './runtime.ts';
import { Peer } from './network/peer.ts';

test('different scrolls coexist, Power refreshes one deadline, and exact expiry removes its bonus', () => {
  const context = createGame([
    ...GAME_MODS,
    {
      id: 'test-armor-scroll',
      register(registries) {
        registries.items.register({
          id: 'armor-scroll',
          kind: 'consumable',
          name: 'Armor scroll',
          buff: { stat: 'armor', amount: 2, durationMs: 300_000 },
        });
      },
    },
  ]);
  const { characterStats, useBackpackItem } = context.rules;
  const player = hero();
  const start = 10_000;
  const initial = characterStats(player, start);
  player.backpack = [
    { id: 'power', itemId: 'power-scroll', quantity: 2 },
    { id: 'armor', itemId: 'armor-scroll', quantity: 1 },
  ];
  useBackpackItem(player, 'power', start);
  useBackpackItem(player, 'armor', start);
  useBackpackItem(player, 'power', start + 1000);
  assert.deepEqual(player.scrollBuffs, { 'power-scroll': 611_000, 'armor-scroll': 310_000 });
  assert.deepEqual(player.backpack, []);
  assert.equal(characterStats(player, 309_999).power, initial.power + 1);
  assert.equal(characterStats(player, 309_999).armor, initial.armor + 2);
  assert.equal(characterStats(player, 310_000).armor, initial.armor);
  assert.equal(characterStats(player, 610_999).power, initial.power + 1);
  assert.equal(characterStats(player, 611_000).power, initial.power);
  assert.equal(itemPrice({ itemId: 'power-scroll' }), 20);
});

test('enchants can duplicate a roll and replace it while preserving stars, identity and the original roll', () => {
  let random = 0;
  const { rules } = createGame(GAME_MODS, () => {
    return random;
  });
  const player = hero();
  const item: BackpackItem = {
    ...instance('warrior-sword', ItemStat.Power, Rarity.Uncommon),
    stars: 2,
  };
  player.backpack = [item];
  player.coins = 100;
  rules.enchantItem(player, item.id, null);
  assert.equal(item.enchant?.stat, ItemStat.Power);
  const revision = item.enchant.revision;
  assert.equal(player.coins, 50);
  assert.throws(() => {
    rules.enchantItem(player, item.id, null);
  }, /changed/);
  rules.useBackpackItem(player, item.id);
  const value = statValue(ItemStat.Power, Rarity.Uncommon);
  assert.equal(rules.characterStats(player).bonuses.power, value * 1.2 + value);

  random = 0.2;
  rules.enchantItem(player, item.id, revision, 'weapon');
  const rerolled = player.equipmentItems!.weapon;
  assert.equal(rerolled.id, item.id);
  assert.equal(rerolled.stars, 2);
  assert.deepEqual(rerolled.stats, item.stats);
  assert.notEqual(rerolled.enchant?.stat, item.enchant?.stat);
  assert.equal(player.coins, 0);
  assert.equal(rules.characterStats(player).bonuses.power, value * 1.2);
  assert.throws(() => {
    rules.enchantItem(player, item.id, rerolled.enchant!.revision, 'weapon');
  }, /Not enough gold/);
  assert(rules.progressSchema.safeParse(player).success);
});

test('failed saves preserve gold, gear and unconsumed scrolls', () => {
  const { rules } = createGame([baseMod]);
  const player = {
    ...hero(),
    ...freshProgress('warrior'),
    coins: 50,
    backpack: [
      { id: 'helmet', itemId: 'loot-helmet', quantity: 1 },
      { id: 'scroll', itemId: 'power-scroll', quantity: 1 },
    ],
  };
  const world = { id: 'village', merchant: rules.freshMerchant() };
  const before = structuredClone(player);
  const save = () => {
    throw new Error('test disk failure');
  };

  for (const message of [
    { type: 'useItem', id: 'scroll' },
    { type: 'enchantItem', id: 'helmet', revision: null },
  ] satisfies ClientMessage[]) {
    assert.throws(() => {
      commitCharacterCommand(message, player, world, player.id, {
        merchant: () => {
          return world.merchant;
        },
        save,
      });
    }, /Unable to save item action/);
    assert.deepEqual(player, before);
  }
});

test('only a living player at the village enchanting station can enchant owned equipment', async () => {
  const runtime = await createRuntime();
  const messages: ServerMessage[] = [];
  const peer = new Peer(
    (message) => {
      messages.push(message);
    },
    () => {},
  );

  try {
    runtime.connect(peer);
    const world = [...runtime.worlds.values()][0];
    peer.receive({ type: 'join', worldId: world.id, playerName: 'Enchant tester', password: '' });
    const player = [...world.players.values()][0];
    player.coins = 50;
    player.backpack = [{ id: 'owned', itemId: 'loot-helmet', quantity: 1 }];
    const command = { type: 'enchantItem', id: 'owned', revision: null } as const;
    const reject = (message: ClientMessage, reason: RegExp) => {
      const before = structuredClone(player);
      peer.receive(message);
      const last = messages.at(-1);
      assert(last?.type === 'error');
      assert.match(last.message, reason);
      assert.deepEqual(player, before);
    };

    reject(command, /enchanting station/);
    Object.assign(player, {
      x: ENCHANTING_STATION!.x,
      y: ENCHANTING_STATION!.y - 15,
      scene: 'forest',
    });
    reject(command, /enchanting station/);
    delete player.scene;
    player.hitpoints = 0;
    reject(command, /living/);
    player.hitpoints = player.maxHitpoints;
    reject({ ...command, id: 'unowned' }, /changed/);
    peer.receive(command);
    assert(player.backpack[0].enchant);
    assert.equal(player.coins, 0);
    reject(command, /changed/);
  } finally {
    await runtime.close();
  }
});
