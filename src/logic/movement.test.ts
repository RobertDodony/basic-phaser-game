import { describe, expect, it } from "vitest";
import {
  clamp,
  clampToBounds,
  distanceThisFrame,
  getDirection,
  moveToward,
  nextFacing,
  pushAway,
} from "./movement";

// Every key released; override just the ones a test holds down.
const noKeys = { up: false, down: false, left: false, right: false };

describe("distanceThisFrame", () => {
  it("moves the full speed after one second", () => {
    expect(distanceThisFrame(200, 1000)).toBe(200);
  });

  it("covers the same distance per second at any frame rate", () => {
    for (const fps of [60, 120, 240, 480]) {
      const deltaMs = 1000 / fps;
      const perFrame = distanceThisFrame(200, deltaMs);
      expect(perFrame * fps).toBeCloseTo(200);
    }
  });

  it("does not move when no time has passed", () => {
    expect(distanceThisFrame(200, 0)).toBe(0);
  });
});

describe("getDirection", () => {
  it("is (0, 0) when no keys are held", () => {
    expect(getDirection(noKeys)).toEqual({ x: 0, y: 0 });
  });

  it.each([
    ["up", { x: 0, y: -1 }],
    ["down", { x: 0, y: 1 }],
    ["left", { x: -1, y: 0 }],
    ["right", { x: 1, y: 0 }],
  ] as const)("points %s with length 1", (key, expected) => {
    expect(getDirection({ ...noKeys, [key]: true })).toEqual(expected);
  });

  it("is not faster diagonally: length stays 1", () => {
    const direction = getDirection({ ...noKeys, down: true, right: true });

    expect(Math.hypot(direction.x, direction.y)).toBeCloseTo(1);
    expect(direction.x).toBeCloseTo(Math.SQRT1_2); // ≈ 0.707, not 1
    expect(direction.y).toBeCloseTo(Math.SQRT1_2);
  });

  it("cancels out opposite keys", () => {
    expect(getDirection({ ...noKeys, up: true, down: true })).toEqual({ x: 0, y: 0 });
    expect(getDirection({ ...noKeys, left: true, right: true })).toEqual({ x: 0, y: 0 });
  });

  it("never returns NaN, even with every key held", () => {
    const direction = getDirection({ up: true, down: true, left: true, right: true });

    expect(direction).toEqual({ x: 0, y: 0 });
  });
});

describe("pushAway", () => {
  it("pushes straight away from the source", () => {
    expect(pushAway({ x: 110, y: 100 }, { x: 100, y: 100 }, 50)).toEqual({ x: 160, y: 100 });
  });

  it("pushes exactly `distance` on a diagonal (3-4-5 triangle)", () => {
    const next = pushAway({ x: 3, y: 4 }, { x: 0, y: 0 }, 5);

    expect(next.x).toBeCloseTo(6);
    expect(next.y).toBeCloseTo(8);
  });

  it("stays put without NaN when on top of the source", () => {
    expect(pushAway({ x: 5, y: 5 }, { x: 5, y: 5 }, 50)).toEqual({ x: 5, y: 5 });
  });
});

describe("nextFacing", () => {
  const right = { x: 1, y: 0 };
  const up = { x: 0, y: -1 };

  it("faces the way the player is moving", () => {
    expect(nextFacing(up, right)).toEqual(up);
  });

  it("keeps the previous facing when standing still", () => {
    expect(nextFacing({ x: 0, y: 0 }, right)).toEqual(right);
  });

  it("can face diagonally", () => {
    const downRight = getDirection({ ...noKeys, down: true, right: true });

    expect(nextFacing(downRight, right)).toEqual(downRight);
  });
});

describe("clamp", () => {
  it("keeps values inside the range unchanged", () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it("raises values below the minimum", () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });

  it("lowers values above the maximum", () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe("moveToward", () => {
  it("steps straight toward a target on the same row", () => {
    expect(moveToward({ x: 0, y: 0 }, { x: 100, y: 0 }, 10)).toEqual({ x: 10, y: 0 });
  });

  it("covers exactly `distance` on a diagonal (3-4-5 triangle)", () => {
    // Target is 50 away along a 30/40 diagonal, so a step of 5 is (3, 4).
    const next = moveToward({ x: 0, y: 0 }, { x: 30, y: 40 }, 5);

    expect(next.x).toBeCloseTo(3);
    expect(next.y).toBeCloseTo(4);
  });

  it("lands on the target instead of overshooting it", () => {
    expect(moveToward({ x: 0, y: 0 }, { x: 3, y: 0 }, 10)).toEqual({ x: 3, y: 0 });
  });

  it("stays put without NaN when already on the target", () => {
    expect(moveToward({ x: 5, y: 5 }, { x: 5, y: 5 }, 10)).toEqual({ x: 5, y: 5 });
  });

  it("does not change the objects it was given", () => {
    const from = { x: 0, y: 0 };
    const to = { x: 100, y: 0 };
    moveToward(from, to, 10);

    expect(from).toEqual({ x: 0, y: 0 });
    expect(to).toEqual({ x: 100, y: 0 });
  });
});

describe("clampToBounds", () => {
  const size = { x: 50, y: 50 };
  const screen = { x: 800, y: 600 };

  it("leaves a position fully inside the screen alone", () => {
    expect(clampToBounds({ x: 400, y: 300 }, size, screen)).toEqual({ x: 400, y: 300 });
  });

  it("stops the center half a size away from the top-left edges", () => {
    expect(clampToBounds({ x: 0, y: 0 }, size, screen)).toEqual({ x: 25, y: 25 });
  });

  it("stops the center half a size away from the bottom-right edges", () => {
    expect(clampToBounds({ x: 999, y: 999 }, size, screen)).toEqual({ x: 775, y: 575 });
  });

  it("only corrects the axis that is out of bounds", () => {
    expect(clampToBounds({ x: -100, y: 300 }, size, screen)).toEqual({ x: 25, y: 300 });
  });

  it("does not change the position object it was given", () => {
    const pos = { x: -100, y: -100 };
    clampToBounds(pos, size, screen);

    expect(pos).toEqual({ x: -100, y: -100 });
  });
});
