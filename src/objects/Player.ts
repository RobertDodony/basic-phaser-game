import * as Phaser from "phaser";
import { takeDamage } from "../logic/health";
import { getDirection, nextFacing } from "../logic/movement";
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
  // Every game object has `body`, typed loosely (Arcade, static, Matter, or null).
  // `declare` only narrows the type to the body we create below. It must be
  // `declare`: a normal field here would be reset to undefined after super().
  declare body: Phaser.Physics.Arcade.Body;

  private readonly keys: Phaser.Types.Input.Keyboard.CursorKeys;

  // Direction with length 1 that the player last moved in. The scene reads it
  // to know where to swing the sword. Starts facing right.
  facing: Vec = { x: 1, y: 0 };
  hp = MAX_HP;
  private invulnerable = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, SIZE, SIZE, COLOR);
    scene.add.existing(this); // `new` alone doesn't put it on screen; this.add.rectangle did that for us before
    // Give it a physics body the size of the rectangle. From now on the
    // physics engine moves it, based on the velocity we set.
    scene.physics.add.existing(this);
    // Keeps the player on screen: the engine stops the body at the world's edges.
    this.body.setCollideWorldBounds(true);
    // In a collision the barbarians get pushed, never the player: a crowd
    // can't shove you around, but you can shoulder through them.
    this.body.pushable = false;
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
  move(): void {
    const direction = getDirection({
      up: this.keys.up.isDown,
      down: this.keys.down.isDown,
      left: this.keys.left.isDown,
      right: this.keys.right.isDown,
    });
    this.facing = nextFacing(direction, this.facing);

    // Velocity is in pixels per SECOND. The engine multiplies by the frame time
    // itself, so no delta here: frame-rate independence comes for free.
    this.body.setVelocity(direction.x * SPEED, direction.y * SPEED);
  }
}
