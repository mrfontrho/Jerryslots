import { S } from './symbols';

/**
 * All of Chef Oliver's math lives here. Every pay is a multiple of the TOTAL bet.
 * After changing anything, run `npm run sim:oliver` to re-measure (target RTP 96%:
 * about 15% of it from regular-spin ways pays, the rest from the Spice Bonus, 1 in 40 spins).
 */

type Pays3 = [number, number, number];

/** Ways pays for 3, 4 and 5 reels from the left, before PAY_SCALE. */
const WAYS_PAYS: Record<number, Pays3> = {
  [S.OLIVER]: [1, 4, 15],
  [S.SAUCE]: [0.6, 2, 8],
  [S.CHILI]: [0.5, 1.5, 6],
  [S.JALAPENO]: [0.4, 1.2, 5],
  [S.TACO]: [0.25, 0.6, 2],
  [S.TOMATO]: [0.2, 0.5, 1.6],
  [S.ONION]: [0.15, 0.4, 1.2],
  [S.GARLIC]: [0.1, 0.3, 1],
};

/** One pay table for regular spins and the bonus: WAYS_PAYS x PAY_SCALE. */
export const PAY_SCALE = 0.2725;

export const PAYTABLE: Record<number, Pays3> = Object.fromEntries(
  Object.entries(WAYS_PAYS).map(([s, p]) => [s, p.map((v) => Math.max(0.01, Math.round(v * PAY_SCALE * 100) / 100)) as Pays3]),
);

/** Chance per square of each symbol. Wilds only land on reels 2, 3 and 4. */
export interface ReelSet { weights: Record<number, number>; wild: number }

export const BASE_REELS: ReelSet = {
  weights: { [S.OLIVER]: 3, [S.SAUCE]: 4, [S.CHILI]: 5, [S.JALAPENO]: 6, [S.TACO]: 9, [S.TOMATO]: 10, [S.ONION]: 11, [S.GARLIC]: 12 },
  wild: 2,
};

/**
 * The Spice Bonus symbol: each reel shows at most one, on this share of spins (on a random row).
 * 3, 4 or 5 anywhere start the bonus.
 */
export const SCATTER_CHANCE = 0.146;

export type Tier = 'mild' | 'spicy' | 'fire';
export const TIERS: Tier[] = ['mild', 'spicy', 'fire'];

export interface TierSpec {
  name: string;
  peppers: number;
  /** Free spins for 3, 4 and 5 bonus symbols. */
  spins: Pays3;
  /** Wild multipliers and their weights (each wild square multiplies the ways through it). */
  mults: number[];
  multWeights: number[];
  /** Wild weight on reels 2-4 of the bonus reels (tuned so every tier pays the same on average). */
  wild: number;
  blurb: string;
}

/**
 * The three spice levels the player picks when the bonus starts. All three pay the same on
 * average; they differ in how: Mild is many small wins, Fire few spins with big multipliers.
 */
export const SPICE: Record<Tier, TierSpec> = {
  mild: { name: 'Mild', peppers: 1, spins: [12, 18, 24], mults: [1], multWeights: [1], wild: 22.45, blurb: 'Lots of spins, steady wins' },
  spicy: { name: 'Spicy', peppers: 2, spins: [8, 12, 16], mults: [2, 3], multWeights: [60, 40], wild: 8.79, blurb: 'A good kick: bigger wins, fewer spins' },
  fire: { name: 'Fire', peppers: 3, spins: [4, 6, 8], mults: [2, 3, 5, 10], multWeights: [40, 30, 20, 10], wild: 7.62, blurb: 'Few spins, huge multipliers. Hold on!' },
};

/** The bonus reels: richer in peppers and Oliver; no bonus symbols. */
export const BONUS_WEIGHTS: Record<number, number> = {
  [S.OLIVER]: 6, [S.SAUCE]: 7, [S.CHILI]: 8, [S.JALAPENO]: 9, [S.TACO]: 10, [S.TOMATO]: 10, [S.ONION]: 6, [S.GARLIC]: 6,
};

export const LIMITS = {
  roundCap: 5000, // nothing in one paid spin (base + bonus) pays more
};

/**
 * Luck has arrived: Oliver stirs the pot while the reels spin, then the bonus symbols land.
 * Presentation only, on this share of the regular spins that start the bonus (0.4 of 1 in 40
 * = about 1 in 100 spins).
 */
export const LUCK_SHARE = 0.4;

/** The Spice Master celebration plays for any bonus paying this much or more (x bet). */
export const SPICE_MASTER_AT = 100;

/**
 * Buy the Spice Bonus (multiple of bet): the average payout of a spin that starts the bonus
 * (about 33.1x, any spice level) / 0.96, so a buy returns about the same as regular play.
 */
export const BUY_PRICE = 34.5;

export const BET_STEPS = [0.2, 0.4, 1, 2, 5, 10];
export const STARTING_BALANCE = 1000;

export { WAYS_PAYS };
