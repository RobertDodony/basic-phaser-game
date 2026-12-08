// HP never drops below 0, so the HUD never shows negative health.
export const takeDamage = (hp: number, amount: number): number => Math.max(0, hp - amount);

export const isDead = (hp: number): boolean => hp <= 0;
