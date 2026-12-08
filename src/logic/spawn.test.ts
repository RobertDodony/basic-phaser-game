import { describe, expect, it } from "vitest";
import { randomPositionInBounds } from "./spawn";

const size = { x: 50, y: 50 };
const screen = { x: 800, y: 600 };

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
