import * as Phaser from "phaser";
import { overlaps } from "../logic/collision";
import { isDead } from "../logic/health";
import { Coin } from "../objects/Coin";
import { Enemy } from "../objects/Enemy";
import { Player } from "../objects/Player";
import { Sword } from "../objects/Sword";
import { sizeOf } from "../logic/vec";

const TEXT_STYLE = { fontSize: "32px", color: "#ffffff" };

// The scene only wires things together: it creates the objects
// and decides what happens when they interact.
export class MainScene extends Phaser.Scene {
  private player!: Player;
  private sword!: Sword;
  private coin!: Coin;
  private enemy!: Enemy;
  private score!: number;
  private scoreText!: Phaser.GameObjects.Text;
  private hpText!: Phaser.GameObjects.Text;

  create(): void {
    // Reset state here, not in field initialisers: Phaser calls create() again
    // when a scene restarts, but the class is only constructed once.
    this.score = 0;

    this.player = new Player(this, 40, 30);
    this.sword = new Sword(this);
    this.coin = new Coin(this, 100, 90);
    this.enemy = new Enemy(this, 700, 500); // far corner, away from the player's start
    this.scoreText = this.add.text(16, 16, `Score: ${this.score}`, TEXT_STYLE);
    this.hpText = this.add.text(16, 56, `HP: ${this.player.hp}`, TEXT_STYLE);
  }

  update(_time: number, delta: number): void {
    const screen = { x: this.scale.width, y: this.scale.height };

    this.player.move(delta, screen);

    if (this.player.pressedAttack()) {
      this.sword.stab(this.player.facing);
    }
    // After the player has moved, so the blade lines up with them this frame.
    this.sword.follow(this.player);

    // Game objects have x and y, so they can be passed directly as positions.
    if (overlaps(this.player, sizeOf(this.player), this.coin, sizeOf(this.coin))) {
      this.score += this.coin.points;
      this.scoreText.setText(`Score: ${this.score}`);
      this.coin.respawn(screen);
    }

    // Move after the player, so the enemy aims at where the player is this frame.
    this.enemy.chase(this.player, delta);

    // Before the "caught" check below: a stab that lands in the same frame
    // the barbarian reaches you counts as a hit, not as being caught.
    if (
      this.sword.striking &&
      overlaps(this.sword, sizeOf(this.sword), this.enemy, sizeOf(this.enemy))
    ) {
      this.sword.markHit();
      this.enemy.hurt(this.sword.damage);

      if (isDead(this.enemy.hp)) {
        this.score += this.enemy.points;
        this.scoreText.setText(`Score: ${this.score}`);
        this.enemy.respawn(screen);
      } else {
        this.enemy.knockBack(this.player, screen);
      }
    }

    // `player.hurt` returns false while invulnerable, so touching then does nothing.
    if (
      overlaps(this.player, sizeOf(this.player), this.enemy, sizeOf(this.enemy)) &&
      this.player.hurt(this.enemy.damage)
    ) {
      this.hpText.setText(`HP: ${this.player.hp}`);
      this.enemy.knockBack(this.player, screen);

      if (isDead(this.player.hp)) {
        // For now, start over. Step 8 replaces this with a game over screen.
        // restart() runs create() again, which is why all state is reset there.
        this.scene.restart();
      }
    }
  }
}
