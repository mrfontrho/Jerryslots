import { S } from './symbols';
import type { StripSpec } from './strips';

/**
 * All of the game's math lives here. Every pay is a multiple of the TOTAL bet.
 * Change values here, then run `npm run exact` (fast exact base-game numbers) and
 * `npm run sim` (full Monte Carlo) to verify the RTP target of 95%.
 */

/** Pay per way, as a multiple of total bet, for 3/4/5 of a kind. */
export const PAYTABLE: Record<number, [number, number, number]> = {
  [S.JERRY]: [0.8, 3, 10],
  [S.MAMA]: [0.6, 2.4, 8],
  [S.VEST]: [0.5, 1.6, 5],
  [S.OOH]: [0.4, 1.2, 4],
  [S.BONE]: [0.16, 0.5, 1.2],
  [S.BALL]: [0.16, 0.5, 1.2],
  [S.BOWL]: [0.12, 0.4, 1],
  [S.LEASH]: [0.12, 0.4, 1],
  [S.HYDRANT]: [0.08, 0.3, 0.8],
};

/** Ordinary symbols shared by every base reel. */
const BASE_SYMBOLS = { [S.JERRY]: 4, [S.MAMA]: 4, [S.VEST]: 5, [S.OOH]: 5, [S.BONE]: 10, [S.BALL]: 10, [S.BOWL]: 11, [S.LEASH]: 11, [S.HYDRANT]: 12 };

const baseReel = (wild: number, paw: number, plate: number, platePairs: number): StripSpec => ({
  counts: { ...BASE_SYMBOLS, [S.WILD]: wild, [S.PAW]: paw, [S.PLATE]: plate },
  platePairs,
  stack: 2,
});

/** Base-game reel strips, reel 1..5: (wilds, paws, plates, plate pairs). No wilds in regular spins: wilds only come from features. */
export const BASE_STRIPS: StripSpec[] = [
  baseReel(0, 2, 8, 1),
  baseReel(0, 2, 8, 1),
  baseReel(0, 2, 8, 1),
  baseReel(0, 2, 8, 1),
  baseReel(0, 2, 8, 1),
];

/** Hungry Jerry Walk free-spin strips (Jerry is the only wild here). */
const WALK_REEL: StripSpec = {
  counts: { [S.JERRY]: 3, [S.MAMA]: 3, [S.VEST]: 4, [S.OOH]: 4, [S.BONE]: 32, [S.BALL]: 32, [S.BOWL]: 34, [S.LEASH]: 34, [S.HYDRANT]: 41, [S.PAW]: 1, [S.FOOD]: 4 },
};
export const WALK_STRIPS: StripSpec[] = [WALK_REEL, WALK_REEL, WALK_REEL, WALK_REEL, WALK_REEL];

/** Food plate values (multiples of total bet) and how likely each one is. */
export const PLATES = {
  values: [2, 3, 4, 6, 8],
  weights: [44, 30, 15, 8, 3],
  /** Dish drawn for each value, in the same order. */
  dishes: ['pizza', 'icecream', 'pasta', 'shrimp', 'steak'] as const,
};

export const TRIGGERS = {
  walkPaws: 3, // 3+ paws anywhere
  heartPlates: 6, // 6+ food plates anywhere
};

export const WALK = {
  spinsForPaws: { 3: 6, 4: 8, 5: 10 } as Record<number, number>,
  retriggerPaws: 2, // paws needed during free spins for extra spins
  retriggerSpins: 2,
  maxSpins: 30,
  maxMultiplier: 25,
  // Each spin Jerry wanders 0, 1 or 2 squares at random; every square he leaves becomes a
  // sticky wild for the rest of the bonus. A treat right next to him gets eaten.
  stepCounts: [0, 1, 2],
  stepWeights: [81, 15, 4],
  treatBoosts: [1, 2, 3], // multiplier gained per treat eaten...
  treatWeights: [55, 28, 17], // ...and how likely each one is
};

export const HEART = {
  respins: 3,
  pHeart: 0.12, // chance an empty square on reels 2-4 lands an Ooh La La heart on a respin
  values: [1, 2], // heart values (multiple of bet)...
  weights: [55, 45], // ...and how likely each one is
  pMama: 0.0075, // chance an empty square on reel 5 lands Mama on a respin
  mamaValues: [2, 3, 5, 10], // Mama's multiplier when the chain reaches her...
  mamaWeights: [50, 30, 15, 5], // ...and how likely each one is (several Mamas add up)
};

export const LUCKY = {
  chance: 1 / 85, // base-game spins where Jerry dashes across
  wildCounts: [1, 2, 3],
  wildWeights: [45, 40, 15],
  placementTries: 30,
  minWin: 1, // when Jerry shows up, the spin pays at least this (multiple of bet)
};

/**
 * Progressive jackpots (no Grand). Each pot is kept as a multiple of the bet: it starts at
 * `seed`, every paid spin adds `contrib`, it stops growing at `cap`, and it resets to `seed`
 * when won. Plates in the base game and hearts in Heart Link can carry a jackpot label
 * (`tokenChance`, per plate or heart) instead of a value; it pays if that heart joins Jerry.
 */
export const JACKPOTS = {
  tiers: [
    { name: 'MINI', seed: 10, cap: 30, contrib: 0.004 },
    { name: 'MINOR', seed: 25, cap: 75, contrib: 0.003 },
    { name: 'MAJOR', seed: 100, cap: 250, contrib: 0.003 },
  ],
  tokenChance: [0.012, 0.004, 0.001],
};

export const LIMITS = {
  walkFloor: 0, // Hungry Jerry Walk has no minimum: it pays exactly what Jerry wins
  heartFloor: 15, // Heart Link pays at least this (steady bonus)
  bonusCap: 250, // and at most this
  roundCap: 300, // nothing in one paid spin (base + bonuses) pays more
};

/**
 * Bonus buy prices, as a multiple of the bet. A buy plays one ordinary spin that triggers the
 * chosen bonus (the Walk with 3 paws = 6 spins), so its price is the average payout of such
 * a spin divided by the 95% RTP target. `npm run sim` re-measures them.
 */
export const BUY = {
  walk: 39.3,
  heart: 38.2,
};

/** Free-play bet steps in credits. */
export const BET_STEPS = [0.2, 0.4, 1, 2, 5, 10];
export const STARTING_BALANCE = 1000;
