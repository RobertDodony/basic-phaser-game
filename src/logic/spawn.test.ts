import { describe, expect, it } from "vitest";
import { randomEdgePosition, randomPositionInBounds } from "./spawn";

const size = { x: 50, y: 50 };
const screen = { x: 800, y: 600 };

// A fake `random` that returns the given values in order, one per call.
const sequence = (...values: number[]) => {
  let i = 0;
  return () => values[i++];
};

describe("randomEdgePosition", () => {
  // The first random value picks the edge, the second the spot along it (0.5 = middle).
  it.each([
    ["top", 0, { x: 400, y: -25 }],
    ["right", 0.25, { x: 825, y: 300 }],
    ["bottom", 0.5, { x: 400, y: 625 }],
    ["left", 0.75, { x: -25, y: 300 }],
  ] as const)("spawns in the middle of the %s edge", (_edge, edgeRoll, expected) => {
    expect(randomEdgePosition(size, screen, sequence(edgeRoll, 0.5))).toEqual(expected);
  });

  it("always starts fully off-screen with real randomness", () => {
    for (let i = 0; i < 1000; i++) {
      const pos = randomEdgePosition(size, screen);
      // Fully past one of the edges: its far side doesn't reach into the screen.
      const offScreen =
        pos.x + size.x / 2 <= 0 ||
        pos.x - size.x / 2 >= screen.x ||
        pos.y + size.y / 2 <= 0 ||
        pos.y - size.y / 2 >= screen.y;

      expect(offScreen).toBe(true);
    }
  });
});

describe("randomPositionInBounds", () => {
  it("uses the top-left limit when random gives 0", () => {
    expect(randomPositionInBounds(size, screen, () => 0)).toEqual({ x: 25, y: 25 });
  });

  it("uses the bottom-right limit when random gives (almost) 1", () => {
    const pos = randomPositionInBounds(size, screen, () => 0.999999);

    expect(pos.x).toBeCloseTo(775);
    expect(pos.y).toBeCloseTo(575);
  });

  it("uses the middle of the screen when random gives 0.5", () => {
    expect(randomPositionInBounds(size, screen, () => 0.5)).toEqual({ x: 400, y: 300 });
  });

  it("always keeps the whole object on screen with real randomness", () => {
    for (let i = 0; i < 1000; i++) {
      const pos = randomPositionInBounds(size, screen);

      expect(pos.x).toBeGreaterThanOrEqual(25);
      expect(pos.x).toBeLessThanOrEqual(775);
      expect(pos.y).toBeGreaterThanOrEqual(25);
      expect(pos.y).toBeLessThanOrEqual(575);
    }
  });
});
