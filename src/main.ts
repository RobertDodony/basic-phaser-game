import * as Phaser from "phaser";

class MainScene extends Phaser.Scene {
  create() {
    this.add.rectangle(40, 30, 50, 50, 0x4ade80);
    this.add.rectangle(100, 90, 50, 50, 0xff0000);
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
