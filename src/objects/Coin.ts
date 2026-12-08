import * as Phaser from "phaser";
import { randomPositionInBounds } from "../logic/spawn";
import { sizeOf } from "../logic/vec";
import type { Vec } from "../types";

const SIZE = 50;
const COLOR = 0xff0000;

export class Coin extends Phaser.GameObjects.Rectangle {
  readonly points = 10;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, SIZE, SIZE, COLOR);
    scene.add.existing(this);
    // Only so the engine can detect overlaps with it; it never moves by itself.
    scene.physics.add.existing(this);
  }

  // Jump to a random spot that is fully on screen.
  respawn(screen: Vec): void {
    const pos = randomPositionInBounds(sizeOf(this), screen);
    this.setPosition(pos.x, pos.y);
  }
}
