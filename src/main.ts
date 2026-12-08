import * as Phaser from "phaser";

class MainScene extends Phaser.Scene {
  player!: Phaser.GameObjects.Rectangle;
  control!: Phaser.Types.Input.Keyboard.CursorKeys;
  direction!: Phaser.Math.Vector2;

  create() {
    this.player = this.add.rectangle(40, 30, 50, 50, 0x4ade80);
    this.add.rectangle(100, 90, 50, 50, 0xff0000);
    this.control = this.input.keyboard!.createCursorKeys();
    this.direction = new Phaser.Math.Vector2(0, 0);
  }

  update(_time: number, delta: number): void {
    const speed = 200; // pixels per second
    const distance = speed * (delta / 1000);
    this.direction.set(0, 0);

    if (this.control.up.isDown) {
      this.direction.y -= 1;
    }
    if (this.control.down.isDown) {
      this.direction.y += 1;
    }
    if (this.control.left.isDown) {
      this.direction.x -= 1;
    }
    if (this.control.right.isDown) {
      this.direction.x += 1;
    }

    this.direction.normalize();
    this.player.x += this.direction.x * distance;
    this.player.y += this.direction.y * distance;
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 800,
  height: 600,
  backgroundColor: "#1e293b",
  scene: MainScene,
});
