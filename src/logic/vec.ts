import type { Vec } from "../types";

// Phaser game objects have `width`/`height`; the logic functions take sizes as a Vec.
export const sizeOf = (box: { width: number; height: number }): Vec => ({
  x: box.width,
  y: box.height,
});
