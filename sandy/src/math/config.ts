import { S } from './symbols';

/**
 * All of When Jerry Met Sandy's math lives here. Every pay is a multiple of the TOTAL bet.
 * After changing anything, run `npm run sim:sandy` to re-measure the RTP (target 95%).
 */

type Pays4 = [number, number, number, number];
type Pays5 = [number, number, number, number, number];

/** Line pays for 3, 4, 5 and 6 of a kind from the left (per line, multiple of total bet). */
const LINE_PAYS: Record<number, Pays4> = {
  [S.JERRY]: [0.3, 0.9, 2.5, 8],
  [S.SANDY]: [0.3, 0.9, 2.5, 8],
  [S.VEST]: [0.2, 0.6, 1.6, 5],
  [S.HEART]: [0.2, 0.6, 1.6, 5],
  [S.BONE]: [0.08, 0.2, 0.5, 1.5],
  [S.BALL]: [0.08, 0.2, 0.5, 1.5],
  [S.BOWL]: [0.06, 0.15, 0.4, 1.2],
  [S.LEASH]: [0.06, 0.15, 0.4, 1.2],
  [S.HIPPO]: [0.05, 0.12, 0.3, 1],
};

/**
 * Cascade pays: 8 or more of one symbol anywhere on the reels after a spin pays as its own
 * line, then those symbols disappear and new ones fall in. Tiers: 8-9, 10-11, 12-14, 15-19, 20+.
 */
const CASCADE_PAYS: Record<number, Pays5> = {
  [S.JERRY]: [2, 4, 10, 30, 100],
  [S.SANDY]: [2, 4, 10, 30, 100],
  [S.VEST]: [1.5, 3, 7, 20, 60],
  [S.HEART]: [1.5, 3, 7, 20, 60],
  [S.BONE]: [0.6, 1.2, 3, 8, 25],
  [S.BALL]: [0.6, 1.2, 3, 8, 25],
  [S.BOWL]: [0.5, 1, 2.5, 6, 20],
  [S.LEASH]: [0.5, 1, 2.5, 6, 20],
  [S.HIPPO]: [0.4, 0.8, 2, 5, 15],
};
export const CASCADE_TIERS = [8, 10, 12, 15, 20];
export const CASCADE_MIN = 8;

/** Scales: regular spins pay the tables as listed x BASE_SCALE; the bonuses use their own scales. */
export const BASE_SCALE = { line: 10.5, cascade: 4.15 };
export const BONUS_SCALE = { line: 1.5, cascade: 0.5 };

const scaled = <T extends number[]>(t: Record<number, T>, k: number): Record<number, T> =>
  Object.fromEntries(Object.entries(t).map(([s, p]) => [s, p.map((v) => Math.max(0.01, Math.round(v * k * 100) / 100)) as T]));
export const BASE_LINE_PAYS = scaled(LINE_PAYS, BASE_SCALE.line);
export const BASE_CASCADE_PAYS = scaled(CASCADE_PAYS, BASE_SCALE.cascade);
export const BONUS_LINE_PAYS = scaled(LINE_PAYS, BONUS_SCALE.line);
/** The bonuses lean their cascade pays toward the bigger counts (more swing). */
export const BONUS_TIER_BOOST = [0.6, 0.9, 1.3, 2, 3];
export const BONUS_CASCADE_PAYS = scaled(
  Object.fromEntries(Object.entries(CASCADE_PAYS).map(([s, p]) => [s, p.map((v, i) => v * BONUS_TIER_BOOST[i]) as Pays5])),
  BONUS_SCALE.cascade,
);

/** How symbols land. `stick` is the chance a square repeats the one above it (clumps). */
export interface Fill { weights: Record<number, number>; stick: number }

export const BASE_FILL: Fill = {
  weights: { [S.JERRY]: 5, [S.SANDY]: 5, [S.VEST]: 6, [S.HEART]: 6, [S.BONE]: 18, [S.BALL]: 18, [S.BOWL]: 17, [S.LEASH]: 17, [S.HIPPO]: 16 },
  stick: 0.3,
};
/** New symbols that fall in after a cascade in regular spins. */
export const BASE_REFILL: Fill = { ...BASE_FILL, stick: 0.2 };

export const BONUS_FILL: Fill = {
  weights: { [S.JERRY]: 6, [S.SANDY]: 6, [S.VEST]: 8, [S.HEART]: 8, [S.BONE]: 16, [S.BALL]: 16, [S.BOWL]: 15, [S.LEASH]: 15, [S.HIPPO]: 14 },
  stick: 0.3,
};
export const BONUS_REFILL: Fill = { ...BONUS_FILL, stick: 0.2 };

/**
 * Coins. About 1 spin in 3 lands at least one coin. Each coin kicks up to its bowl (the Jerry &
 * Sandy coin to both), and every time a coin reaches a bowl there's a 1 in 35 chance that
 * bowl's bonus starts.
 */
export const COINS = {
  spinChance: 1 / 3,
  counts: [1, 2, 3],
  countWeights: [80, 17, 3],
  kinds: [S.COIN_J, S.COIN_S, S.COIN_JS],
  kindWeights: [42.5, 42.5, 15],
  triggerChance: 1 / 35,
  /**
   * A Jerry & Sandy coin that starts one bonus also starts the other this often, so the two
   * can play together as the combined feature.
   */
  comboBoth: 0.35,
};

/** The bonuses: 6x6, 50 lines, 3 spins, the same cascades and line pays. */
export const BONUS = {
  spins: 3,
  /**
   * Jerry barks once a spin and EVERY regular (non-premium) symbol runs off. The symbols that
   * fall in to fill the gaps are mostly premium (about 78%), with the odd plain one.
   */
  barkFill: {
    weights: { [S.JERRY]: 1, [S.SANDY]: 1, [S.VEST]: 1, [S.HEART]: 1, [S.BONE]: 0.23, [S.BALL]: 0.23, [S.BOWL]: 0.23, [S.LEASH]: 0.23, [S.HIPPO]: 0.23 },
    stick: 0.25,
  } as Fill,
  /** Sandy flops on a 2x2 square each spin. She's wild, so she adds 4 to every symbol's count,
   * as long as at least `sandyMinReal` of that symbol are showing. */
  sandyMinReal: 6,
  maxCascades: 40,
};

export const LIMITS = {
  bonusCap: 500, // a bonus pays at most this
  roundCap: 500, // nothing in one paid spin (base + bonus) pays more
};

/** Bonus buy prices (multiple of bet): average payout of a spin that starts that bonus / 0.95. */
export const BUY = { jerry: 24.5, sandy: 33, both: 91 };

export const BET_STEPS = [0.2, 0.4, 1, 2, 5, 10];
export const STARTING_BALANCE = 1000;

export { CASCADE_PAYS, LINE_PAYS };
