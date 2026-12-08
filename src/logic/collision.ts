import type { Vec } from "../types";

// Positions are centers (Phaser's default origin of 0.5), sizes are full width/height.
// Two boxes overlap when, on BOTH axes, the gap between their centers is smaller
// than half of one size plus half of the other.
// Edges that only touch (gap exactly equal) do not count as overlapping.
export const overlaps = (aPos: Vec, aSize: Vec, bPos: Vec, bSize: Vec): boolean => {
  const gapX = Math.abs(aPos.x - bPos.x);
  const gapY = Math.abs(aPos.y - bPos.y);

  return gapX < (aSize.x + bSize.x) / 2 && gapY < (aSize.y + bSize.y) / 2;
};
