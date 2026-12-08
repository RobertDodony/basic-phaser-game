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

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

// Keep a center point inside the screen, so the whole object stays visible.
export const clampToBounds = (pos: Vec, size: Vec, screen: Vec): Vec => {
  const halfWidth = size.x / 2;
  const halfHeight = size.y / 2;

  return {
    x: clamp(pos.x, halfWidth, screen.x - halfWidth),
    y: clamp(pos.y, halfHeight, screen.y - halfHeight),
  };
};
