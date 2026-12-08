import * as Phaser from "phaser";
import { distanceThisFrame, moveToward } from "../logic/movement";
import { randomPositionInBounds } from "../logic/spawn";
import { sizeOf } from "../logic/vec";
import type { Vec } from "../types";

const SIZE = 50;
const COLOR = 0x92400e; // barbarian brown
const SPEED = 150; // pixels per second, much slower than the player's 500

// A barbarian that walks straight at whatever it is chasing.
export class Enemy extends Phaser.GameObjects.Rectangle {
  readonly points = 25; // more than a coin: fighting is riskier

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, SIZE, SIZE, COLOR);
    scene.add.existing(this);
  }

  // Called by the scene every frame, like Player.move.
  // `target` is just a position, so the scene can pass the Player object directly.
  chase(target: Vec, deltaMs: number): void {
    const next = moveToward(this, target, distanceThisFrame(SPEED, deltaMs));
    this.setPosition(next.x, next.y);
  }

  respawn(screen: Vec): void {
    const pos = randomPositionInBounds(sizeOf(this), screen);
    this.setPosition(pos.x, pos.y);
  }
}
