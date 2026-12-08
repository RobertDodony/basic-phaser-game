import * as Phaser from "phaser";
import { takeDamage } from "../logic/health";
import { clampToBounds, distanceThisFrame, getDirection, nextFacing } from "../logic/movement";
import { sizeOf } from "../logic/vec";
import type { Vec } from "../types";

const SIZE = 50;
const COLOR = 0x4ade80;
const SPEED = 500; // pixels per second
const MAX_HP = 5;
const INVULNERABLE_MS = 1000; // after a hit, further hits are ignored for this long
const BLINK_MS = 100; // one fade out (or back in) while invulnerable

// The player is a Rectangle with its own keyboard controls.
// Extending a Phaser game object is the usual way to give it behaviour.
export class Player extends Phaser.GameObjects.Rectangle {
  private readonly keys: Phaser.Types.Input.Keyboard.CursorKeys;

  // Direction with length 1 that the player last moved in. The scene reads it
  // to know where to swing the sword. Starts facing right.
  facing: Vec = { x: 1, y: 0 };
  hp = MAX_HP;
  private invulnerable = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, SIZE, SIZE, COLOR);
    scene.add.existing(this); // `new` alone doesn't put it on screen; this.add.rectangle did that for us before
    this.keys = scene.input.keyboard!.createCursorKeys();
  }

  // True only on the first frame Space is held down, not every frame after.
  // JustDown "uses up" the press, so call this at most once per frame.
  pressedAttack(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys.space);
  }

  // Returns whether the hit landed: it doesn't while still invulnerable from the last one.
  hurt(amount: number): boolean {
    if (this.invulnerable) {
      return false;
    }

    this.hp = takeDamage(this.hp, amount);
    this.invulnerable = true;

    // A tween animates a property over time, like a CSS transition.
    // Fade to 20% and back (yoyo), repeated so the blinking lasts as long as
    // the invulnerability: (1 + repeat) × 2 × BLINK_MS = 5 × 200 = 1000 ms.
    this.scene.tweens.add({
      targets: this,
      alpha: 0.2,
      duration: BLINK_MS,
      yoyo: true,
      repeat: INVULNERABLE_MS / (BLINK_MS * 2) - 1,
    });
    this.scene.time.delayedCall(INVULNERABLE_MS, () => {
      this.invulnerable = false;
    });

    return true;
  }

  // Called by the scene every frame. Not named `update`, because game objects
  // already have an `update` method that Phaser treats differently.
  move(deltaMs: number, screen: Vec): void {
    const distance = distanceThisFrame(SPEED, deltaMs);
    const direction = getDirection({
      up: this.keys.up.isDown,
      down: this.keys.down.isDown,
      left: this.keys.left.isDown,
      right: this.keys.right.isDown,
    });
    this.facing = nextFacing(direction, this.facing);

    const next = clampToBounds(
      { x: this.x + direction.x * distance, y: this.y + direction.y * distance },
      sizeOf(this),
      screen,
    );
    this.setPosition(next.x, next.y);
  }
}
