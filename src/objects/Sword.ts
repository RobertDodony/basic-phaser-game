import * as Phaser from "phaser";
import { swordPosition } from "../logic/combat";
import type { Vec } from "../types";

const SIZE = 30;
const COLOR = 0xd4d4d8; // iron grey
// The blade covers 20 to 50 px in front of the player's center. Starting inside
// the player (half-size 25) means it still hits a barbarian standing right on top of us.
const REACH = 35;
const ACTIVE_MS = 150; // how long the blade stays out
const COOLDOWN_MS = 400; // from the start of one stab until the next is allowed

// The gladius stab: a small square hitbox that appears in front of the player.
// Created once and hidden; each stab shows it again for a moment.
export class Sword extends Phaser.GameObjects.Rectangle {
  readonly damage = 1;
  private ready = true;
  // Everything the current stab has hit. Emptied at the start of each stab.
  private readonly hitThisStab = new Set<Phaser.GameObjects.GameObject>();
  // Locked in when the stab starts, so turning mid-stab doesn't swing the blade around.
  private facing: Vec = { x: 1, y: 0 };

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0, SIZE, SIZE, COLOR);
    scene.add.existing(this);
    this.setVisible(false);
    // Like z-index: draw above everything at the default depth of 0,
    // whatever order the objects were created in.
    this.setDepth(1);
  }

  stab(facing: Vec): void {
    if (!this.ready) {
      return; // still cooling down: ignore the press
    }

    this.ready = false;
    this.hitThisStab.clear();
    this.facing = facing;
    this.setVisible(true);

    // Phaser's setTimeout: runs on the scene's clock, so it pauses with the scene
    // and is cancelled automatically if the scene shuts down.
    this.scene.time.delayedCall(ACTIVE_MS, () => this.setVisible(false));
    this.scene.time.delayedCall(COOLDOWN_MS, () => {
      this.ready = true;
    });
  }

  // Only a blade that is out can hit, and each stab hits each target once.
  // The blade overlaps for several frames; without this it would hit on every one.
  canHit(target: Phaser.GameObjects.GameObject): boolean {
    return this.visible && !this.hitThisStab.has(target);
  }

  markHit(target: Phaser.GameObjects.GameObject): void {
    this.hitThisStab.add(target);
  }

  // Called by the scene every frame: keep the blade in front of the attacker.
  follow(attacker: Vec): void {
    const pos = swordPosition(attacker, this.facing, REACH);
    this.setPosition(pos.x, pos.y);
  }
}
