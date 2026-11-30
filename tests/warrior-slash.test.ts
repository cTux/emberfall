import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLAYER_ATTACK_DURATION } from '../packages/core/src/index.ts';
import { drawPlayerAttack } from '../packages/client/src/draw-player-attack.ts';
import type { DrawingContext } from '../packages/client/src/rendering/drawing-context.ts';
import { hero } from '../packages/server/src/snapshots.fixture.ts';

test('the visible sword trail crosses the aim direction throughout the swing', () => {
  for (const attackAngle of [-Math.PI / 2, 0, Math.PI / 2, Math.PI]) {
    for (const progress of [0, 0.25, 0.5, 0.75, 0.99]) {
      let rotation = 0;
      let arc: number[] = [];
      const ctx = {
        save() {},
        restore() {},
        translate() {},
        rotate(angle: number) {
          rotation = angle;
        },
        beginPath() {},
        arc(_x: number, _y: number, _radius: number, start: number, end: number) {
          arc = [rotation + start, rotation + end];
        },
        stroke() {},
        fillRect() {},
      } as unknown as DrawingContext;

      drawPlayerAttack(
        ctx,
        { ...hero, attackAngle, attackAt: 0 },
        0,
        0,
        PLAYER_ATTACK_DURATION * progress,
        false,
        true,
      );

      assert.equal(arc.length, 2);
      assert(arc[0] <= attackAngle && attackAngle <= arc[1]);
      assert(
        arc.every((angle) => {
          return Math.cos(angle - attackAngle) > 0;
        }),
      );
    }
  }
});
