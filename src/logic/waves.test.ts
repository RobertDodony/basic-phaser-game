import { describe, expect, it } from "vitest";
import { maxEnemies, spawnDelayMs, waveForKills } from "./waves";

describe("waveForKills", () => {
  it("starts at wave 1", () => {
    expect(waveForKills(0)).toBe(1);
  });

  it("stays in wave 1 until the 5th kill", () => {
    expect(waveForKills(4)).toBe(1);
    expect(waveForKills(5)).toBe(2);
  });

  it("goes up one wave per 5 kills", () => {
    expect(waveForKills(23)).toBe(5);
  });
});

describe("spawnDelayMs", () => {
  it("spawns every 2.5 s in wave 1", () => {
    expect(spawnDelayMs(1)).toBe(2500);
  });

  it("gets 0.3 s faster each wave", () => {
    expect(spawnDelayMs(2)).toBe(2200);
  });

  it("never drops below 0.6 s", () => {
    expect(spawnDelayMs(100)).toBe(600);
  });
});

describe("maxEnemies", () => {
  it("allows 3 at once in wave 1", () => {
    expect(maxEnemies(1)).toBe(3);
  });

  it("allows one more each wave", () => {
    expect(maxEnemies(4)).toBe(6);
  });

  it("never allows more than 12", () => {
    expect(maxEnemies(100)).toBe(12);
  });
});
