import { describe, expect, it } from "vitest";
import { overlaps } from "./collision";

const square = { x: 50, y: 50 };

describe("overlaps", () => {
  it("is true when the boxes are on top of each other", () => {
    expect(overlaps({ x: 100, y: 100 }, square, { x: 100, y: 100 }, square)).toBe(true);
  });

  it("is true when the boxes partly overlap", () => {
    expect(overlaps({ x: 100, y: 100 }, square, { x: 130, y: 120 }, square)).toBe(true);
  });

  it("is false when the boxes are far apart", () => {
    expect(overlaps({ x: 100, y: 100 }, square, { x: 500, y: 400 }, square)).toBe(false);
  });

  it("is false when they line up on y but are far apart on x", () => {
    expect(overlaps({ x: 100, y: 100 }, square, { x: 500, y: 100 }, square)).toBe(false);
  });

  it("is false when they line up on x but are far apart on y", () => {
    expect(overlaps({ x: 100, y: 100 }, square, { x: 100, y: 500 }, square)).toBe(false);
  });

  it("does not count edges that only touch", () => {
    // Centers 50 apart = exactly 25 + 25, so the edges meet but don't overlap.
    expect(overlaps({ x: 100, y: 100 }, square, { x: 150, y: 100 }, square)).toBe(false);
  });

  it("counts one pixel of overlap", () => {
    expect(overlaps({ x: 100, y: 100 }, square, { x: 149, y: 100 }, square)).toBe(true);
  });

  it("gives the same answer whichever box comes first", () => {
    const a = { x: 100, y: 100 };
    const b = { x: 140, y: 60 };

    expect(overlaps(a, square, b, square)).toBe(overlaps(b, square, a, square));
  });

  describe("with different sizes", () => {
    const big = { x: 100, y: 100 };
    const small = { x: 10, y: 10 };

    it("detects a small box inside a big one", () => {
      expect(overlaps({ x: 400, y: 300 }, big, { x: 420, y: 280 }, small)).toBe(true);
    });

    it("uses half of each size: 50 + 5 = 55 is the touching distance", () => {
      expect(overlaps({ x: 400, y: 300 }, big, { x: 454, y: 300 }, small)).toBe(true);
      expect(overlaps({ x: 400, y: 300 }, big, { x: 455, y: 300 }, small)).toBe(false);
    });
  });
});
