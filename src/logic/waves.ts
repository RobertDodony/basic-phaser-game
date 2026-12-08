const KILLS_PER_WAVE = 5;

// Wave 1 for the first 5 kills, wave 2 for the next 5, and so on.
export const waveForKills = (kills: number): number => Math.floor(kills / KILLS_PER_WAVE) + 1;

// Time between spawns: 2.5 s in wave 1, 0.3 s shorter each wave, never under 0.6 s.
export const spawnDelayMs = (wave: number): number => Math.max(600, 2500 - (wave - 1) * 300);

// Barbarians allowed on screen at once: 3 in wave 1, one more each wave, at most 12.
export const maxEnemies = (wave: number): number => Math.min(12, 2 + wave);
