import * as Phaser from "phaser";
import { MainScene } from "./scenes/MainScene";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 1280,
  height: 720,
  backgroundColor: "#1e293b",
  // Arcade Physics: simple, fast physics with boxes and circles.
  // No gravity config: Arcade defaults to none, which is what a top-down game wants.
  physics: {
    default: "arcade",
    arcade: {
      debug: false, // true draws each body's outline and velocity: handy when collisions act oddly
    },
  },
  scene: MainScene,
});
