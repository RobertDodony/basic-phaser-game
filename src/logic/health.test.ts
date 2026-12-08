import { describe, expect, it } from "vitest";
import { isDead, takeDamage } from "./health";

describe("takeDamage", () => {
  it("subtracts the damage", () => {
    expect(takeDamage(5, 1)).toBe(4);
  });

  it("stops at 0 instead of going negative", () => {
    expect(takeDamage(1, 3)).toBe(0);
  });
});

describe("isDead", () => {
  it("is false while there is HP left", () => {
    expect(isDead(1)).toBe(false);
  });

  it("is true at 0 HP", () => {
    expect(isDead(0)).toBe(true);
  });
});
