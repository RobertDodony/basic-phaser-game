import { describe, expect, it } from "vitest";
import { swordPosition } from "./combat";

const attacker = { x: 100, y: 100 };

describe("swordPosition", () => {
  it("puts the sword to the right when facing right", () => {
    expect(swordPosition(attacker, { x: 1, y: 0 }, 40)).toEqual({ x: 140, y: 100 });
  });

  it("puts the sword above when facing up (y grows downwards on screen)", () => {
    expect(swordPosition(attacker, { x: 0, y: -1 }, 40)).toEqual({ x: 100, y: 60 });
  });

  it("keeps the same reach on a diagonal", () => {
    const pos = swordPosition(attacker, { x: Math.SQRT1_2, y: Math.SQRT1_2 }, 40);

    expect(Math.hypot(pos.x - attacker.x, pos.y - attacker.y)).toBeCloseTo(40);
  });
});
