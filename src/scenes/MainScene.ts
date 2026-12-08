import * as Phaser from "phaser";
import { overlaps } from "../logic/collision";
import { isDead } from "../logic/health";
import { sizeOf } from "../logic/vec";
import { maxEnemies, spawnDelayMs, waveForKills } from "../logic/waves";
import { Coin } from "../objects/Coin";
import { Enemy } from "../objects/Enemy";
import { Player } from "../objects/Player";
import { Sword } from "../objects/Sword";
import type { Vec } from "../types";

const TEXT_STYLE = { fontSize: "32px", color: "#ffffff" };

// The scene only wires things together: it creates the objects
// and decides what happens when they interact.
export class MainScene extends Phaser.Scene {
  private player!: Player;
  private sword!: Sword;
  private coin!: Coin;
  private enemies!: Phaser.GameObjects.Group;
  private score!: number;
  private kills!: number;
  private wave!: number;
  private scoreText!: Phaser.GameObjects.Text;
  private hpText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;

  create(): void {
    // Reset state here, not in field initialisers: Phaser calls create() again
    // when a scene restarts, but the class is only constructed once.
    this.score = 0;
    this.kills = 0;
    this.wave = 1;

    this.player = new Player(this, 40, 30);
    this.sword = new Sword(this);
    this.coin = new Coin(this, 100, 90);
    // A Group is a list of game objects with helpers for pooling
    // (getFirstDead, countActive). It doesn't draw anything itself.
    this.enemies = this.add.group();

    this.scoreText = this.add.text(16, 16, "", TEXT_STYLE);
    this.hpText = this.add.text(16, 56, "", TEXT_STYLE);
    this.waveText = this.add.text(16, 96, "", TEXT_STYLE);
    this.refreshHud();

    this.spawnEnemy(); // one right away, so the start isn't empty
    this.scheduleNextSpawn();
  }

  update(_time: number, delta: number): void {
    const screen = this.screenSize();

    this.player.move(delta, screen);

    if (this.player.pressedAttack()) {
      this.sword.stab(this.player.facing);
    }
    // After the player has moved, so the blade lines up with them this frame.
    this.sword.follow(this.player);

    // Game objects have x and y, so they can be passed directly as positions.
    if (overlaps(this.player, sizeOf(this.player), this.coin, sizeOf(this.coin))) {
      this.score += this.coin.points;
      this.refreshHud();
      this.coin.respawn(screen);
    }

    // Only barbarians in play. getMatching returns a new array, so killing
    // one inside the loop doesn't disturb the loop.
    const enemies = this.enemies.getMatching("active", true) as Enemy[];

    for (const enemy of enemies) {
      // Move after the player, so the enemy aims at where the player is this frame.
      enemy.chase(this.player, delta);

      // Before the "caught" check below: a stab that lands in the same frame
      // the barbarian reaches you counts as a hit, not as being caught.
      if (
        this.sword.canHit(enemy) &&
        overlaps(this.sword, sizeOf(this.sword), enemy, sizeOf(enemy))
      ) {
        this.sword.markHit(enemy);
        enemy.hurt(this.sword.damage);

        if (isDead(enemy.hp)) {
          this.killEnemy(enemy);
          continue; // a dead barbarian can't catch anyone
        }
        enemy.knockBack(this.player, screen);
      }

      // `player.hurt` returns false while invulnerable, so touching then does nothing.
      if (
        overlaps(this.player, sizeOf(this.player), enemy, sizeOf(enemy)) &&
        this.player.hurt(enemy.damage)
      ) {
        this.refreshHud();
        enemy.knockBack(this.player, screen);

        if (isDead(this.player.hp)) {
          // For now, start over. Step 8 replaces this with a game over screen.
          // restart() runs create() again, which is why all state is reset there.
          this.scene.restart();
          return; // stop this frame: the rest of the loop would act on a finished game
        }
      }
    }
  }

  private screenSize(): Vec {
    return { x: this.scale.width, y: this.scale.height };
  }

  private refreshHud(): void {
    this.scoreText.setText(`Score: ${this.score}`);
    this.hpText.setText(`HP: ${this.player.hp}`);
    this.waveText.setText(`Wave: ${this.wave}`);
  }

  // Object pooling: reuse a dead barbarian if there is one, and only create a new
  // one when the pool is empty. The pool never grows beyond the most that were
  // ever alive at once.
  private spawnEnemy(): void {
    if (this.enemies.countActive(true) >= maxEnemies(this.wave)) {
      return; // the field is full for this wave
    }

    let enemy = this.enemies.getFirstDead() as Enemy | null;
    if (!enemy) {
      enemy = new Enemy(this);
      this.enemies.add(enemy);
    }
    enemy.spawn(this.screenSize());
  }

  // A one-shot timer that schedules the next one when it fires. Unlike a looping
  // timer (this.time.addEvent({ loop: true })), every spawn reads the delay for
  // the current wave, so spawning speeds up as soon as the wave changes.
  private scheduleNextSpawn(): void {
    this.time.delayedCall(spawnDelayMs(this.wave), () => {
      this.spawnEnemy();
      this.scheduleNextSpawn();
    });
  }

  private killEnemy(enemy: Enemy): void {
    enemy.kill();
    this.score += enemy.points;
    this.kills += 1;
    this.wave = waveForKills(this.kills);
    this.refreshHud();
  }
}
