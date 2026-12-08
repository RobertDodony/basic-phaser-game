import type { Vec } from "../types";

export const distanceThisFrame = (speed: number, deltaMs: number): number =>
  speed * (deltaMs / 1000);

export const getDirection = (keys: {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}): Vec => {
  const direction: Vec = { x: 0, y: 0 };

  if (keys.up) {
    direction.y -= 1;
  }
  if (keys.down) {
    direction.y += 1;
  }
  if (keys.left) {
    direction.x -= 1;
  }
  if (keys.right) {
    direction.x += 1;
  }

  // Normalise: make the length 1 so diagonals aren't faster.
  const length = Math.hypot(direction.x, direction.y);

  if (length === 0) {
    return direction; // no keys held (or opposite keys cancel out); avoid dividing by 0
  }

  return { x: direction.x / length, y: direction.y / length };
};

// Knockback: move `target` `distance` pixels straight away from `source`.
// When they are exactly on top of each other there is no "away", so it stays put.
export const pushAway = (target: Vec, source: Vec, distance: number): Vec => {
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const gap = Math.hypot(dx, dy);

  if (gap === 0) {
    return { x: target.x, y: target.y };
  }

  return {
    x: target.x + (dx / gap) * distance,
    y: target.y + (dy / gap) * distance,
  };
};

// Which way the player is facing: the direction they are moving in,
// or, when standing still, the way they were already facing.
export const nextFacing = (direction: Vec, previous: Vec): Vec =>
  direction.x === 0 && direction.y === 0 ? previous : direction;

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

// Take one step from `from` toward `to`, covering at most `distance`.
// Close to the target, it lands exactly on it instead of overshooting
// (overshooting would make a chaser jitter back and forth around its target).
export const moveToward = (from: Vec, to: Vec, distance: number): Vec => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const gap = Math.hypot(dx, dy);

  if (gap <= distance) {
    return { x: to.x, y: to.y }; // also covers gap === 0, so we never divide by 0
  }

  // dx / gap and dy / gap are the direction with length 1, same idea as getDirection.
  return {
    x: from.x + (dx / gap) * distance,
    y: from.y + (dy / gap) * distance,
  };
};

// Keep a center point inside the screen, so the whole object stays visible.
export const clampToBounds = (pos: Vec, size: Vec, screen: Vec): Vec => {
  const halfWidth = size.x / 2;
  const halfHeight = size.y / 2;

  return {
    x: clamp(pos.x, halfWidth, screen.x - halfWidth),
    y: clamp(pos.y, halfHeight, screen.y - halfHeight),
  };
};
