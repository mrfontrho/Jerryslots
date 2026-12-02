import { S } from './symbols';

/**
 * All of When Jerry Met Sandy's math lives here. Every pay is a multiple of the TOTAL bet.
 * After changing anything, run `npm run sim:sandy` to re-measure the RTP (target 95%).
 */

type Pays4 = [number, number, number, number];

/**
 * Line pays for 3, 4, 5 and 6 of a kind from the left (per line, multiple of total bet), the
 * same in regular spins and bonuses. Every winning line pays, its symbols disappear and new ones
 * fall in (tumbles).
 */
const LINE_PAYS: Record<number, Pays4> = {
  [S.JERRY]: [0.5, 1.5, 5, 15],
  [S.SANDY]: [0.5, 1.5, 5, 15],
  [S.VEST]: [0.4, 1, 3, 10],
  [S.HEART]: [0.4, 1, 3, 10],
  [S.BONE]: [0.2, 0.5, 1.5, 4],
  [S.BALL]: [0.2, 0.5, 1.5, 4],
  [S.BOWL]: [0.15, 0.4, 1.2, 3],
  [S.LEASH]: [0.15, 0.4, 1.2, 3],
  [S.HIPPO]: [0.1, 0.3, 1, 2.5],
};

/** One pay table for everything: regular spins and all three bonuses pay the line table x LINE_SCALE. */
export const LINE_SCALE = 0.476;

const scaled = <T extends number[]>(t: Record<number, T>, k: number): Record<number, T> =>
  Object.fromEntries(Object.entries(t).map(([s, p]) => [s, p.map((v) => Math.max(0.01, Math.round(v * k * 100) / 100)) as T]));
export const LINE_PAY_TABLE = scaled(LINE_PAYS, LINE_SCALE);
/** The same table, by where it's used. */
export const BASE_LINE_PAYS = LINE_PAY_TABLE;
export const BONUS_LINE_PAYS = LINE_PAY_TABLE;

/**
 * How symbols land. `stick` is the chance a square repeats the one above it; `hstick` the
 * chance it repeats the one to its left (regular spins only: longer runs on the lines).
 */
export interface Fill { weights: Record<number, number>; stick: number; hstick?: number }

export const BASE_FILL: Fill = {
  weights: { [S.JERRY]: 5, [S.SANDY]: 5, [S.VEST]: 6, [S.HEART]: 6, [S.BONE]: 18, [S.BALL]: 18, [S.BOWL]: 17, [S.LEASH]: 17, [S.HIPPO]: 16 },
  stick: 0.3,
  hstick: 0.17,
};
/** New symbols that fall in after a cascade in regular spins. */
export const BASE_REFILL: Fill = { ...BASE_FILL, stick: 0.2 };

/**
 * The bonus reels: much more likely to repeat the symbol on the left (long lines), since the
 * bonuses pay the same table as regular spins.
 */
export const BONUS_FILL: Fill = {
  weights: { [S.JERRY]: 6, [S.SANDY]: 6, [S.VEST]: 8, [S.HEART]: 8, [S.BONE]: 16, [S.BALL]: 16, [S.BOWL]: 15, [S.LEASH]: 15, [S.HIPPO]: 14 },
  stick: 0.3,
  hstick: 0.487,
};
export const BONUS_REFILL: Fill = { ...BONUS_FILL, stick: 0.2 };

/**
 * Coins. About 1 spin in 3 lands at least one coin. Each coin kicks up to its bowl (the Jerry &
 * Sandy coin to both), and every time a coin reaches a bowl there's a 1 in 26.5 chance that
 * bowl's bonus starts.
 */
export const COINS = {
  spinChance: 1 / 3,
  counts: [1, 2, 3],
  countWeights: [80, 17, 3],
  kinds: [S.COIN_J, S.COIN_S, S.COIN_JS],
  kindWeights: [42.5, 42.5, 15],
  triggerChance: 1 / 26.5,
  /**
   * A Jerry & Sandy coin that starts one bonus also starts the other this often, so the two
   * can play together as the combined feature.
   */
  comboBoth: 0.35,
};

/** The bonuses: 6x6 with 50 lines, 3 spins, the same tumbling line pays. */
export const BONUS = {
  spins: 3,
  /**
   * Jerry's bark. He only barks once the board has settled (no more natural wins): the first
   * time, EVERY plain (non-premium) symbol runs off; after each chain of tumbles that follows,
   * a small bark (80% of the time, `smallBarkChance`) scares off all of one random plain symbol. The symbols that fall in to fill
   * the gaps are mostly premium (about 67%).
   */
  barkFill: {
    weights: { [S.JERRY]: 1, [S.SANDY]: 1, [S.VEST]: 1, [S.HEART]: 1, [S.BONE]: 0.37, [S.BALL]: 0.37, [S.BOWL]: 0.37, [S.LEASH]: 0.37, [S.HIPPO]: 0.37 },
    stick: 0.25,
    hstick: 0.487,
  } as Fill,
  /**
   * Sandy flops on a random 2x2 square each spin, wild on every line through her. After any
   * tumble where a paying line used her, she moves to a new 2x2 this often; otherwise she
   * leaves for the rest of the spin.
   */
  sandyMoveChance: 0.8,
  /** After each chain of tumbles in the Bark and Combined bonuses, Jerry does a small bark this often. */
  smallBarkChance: 0.8,
  maxCascades: 60,
};

export const LIMITS = {
  bonusCap: 500, // a bonus pays at most this
  roundCap: 500, // nothing in one paid spin (base + bonus) pays more
};

/** Bonus buy prices (multiple of bet): average payout of a spin that starts that bonus / 0.95. */
export const BUY = { jerry: 44, sandy: 35.5, both: 73.5 };

export const BET_STEPS = [0.2, 0.4, 1, 2, 5, 10];
export const STARTING_BALANCE = 1000;

export { LINE_PAYS };
