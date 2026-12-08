import * as Phaser from "phaser";
import { swordPosition } from "../logic/combat";
import type { Vec } from "../types";

const SIZE = 30;
const COLOR = 0xd4d4d8; // iron grey
// Player half-size (25) + sword half-size (15) = 40 puts the edges touching;
// a little more leaves a small gap so the sword reads as "in front".
const REACH = 45;
const ACTIVE_MS = 150; // how long the blade stays out
const COOLDOWN_MS = 400; // from the start of one stab until the next is allowed

// The gladius stab: a small square hitbox that appears in front of the player.
// Created once and hidden; each stab shows it again for a moment.
export class Sword extends Phaser.GameObjects.Rectangle {
  private ready = true;
  // Locked in when the stab starts, so turning mid-stab doesn't swing the blade around.
  private facing: Vec = { x: 1, y: 0 };

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0, SIZE, SIZE, COLOR);
    scene.add.existing(this);
    this.setVisible(false);
  }

  stab(facing: Vec): void {
    if (!this.ready) {
      return; // still cooling down: ignore the press
    }

    this.ready = false;
    this.facing = facing;
    this.setVisible(true);

    // Phaser's setTimeout: runs on the scene's clock, so it pauses with the scene
    // and is cancelled automatically if the scene shuts down.
    this.scene.time.delayedCall(ACTIVE_MS, () => this.setVisible(false));
    this.scene.time.delayedCall(COOLDOWN_MS, () => {
      this.ready = true;
    });
  }

  // Only a blade that is out can hit anything.
  get striking(): boolean {
    return this.visible;
  }

  // Called by the scene every frame: keep the blade in front of the attacker.
  follow(attacker: Vec): void {
    const pos = swordPosition(attacker, this.facing, REACH);
    this.setPosition(pos.x, pos.y);
  }
}
