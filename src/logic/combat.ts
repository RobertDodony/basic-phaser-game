import type { Vec } from "../types";

// Center of the sword's hitbox: `reach` pixels in front of the attacker's center.
// `facing` has length 1, so the reach is the same in all 8 directions.
export const swordPosition = (attacker: Vec, facing: Vec, reach: number): Vec => ({
  x: attacker.x + facing.x * reach,
  y: attacker.y + facing.y * reach,
});
