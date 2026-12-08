# Basic Phaser Game

A small learning project: a TypeScript game built with Phaser 4, Vite, Vitest, oxlint and oxfmt, using pnpm.

The owner is learning Phaser step by step. Keep changes small, explain the Phaser concepts behind them, and don't add abstractions the game doesn't need yet.

## Commands

- `pnpm dev`: start the game at http://localhost:5173
- `pnpm check`: typecheck, lint, format check and tests. Run it before saying a change is done.
- `pnpm test`: Vitest in watch mode
- `pnpm lint:fix` / `pnpm format`: auto-fix lint problems / format all files

## Project layout

```
src/
  main.ts        creates the Phaser.Game (config only)
  scenes/        Phaser scenes: create the objects and wire their interactions
  objects/       Phaser game objects (classes extending Phaser.GameObjects.*)
  logic/         pure game logic + its *.test.ts files; never loads Phaser at runtime
  types/         shared types only (no runtime code)
```

- **Put logic in `src/logic/` and test it there.** These files run in Node under Vitest, which has no browser, so they must not load Phaser. `import type` from `"phaser"` is fine; oxlint fails on anything else.
- Scenes and objects stay thin: read Phaser state, call `logic/` functions, apply the result.
- Phaser classes (scenes, game objects) are only checked by running the game, so prefer moving testable decisions into `logic/`.

## Code conventions

- **Arrow functions everywhere:** `export const foo = (...) => ...`, never `function foo() {}`, and never `const foo = function () {}`. oxlint enforces the first and arrow callbacks; the second is on you.
  - Exception: class methods. Phaser calls `create()`, `update()` etc. as methods, so write them as normal methods, not arrow-function properties.
- **Type-only imports use `import type`:** `import type { Vec } from "../types"`. Enforced by oxlint and by `verbatimModuleSyntax` in tsconfig.
- Import Phaser as `import * as Phaser from "phaser"`.
- Positions are **centers** (Phaser's default origin of 0.5); sizes are full width/height. Text is the exception: it is positioned from its top-left corner.
- Vectors are plain `Vec` objects (`{ x, y }`) in `logic/`, not `Phaser.Math.Vector2`.
- Movement uses Arcade Physics: set a body's velocity (pixels per second) and let the engine move it, which is frame-rate independent for free. Touches are handled with `this.physics.add.overlap` / `collider` callbacks registered in `create()`. Anything still moved by hand must scale by `delta` (milliseconds).
- Game objects with a physics body narrow its type with `declare body: Phaser.Physics.Arcade.Body;`. It must be `declare`, not a normal field, which would overwrite the body Phaser sets.
- Reset scene state in `create()`, not in field initialisers, so scene restarts work.

## Phaser reference

Phaser 4 is new, and most examples online are for Phaser 3. Check the Phaser skills in `.claude/skills/` (installed from the `phaser` package) or `node_modules/phaser/types/phaser.d.ts` before relying on memory.
