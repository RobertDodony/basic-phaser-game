import * as Phaser from "phaser";
import { clampToBounds, distanceThisFrame, getDirection } from "../logic/movement";
import { sizeOf } from "../logic/vec";
import type { Vec } from "../types";

const SIZE = 50;
const COLOR = 0x4ade80;
const SPEED = 500; // pixels per second

// The player is a Rectangle with its own keyboard controls.
// Extending a Phaser game object is the usual way to give it behaviour.
export class Player extends Phaser.GameObjects.Rectangle {
  private readonly keys: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, SIZE, SIZE, COLOR);
    scene.add.existing(this); // `new` alone doesn't put it on screen; this.add.rectangle did that for us before
    this.keys = scene.input.keyboard!.createCursorKeys();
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

    const next = clampToBounds(
      { x: this.x + direction.x * distance, y: this.y + direction.y * distance },
      sizeOf(this),
      screen,
    );
    this.setPosition(next.x, next.y);
  }
}
