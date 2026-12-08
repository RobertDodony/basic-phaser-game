import * as Phaser from "phaser";
import { clampToBounds, distanceThisFrame, getDirection } from "../movement";

export class MainScene extends Phaser.Scene {
  player!: Phaser.GameObjects.Rectangle;
  control!: Phaser.Types.Input.Keyboard.CursorKeys;

  create() {
    this.player = this.add.rectangle(40, 30, 50, 50, 0x4ade80);
    this.add.rectangle(100, 90, 50, 50, 0xff0000);
    this.control = this.input.keyboard!.createCursorKeys();
  }

  update(_time: number, delta: number): void {
    const speed = 200; // pixels per second
    const distance = distanceThisFrame(speed, delta);

    const direction = getDirection({
      up: this.control.up.isDown,
      down: this.control.down.isDown,
      left: this.control.left.isDown,
      right: this.control.right.isDown,
    });

    this.player.x += direction.x * distance;
    this.player.y += direction.y * distance;

    const clamped = clampToBounds(
      { x: this.player.x, y: this.player.y },
      { x: this.player.width, y: this.player.height },
      { x: this.scale.width, y: this.scale.height },
    );

    this.player.x = clamped.x;
    this.player.y = clamped.y;
  }
}
