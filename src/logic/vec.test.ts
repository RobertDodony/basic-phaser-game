import { describe, expect, it } from "vitest";
import { sizeOf } from "./vec";

describe("sizeOf", () => {
  it("turns width and height into a Vec", () => {
    expect(sizeOf({ width: 50, height: 20 })).toEqual({ x: 50, y: 20 });
  });
});
