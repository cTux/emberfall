import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ServerMessage } from '@emberfall/core/contracts';
import { Peer } from './network/peer.ts';
import { createRuntime } from './runtime.ts';
import { CHAT_COOLDOWN_MS } from './runtime/limits.ts';

test('the gold command saves only the sender’s balance and rejects invalid or failed grants', async (t) => {
  const runtime = await createRuntime(':memory:');
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const world = [...runtime.worlds.values()][0];
  const connect = (name: string) => {
    const messages: ServerMessage[] = [];
    const peer = new Peer(
      (message) => {
        messages.push(message);
      },
      () => {},
    );
    runtime.connect(peer);
    peer.receive({ type: 'join', worldId: world.id, playerName: name, password: '' });
    const joined = messages.find((message) => {
      return message.type === 'joined';
    });
    assert(joined);

    return { peer, messages, joined, player: world.players.get(joined.playerId)! };
  };

  try {
    const alice = connect('Alice');
    const bob = connect('Bob');
    const send = (amount: string) => {
      t.mock.timers.setTime(Date.now() + CHAT_COOLDOWN_MS);
      alice.peer.receive({ type: 'chat', text: `/showmethemoney ${amount}` });

      return world.chat?.at(-1)?.text;
    };

    assert.equal(send('25'), 'Added 25 gold.');
    assert.equal(send('5'), 'Added 5 gold.');
    assert.equal(alice.player.coins, 30);
    assert.equal(alice.player.chat, undefined);
    assert.equal(bob.player.coins, 0);
    assert.equal(runtime.characters.load(alice.joined.characterToken).progress.coins, 30);
    const bobState = bob.messages.findLast((message) => {
      return message.type === 'state';
    });
    assert(bobState);
    assert(
      !bobState.world.chat?.some((message) => {
        return message.text.startsWith('Added ');
      }),
    );

    for (const invalid of ['', '0', '-1', '1.5', '1e3', '10 Bob', '9007199254740992']) {
      assert.match(send(invalid) ?? '', /positive whole amount/);
    }

    assert.match(send(String(Number.MAX_SAFE_INTEGER)) ?? '', /gold balance limit/);
    const failedSave = t.mock.method(runtime.characters, 'save', () => {
      throw new Error('Injected save failure');
    });
    assert.match(send('10') ?? '', /Unable to save the gold grant/);
    failedSave.mock.restore();
    assert.equal(alice.player.coins, 30);
    assert.equal(runtime.characters.load(alice.joined.characterToken).progress.coins, 30);
  } finally {
    t.mock.restoreAll();
    await runtime.close();
  }
});
