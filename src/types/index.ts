// `import type` is removed when compiling, so Phaser is never loaded at runtime.
// That keeps this file testable in Node (Vitest) without a browser.
import type * as Phaser from "phaser";

export type Vec = Phaser.Types.Math.Vector2Like;
