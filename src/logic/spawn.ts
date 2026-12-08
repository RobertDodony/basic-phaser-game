import type { Vec } from "../types";

// `random` returns a number from 0 (inclusive) to 1 (exclusive), like Math.random.
// Tests pass their own so the result is predictable.
type Random = () => number;

const randomBetween = (min: number, max: number, random: Random): number =>
  min + random() * (max - min);

// A random center point that keeps an object of `size` fully on screen.
export const randomPositionInBounds = (
  size: Vec,
  screen: Vec,
  random: Random = Math.random,
): Vec => ({
  x: randomBetween(size.x / 2, screen.x - size.x / 2, random),
  y: randomBetween(size.y / 2, screen.y - size.y / 2, random),
});
