import * as Phaser from "phaser";
import { isDead } from "../logic/health";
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
    // Set up once, checked by the engine every frame: barbarians that touch are
    // pushed apart, so they can't walk through each other or stack up.
    // Passing the same group twice means "every member against every other member".
    this.physics.add.collider(this.enemies, this.enemies);

    // The rules for "what happens when X touches Y", registered once.
    // overlap: only reports the touch. collider: also pushes the bodies apart.
    // The engine runs them in this order every frame, so the sword is checked
    // before "caught": a stab that lands just in time counts as a hit.
    // For "one object vs a group" the callback gets (the object, the group member),
    // typed loosely by Phaser, so we cast to our own classes.
    this.physics.add.overlap(this.player, this.coin, () => this.collectCoin());
    this.physics.add.overlap(this.sword, this.enemies, (_sword, enemy) =>
      this.stabEnemy(enemy as Enemy),
    );
    this.physics.add.collider(this.player, this.enemies, (_player, enemy) =>
      this.touchEnemy(enemy as Enemy),
    );

    this.scoreText = this.add.text(16, 16, "", TEXT_STYLE);
    this.hpText = this.add.text(16, 56, "", TEXT_STYLE);
    this.waveText = this.add.text(16, 96, "", TEXT_STYLE);
    this.refreshHud();

    this.spawnEnemy(); // one right away, so the start isn't empty
    this.scheduleNextSpawn();
  }

  // Phaser passes (time, delta), but physics now handles all the time-based movement.
  // Only input and steering are left here; touches are handled by the callbacks.
  update(): void {
    this.player.move();

    if (this.player.pressedAttack()) {
      this.sword.stab(this.player.facing);
    }
    // Keep the blade in front of the player.
    this.sword.follow(this.player);

    // Only barbarians in play: steer each one toward the player.
    for (const enemy of this.enemies.getMatching("active", true) as Enemy[]) {
      enemy.chase(this.player);
    }
  }

  private collectCoin(): void {
    this.score += this.coin.points;
    this.refreshHud();
    this.coin.respawn(this.screenSize());
  }

  // The engine reports every frame the blade overlaps a barbarian; the sword
  // decides whether this stab may still hit him.
  private stabEnemy(enemy: Enemy): void {
    if (!this.sword.canHit(enemy)) {
      return;
    }

    this.sword.markHit(enemy);
    enemy.hurt(this.sword.damage);

    if (isDead(enemy.hp)) {
      this.killEnemy(enemy);
    } else {
      enemy.knockBack(this.player, this.screenSize());
    }
  }

  // `player.hurt` returns false while invulnerable, so touching then does nothing.
  private touchEnemy(enemy: Enemy): void {
    if (!this.player.hurt(enemy.damage)) {
      return;
    }

    this.refreshHud();
    enemy.knockBack(this.player, this.screenSize());

    if (isDead(this.player.hp)) {
      // For now, start over. Step 8 replaces this with a game over screen.
      // restart() runs create() again, which is why all state is reset there.
      // It takes effect at the start of the next frame, not immediately.
      this.scene.restart();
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
