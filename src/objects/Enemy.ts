import * as Phaser from "phaser";
import { takeDamage } from "../logic/health";
import { clampToBounds, pushAway } from "../logic/movement";
import { randomEdgePosition } from "../logic/spawn";
import { sizeOf } from "../logic/vec";
import type { Vec } from "../types";

const SIZE = 50;
const COLOR = 0x92400e; // barbarian brown
const SPEED = 150; // pixels per second, much slower than the player's 500
const MAX_HP = 3;
const KNOCKBACK = 60; // pixels

// A barbarian that walks straight at whatever it is chasing.
export class Enemy extends Phaser.GameObjects.Rectangle {
  declare body: Phaser.Physics.Arcade.Body; // same trick as in Player

  readonly points = 25; // more than a coin: fighting is riskier
  readonly damage = 1;
  hp = MAX_HP;

  // Starts at (0, 0); spawn() puts it in play.
  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0, SIZE, SIZE, COLOR);
    scene.add.existing(this);
    scene.physics.add.existing(this);
  }

  // Called by the scene every frame, like Player.move.
  // `target` is just a position, so the scene can pass the Player object directly.
  chase(target: Vec): void {
    // Points the velocity at the target with this speed (pixels per second).
    // Recalculated every frame, so it follows the player.
    this.scene.physics.moveToObject(this, target, SPEED);
  }

  hurt(amount: number): void {
    this.hp = takeDamage(this.hp, amount);
    // One quick blink (fade out and back) so the hit is visible.
    this.scene.tweens.add({ targets: this, alpha: 0.3, duration: 60, yoyo: true });
  }

  // Jump straight away from `source`, staying on screen.
  knockBack(source: Vec, screen: Vec): void {
    const pushed = pushAway(this, source, KNOCKBACK);
    const next = clampToBounds(pushed, sizeOf(this), screen);
    this.setPosition(next.x, next.y);
  }

  // Put this barbarian in play, whether it is brand new or reused from the pool:
  // walks in from a random screen edge, at full health.
  spawn(screen: Vec): void {
    const pos = randomEdgePosition(sizeOf(this), screen);
    this.setPosition(pos.x, pos.y);
    this.hp = MAX_HP;
    // A reused barbarian may still be mid-blink from its last life.
    this.scene.tweens.killTweensOf(this);
    this.setAlpha(1);
    this.setActive(true).setVisible(true);
    this.body.enable = true;
  }

  // Take it out of play, but keep the object so the group can reuse it.
  // `active: false` is what the group's getFirstDead() looks for.
  kill(): void {
    this.setActive(false).setVisible(false);
    // Physics doesn't look at `active` or `visible`: without this, a dead
    // barbarian would keep sliding along and shoving the living ones, invisibly.
    this.body.enable = false;
    this.body.setVelocity(0, 0);
  }
}
