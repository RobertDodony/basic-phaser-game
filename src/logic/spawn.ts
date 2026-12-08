import type { Vec } from "../types";

// `random` returns a number from 0 (inclusive) to 1 (exclusive), like Math.random.
// Tests pass their own so the result is predictable.
type Random = () => number;

const randomBetween = (min: number, max: number, random: Random): number =>
  min + random() * (max - min);

// A random center point just outside one of the four screen edges: the object
// starts fully off-screen (touching the edge) and has to walk in.
export const randomEdgePosition = (size: Vec, screen: Vec, random: Random = Math.random): Vec => {
  const edge = Math.floor(random() * 4); // 0, 1, 2 or 3
  const along = random(); // how far along that edge, from 0 to 1

  switch (edge) {
    case 0: // top
      return { x: along * screen.x, y: -size.y / 2 };
    case 1: // right
      return { x: screen.x + size.x / 2, y: along * screen.y };
    case 2: // bottom
      return { x: along * screen.x, y: screen.y + size.y / 2 };
    default: // left
      return { x: -size.x / 2, y: along * screen.y };
  }
};

// A random center point that keeps an object of `size` fully on screen.
export const randomPositionInBounds = (
  size: Vec,
  screen: Vec,
  random: Random = Math.random,
): Vec => ({
  x: randomBetween(size.x / 2, screen.x - size.x / 2, random),
  y: randomBetween(size.y / 2, screen.y - size.y / 2, random),
});
