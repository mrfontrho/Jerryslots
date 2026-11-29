import { S } from './symbols';
import type { StripSpec } from './strips';

/**
 * All of the game's math lives here. Every pay is a multiple of the TOTAL bet.
 * Change values here, then run `npm run exact` (fast exact base-game numbers) and
 * `npm run sim` (full Monte Carlo) to verify the RTP target of 95%.
 */

/** Line pays per way, as a multiple of total bet, for 3/4/5 of a kind, before scaling. */
const LINE_PAYS: Record<number, [number, number, number]> = {
  [S.JERRY]: [0.7, 2.6, 8.5],
  [S.MAMA]: [0.5, 2, 7],
  [S.VEST]: [0.4, 1.4, 4.5],
  [S.OOH]: [0.35, 1, 3.5],
  [S.BONE]: [0.15, 0.45, 1],
  [S.BALL]: [0.15, 0.45, 1],
  [S.BOWL]: [0.1, 0.35, 0.9],
  [S.LEASH]: [0.1, 0.35, 0.9],
  [S.HYDRANT]: [0.07, 0.25, 0.7],
  // Doggy Park only
  [S.TREE]: [0.05, 0.15, 0.4],
  [S.BUSH]: [0.04, 0.12, 0.3],
  [S.TULIPS]: [0.03, 0.1, 0.3],
  [S.DAISIES]: [0.02, 0.08, 0.25],
};

/** Doggy Park pays: the line pays scaled up a little (keeps the bonus average with the 200x cap). */
export const PARK_PAY_SCALE = 1.028;
export const PAYTABLE: Record<number, [number, number, number]> = Object.fromEntries(
  Object.entries(LINE_PAYS).map(([sym, pays]) => [sym, pays.map((p) => Math.round(p * PARK_PAY_SCALE * 1000) / 1000) as [number, number, number]]),
);

/**
 * Regular-spin pays: the Doggy Park pays scaled down, which pays for the Foodie Parade.
 * Rounded to the cent of a 1.00 bet, never below 0.01.
 */
export const BASE_PAY_SCALE = 0.4115;
export const BASE_PAYTABLE: Record<number, [number, number, number]> = Object.fromEntries(
  Object.entries(LINE_PAYS).map(([sym, pays]) => [sym, pays.map((p) => Math.max(0.01, Math.round(p * BASE_PAY_SCALE * 100) / 100)) as [number, number, number]]),
);

/**
 * Foodie Parade (must hit by): every food plate that lands on a regular spin that doesn't
 * trigger a bonus adds 1 to the counter for that bet size. At `target` the counter goes back
 * to 0 and a free bonus is awarded (Doggy Park or Heart Link, 50/50).
 */
export const FOODIE = { target: 300, walkChance: 0.5 };

/** Ordinary symbols shared by every base reel. */
const BASE_SYMBOLS = { [S.JERRY]: 4, [S.MAMA]: 4, [S.VEST]: 5, [S.OOH]: 5, [S.BONE]: 10, [S.BALL]: 10, [S.BOWL]: 11, [S.LEASH]: 11, [S.HYDRANT]: 12 };

const baseReel = (paw: number, plate: number, platePairs: number, bonus: Partial<Record<number, number>> = {}): StripSpec => ({
  counts: { ...BASE_SYMBOLS, [S.PAW]: paw, [S.PLATE]: plate, ...bonus },
  platePairs,
  stack: 2,
});

/**
 * Base-game reel strips, reel 1..5: (paws, plates, plate pairs, bonus symbols).
 * No wilds in regular spins: wilds only come from features. The Jerry Bonus symbol lives only
 * on reel 1 and the Mama Bonus only on reel 5; both together start Heart Link. Food plates sit
 * on reels 2-4 only: they become the starting hearts when Heart Link begins.
 */
export const BASE_STRIPS: StripSpec[] = [
  // Paws land only on reels 2, 3 and 4: Doggy Park needs one on each.
  // Reels 1 and 5 carry no plates or paws, so extra low symbols keep their length in line.
  baseReel(0, 0, 0, { [S.JBONUS]: 2, [S.HYDRANT]: 14, [S.BONE]: 11, [S.BALL]: 11 }),
  baseReel(4, 8, 1, { [S.BOWL]: 10, [S.LEASH]: 10, [S.BONE]: 9, [S.BALL]: 9 }),
  baseReel(4, 8, 1, { [S.BOWL]: 10, [S.LEASH]: 10, [S.BONE]: 9, [S.BALL]: 9 }),
  baseReel(5, 8, 1, { [S.BOWL]: 10, [S.LEASH]: 10, [S.BONE]: 9, [S.BALL]: 9, [S.HYDRANT]: 6 }),
  baseReel(0, 0, 0, { [S.MBONUS]: 1, [S.HYDRANT]: 12, [S.BOWL]: 9, [S.LEASH]: 9, [S.BONE]: 10, [S.BALL]: 11 }),
];

