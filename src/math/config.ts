import { S } from './symbols';
import type { StripSpec } from './strips';

/**
 * All of the game's math lives here. Every pay is a multiple of the TOTAL bet.
 * Change values here, then run `npm run exact` (fast exact base-game numbers) and
 * `npm run sim` (full Monte Carlo) to verify the RTP target of 95%.
 */

/** Pay per way, as a multiple of total bet, for 3/4/5 of a kind. */
export const PAYTABLE: Record<number, [number, number, number]> = {
  [S.JERRY]: [0.4, 1.5, 5],
  [S.MAMA]: [0.3, 1.2, 4],
  [S.VEST]: [0.25, 0.8, 2.5],
  [S.OOH]: [0.2, 0.6, 2],
  [S.BONE]: [0.08, 0.25, 0.6],
  [S.BALL]: [0.08, 0.25, 0.6],
  [S.BOWL]: [0.06, 0.2, 0.5],
  [S.LEASH]: [0.06, 0.2, 0.5],
  [S.HYDRANT]: [0.04, 0.15, 0.4],
};

/** Ordinary symbols shared by every base reel. */
const BASE_SYMBOLS = { [S.JERRY]: 4, [S.MAMA]: 4, [S.VEST]: 5, [S.OOH]: 5, [S.BONE]: 9, [S.BALL]: 9, [S.BOWL]: 10, [S.LEASH]: 10, [S.HYDRANT]: 11 };

const baseReel = (wild: number, paw: number, plate: number, platePairs: number): StripSpec => ({
  counts: { ...BASE_SYMBOLS, [S.WILD]: wild, [S.PAW]: paw, [S.PLATE]: plate },
  platePairs,
  stack: 3,
});

/** Base-game reel strips, reel 1..5: (wilds, paws, plates, plate pairs). Wilds only on reels 2-4. */
export const BASE_STRIPS: StripSpec[] = [
  baseReel(0, 2, 8, 1),
  baseReel(3, 2, 8, 1),
  baseReel(3, 2, 8, 1),
  baseReel(3, 2, 8, 1),
  baseReel(0, 2, 8, 1),
];

/** Hungry Jerry Walk free-spin strips (Jerry is the only wild here). */
const WALK_REEL: StripSpec = {
  counts: { [S.JERRY]: 3, [S.MAMA]: 3, [S.VEST]: 4, [S.OOH]: 4, [S.BONE]: 16, [S.BALL]: 16, [S.BOWL]: 18, [S.LEASH]: 18, [S.HYDRANT]: 22, [S.PAW]: 1, [S.FOOD]: 7 },
};
export const WALK_STRIPS: StripSpec[] = [WALK_REEL, WALK_REEL, WALK_REEL, WALK_REEL, WALK_REEL];

/** Food plate values (multiples of total bet) and how likely each one is. */
export const PLATES = {
  values: [2, 3, 5, 10, 20],
  weights: [60, 22, 12, 5, 1],
  /** Dish drawn for each value, in the same order. */
  dishes: ['bacon', 'hotdog', 'burger', 'steak', 'cake'] as const,
};

export const TRIGGERS = {
  walkPaws: 3, // 3+ paws anywhere
  heartPlates: 6, // 6+ food plates anywhere
};

export const WALK = {
  spinsForPaws: { 3: 10, 4: 12, 5: 14 } as Record<number, number>,
  retriggerPaws: 2, // paws needed during free spins for extra spins
  retriggerSpins: 2,
  maxSpins: 30,
  maxMultiplier: 5,
  maxSteps: 1, // squares Jerry trots per spin; he eats a treat only when he reaches it
};

export const HEART = {
  respins: 3,
  pPlate: 0.012, // chance an empty cell lands a food plate on a respin
  pHeart: 0.04, // chance an empty cell lands an Ooh La La heart on a respin
  linkMultiplier: 2, // plates on a Mama-to-Jerry chain pay double
};

export const LUCKY = {
  chance: 1 / 60, // base-game spins where Jerry dashes across
  wildCounts: [1, 2, 3],
  wildWeights: [45, 40, 15],
  placementTries: 30,
  minWin: 1, // when Jerry shows up, the spin pays at least this (multiple of bet)
};

export const LIMITS = {
  bonusFloor: 15, // every bonus pays at least this
  bonusCap: 250, // and at most this
  roundCap: 300, // nothing in one paid spin (base + bonuses) pays more
};

/** Free-play bet steps in credits. */
export const BET_STEPS = [0.2, 0.4, 1, 2, 5, 10];
export const STARTING_BALANCE = 1000;
