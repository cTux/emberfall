import { wrap, wrappedDelta } from '@emberfall/core/geometry';
import { COLLISION } from '../definitions/collision.ts';
import { FOREST, forestTrees, moveForestActor } from '../scene.ts';
import { ARENA, TREES, moveActor } from '../world.ts';
import { VILLAGE_TREE } from '../village-tree.ts';

// Match the enemies' local lookahead so companions turn before reaching a trunk.
const TREE_LOOKAHEAD = 120;
// Start just outside the tangent so the next step clears the trunk.
const TURN_MARGIN = 0.1;
// Probe both sides in 30-degree steps when another trunk blocks the first tangent.
const TURN_STEP = Math.PI / 6;
// Search up to 120 degrees on each side to clear the trunk without reversing the chase.
const TURN_OFFSETS = [0, 1, -1, 2, -2, 3, -3, 4, -4] as const;

type Point = { x: number; y: number };
type Trunk = Point & { radius: number };

function nearbyTrunks(feet: Point, forest: boolean): Trunk[] {
  const world = forest ? FOREST : ARENA;
  const trees = forest ? forestTrees(feet.x, feet.y, TREE_LOOKAHEAD) : TREES;
  const trunkOffset = forest ? 0 : VILLAGE_TREE.trunkOffsetY;
  const trunks: Trunk[] = [];

  for (const tree of trees) {
    const x = wrappedDelta(tree.x, feet.x, world.width);
    const y = wrappedDelta(tree.y - trunkOffset, feet.y, world.height);
    const radius = tree.radius + COLLISION.companionRadius;

    if (Math.abs(x) < TREE_LOOKAHEAD + radius && Math.abs(y) < TREE_LOOKAHEAD + radius) {
      trunks.push({ x, y, radius });
    }
  }

  return trunks;
}

function steeringAngle(trunks: Trunk[], dx: number, dy: number, distance: number, travel: number) {
  const heading = Math.atan2(dy, dx);
  let firstEntry = Math.min(travel, TREE_LOOKAHEAD);
  let angle = heading;

  for (const { x, y, radius } of trunks) {
    const ahead = (x * dx + y * dy) / distance;
    const across = (y * dx - x * dy) / distance;

    if (ahead <= 0 || Math.abs(across) >= radius || Math.hypot(x - dx, y - dy) < radius) {
      continue;
    }

    const entry = ahead - Math.sqrt(radius ** 2 - across ** 2);

    if (entry >= firstEntry) {
      continue;
    }

    firstEntry = entry;
    const side = across > 0 ? -1 : 1;
    const clearance = Math.asin(Math.min(1, radius / Math.hypot(x, y)));
    angle = Math.atan2(y, x) + side * (clearance + TURN_MARGIN);
  }

  return angle;
}

function steeringObstacles(trunks: Trunk[]) {
  const obstacles = [...trunks];

  for (const [index, first] of trunks.entries()) {
    for (const second of trunks.slice(index + 1)) {
      const separation = Math.hypot(first.x - second.x, first.y - second.y);

      if (separation < first.radius + second.radius) {
        // Overlapping clearances leave no passage. Steer around both as one obstacle.
        obstacles.push({
          x: (first.x + second.x) / 2,
          y: (first.y + second.y) / 2,
          radius: Math.max(first.radius, second.radius) + separation / 2,
        });
      }
    }
  }

  return obstacles;
}

function clearStride(trunks: Trunk[], angle: number, stride: number, allowTurns: boolean) {
  for (const offset of TURN_OFFSETS) {
    const direction = angle + offset * TURN_STEP;
    const dx = Math.cos(direction);
    const dy = Math.sin(direction);
    const clear = trunks.every(({ x, y, radius }) => {
      const along = Math.min(stride, x * dx + y * dy);

      if (along <= 0) {
        return true;
      }

      // A spawn already overlapping a trunk may move outward.
      const clearance = Math.min(radius, Math.hypot(x, y));

      return Math.hypot(x - dx * along, y - dy * along) >= clearance;
    });

    if (clear) {
      return { x: dx * stride, y: dy * stride };
    }

    if (!allowTurns) {
      break;
    }
  }

  return undefined;
}

export function moveCompanion(
  position: Point,
  destination: Point,
  budget: number,
  stop: number,
  forest: boolean,
) {
  const world = forest ? FOREST : ARENA;
  const start = { x: position.x, y: wrap(position.y + COLLISION.feetOffset, world.height) };
  let feet = start;
  let remaining = budget;

  while (remaining > 0) {
    const dx = wrappedDelta(destination.x, feet.x, world.width);
    const dy = wrappedDelta(destination.y + COLLISION.feetOffset, feet.y, world.height);
    const distance = Math.hypot(dx, dy);
    const travel = distance - stop;

    if (travel <= 0) {
      break;
    }

    const trunks = nearbyTrunks(feet, forest);
    const angle = steeringAngle(steeringObstacles(trunks), dx, dy, distance, travel);
    const stride = Math.min(travel, remaining, COLLISION.companionRadius);
    // If the destination is inside a trunk, settle on the near side instead of circling it.
    const allowTurns = trunks.every(({ x, y, radius }) => {
      return Math.hypot(x - dx, y - dy) >= radius;
    });
    const step = clearStride(trunks, angle, stride, allowTurns);
    const next = step
      ? { x: wrap(feet.x + step.x, world.width), y: wrap(feet.y + step.y, world.height) }
      : forest
        ? moveForestActor(
            feet,
            Math.cos(angle) * stride,
            Math.sin(angle) * stride,
            COLLISION.companionRadius,
          )
        : moveActor(
            feet,
            Math.cos(angle) * stride,
            Math.sin(angle) * stride,
            COLLISION.companionRadius,
            true,
            false,
          );

    if (feet.x === next.x && feet.y === next.y) {
      break;
    }

    feet = next;
    remaining -= stride;
  }

  return feet === start
    ? position
    : { x: feet.x, y: wrap(feet.y - COLLISION.feetOffset, world.height) };
}