/** Dog Park free-spin strips. Jerry and the wilds he leaves are the only wilds; the park symbols
 * non-paying park scenery (bushes and flowers) that keeps the pays in check. */
const WALK_REEL: StripSpec = {
  counts: { [S.JERRY]: 6, [S.MAMA]: 3, [S.VEST]: 4, [S.OOH]: 4, [S.BONE]: 32, [S.BALL]: 32, [S.BOWL]: 34, [S.LEASH]: 34, [S.HYDRANT]: 42, [S.TREE]: 70, [S.BUSH]: 74, [S.TULIPS]: 76, [S.DAISIES]: 78 },
};
export const WALK_STRIPS: StripSpec[] = [WALK_REEL, WALK_REEL, WALK_REEL, WALK_REEL, WALK_REEL];

/** Food plate values (multiples of total bet) and how likely each one is. */
export const PLATES = {
  values: [2, 3, 4, 6, 8],
  weights: [44, 30, 15, 8, 3],
  /** Dish drawn for each value, in the same order. */
  dishes: ['burrito', 'pizza', 'icecream', 'pasta', 'filet'] as const,
};

export const TRIGGERS = {
  walkPaws: 3, // 3+ paws anywhere
  // Heart Link: a Jerry Bonus on reel 1 and a Mama Bonus on reel 5 in the same spin.
};

export const WALK = {
  spinsForPaws: { 3: 5, 4: 5, 5: 5 } as Record<number, number>, // always 3 paws (one each on reels 2-4): 5 spins
  retriggerPaws: 99, // no extra spins during the bonus (the park reels carry no paws)
  retriggerSpins: 0,
  maxSpins: 30,
  // Each spin Jerry roams up to 2 squares at random (on about 3.5 of 6 spins he moves); every
  // square he leaves becomes a sticky wild for the rest of the bonus.
  // Every Jerry symbol that lands on the park reels is also wild for that spin.
  stepCounts: [0, 1, 2],
  stepWeights: [42, 33, 25], // he moves on ~58% of spins (3.5 of 6)
};

export const HEART = {
  spins: 8, // a fixed number of spins: landing hearts doesn't add more
  pHeart: 0.171, // chance an empty square on reels 2-4 lands an Ooh La La heart on a spin
  values: [0.5, 1], // heart values (multiple of bet)...
  weights: [71, 29], // ...and how likely each one is
  // Hearts fill reels 2-4 (a full board) in about 1 in 15 Heart Links.
  // Mama: the Mama Bonus that starts the bonus only triggers it. Mama lands on reel 5 during the
  // spins (about 1.8 times a bonus, none guaranteed except on a full board) and multiplies every heart.
  pMama: 0.2135, // chance Mama lands on a spin (filling reels 2-4 also earns her bonus after the last spin)
  mamaValues: [2, 3],
  mamaWeights: [80, 20],
};

export const LUCKY = {
  chance: 0, // the wild-dropping Lucky Run is retired: lucky moments only tease a coming bonus
  wildCounts: [1, 2, 3],
  wildWeights: [45, 40, 15],
  placementTries: 30,
  minWin: 1, // when Jerry shows up, the spin pays at least this (multiple of bet)
};

/**
 * Jackpots (no Grand): fixed at 10x, 25x and 50x the bet (seed = cap and no growth; the pot
 * machinery can still make them progressive by raising `cap` and `contrib`). Plates in the base game and hearts in Heart Link can carry a jackpot label
 * (`tokenChance`, per plate or heart) instead of a value; it pays if that heart joins Jerry.
 */
export const JACKPOTS = {
  tiers: [
    { name: 'MINI', seed: 10, cap: 10, contrib: 0 },
    { name: 'MINOR', seed: 25, cap: 25, contrib: 0 },
    { name: 'MAJOR', seed: 50, cap: 50, contrib: 0 },
  ],
  tokenChance: [0.012, 0.004, 0.001],
};

export const LIMITS = {
  walkFloor: 0, // Doggy Park has no minimum: it pays exactly what Jerry wins
  heartFloor: 0, // Heart Link has no minimum: it pays exactly what the hearts are worth
  bonusCap: 200, // and at most this
  roundCap: 300, // nothing in one paid spin (base + bonuses) pays more
};

/**
 * Bonus buy prices, as a multiple of the bet. A buy plays one ordinary spin that triggers the
 * chosen bonus (Doggy Park with 3 paws = 6 spins; Heart Link with Jerry + Mama Bonus), so its price is the average payout of such
 * a spin divided by the 95% RTP target. `npm run sim` re-measures them.
 */
export const BUY = {
  walk: 37.4,
  heart: 47.8,
};

/** Free-play bet steps in credits. */
export const BET_STEPS = [0.2, 0.4, 1, 2, 5, 10];
export const STARTING_BALANCE = 1000;
