import { BASE_STRIPS, HEART, JACKPOTS, LIMITS, LUCKY, PAYTABLE, PLATES, TRIGGERS, WALK, WALK_STRIPS } from './config';
import { Rng, pickWeighted, randInt, seededRng } from './rng';
import { buildStrips } from './strips';
import { CELLS, REELS, ROWS, S, cellReel, cellRow } from './symbols';
import { WayWin, evaluateWays } from './ways';

export const baseStrips = buildStrips(BASE_STRIPS, 7001);
export const walkStrips = buildStrips(WALK_STRIPS, 9001);

const plateTotal = PLATES.weights.reduce((a, b) => a + b, 0);
const luckyTotal = LUCKY.wildWeights.reduce((a, b) => a + b, 0);

export interface SpinGrid {
  grid: number[]; // CELLS symbols, reel-major
  stops: number[]; // top stop position on each strip
}

export function spinReels(strips: number[][], rng: Rng): SpinGrid {
  const grid = new Array<number>(CELLS);
  const stops = new Array<number>(REELS);
  for (let r = 0; r < REELS; r++) {
    const strip = strips[r];
    const stop = randInt(rng, strip.length);
    stops[r] = stop;
    for (let row = 0; row < ROWS; row++) grid[r * ROWS + row] = strip[(stop + row) % strip.length];
  }
  return { grid, stops };
}

/** A jackpot label for a plate or heart: 0 Mini, 1 Minor, 2 Major, or -1 for none. */
export function rollJackpotToken(rng: Rng): number {
  let r = rng();
  for (let t = 0; t < JACKPOTS.tokenChance.length; t++) {
    r -= JACKPOTS.tokenChance[t];
    if (r < 0) return t;
  }
  return -1;
}

/** A plate's value; a jackpot plate is stored as -(tier + 1). */
export function rollPlateValue(rng: Rng): number {
  const jp = rollJackpotToken(rng);
  if (jp >= 0) return -(jp + 1);
  return PLATES.values[pickWeighted(rng, PLATES.weights, plateTotal)];
}

/** Jackpot tier of a plate value, or -1. */
export const plateJackpot = (v: number) => (v < 0 ? -v - 1 : -1);

const count = (grid: ArrayLike<number>, sym: number) => {
  let n = 0;
  for (let i = 0; i < grid.length; i++) if (grid[i] === sym) n++;
  return n;
};

/* ------------------------------------------------------------------ */
/* Lucky Run: Jerry dashes across and drops wilds, always for a win.   */
/* ------------------------------------------------------------------ */

export interface LuckyRun {
  wildCells: number[];
}

function applyLuckyRun(grid: number[], rng: Rng): LuckyRun | null {
  const n = LUCKY.wildCounts[pickWeighted(rng, LUCKY.wildWeights, luckyTotal)];
  const candidates: number[] = [];
  // Reels 2-4 only, like the regular wild.
  for (let i = ROWS; i < CELLS - ROWS; i++) {
    if (grid[i] !== S.PAW && grid[i] !== S.PLATE && grid[i] !== S.WILD) candidates.push(i);
  }
  for (let t = 0; t < LUCKY.placementTries; t++) {
    const pool = candidates.slice();
    const chosen: number[] = [];
    for (let k = 0; k < n && pool.length; k++) chosen.push(pool.splice(randInt(rng, pool.length), 1)[0]);
    const test = grid.slice();
    for (const c of chosen) test[c] = S.WILD;
    if (evaluateWays(test) >= LUCKY.minWin) {
      for (const c of chosen) grid[c] = S.WILD;
      return { wildCells: chosen.sort((a, b) => a - b) };
    }
  }
  return null; // no winning placement found: Jerry doesn't show up this time
}

/* ------------------------------------------------------------------ */
/* Bonus 1: Doggy Park                                                */
/* ------------------------------------------------------------------ */

export interface WalkSpin {
  grid: number[]; // landed symbols (before Jerry's overlay)
  stops: number[];
  from: number; // Jerry's cell before the spin
  to: number; // Jerry's cell after eating (same as from if no food)
  path: number[]; // cells he walked through this spin (they become crumb wilds)
  crumbs: number[]; // every crumb wild on the reels after this spin's walk (they never go away)
  jerryWilds: number[]; // Jerry symbols that landed this spin and turned wild (this spin only)
  ate: boolean;
  boost: number; // multiplier gained from the treat (0 if none eaten)
  multiplier: number; // multiplier in effect for this spin's wins
  finalGrid: number[]; // grid used for evaluation (wilds applied)
  wins: WayWin[];
  win: number;
  extraSpins: number;
  spinsLeft: number; // after this spin
}

export interface WalkResult {
  kind: 'walk';
  startSpins: number;
  startCell: number;
  spins: WalkSpin[];
  rawTotal: number;
  total: number; // after floor and cap
}

/** Squares next to `c` (up, down, left, right). */
function neighbours(c: number): number[] {
  const r = cellReel(c), w = cellRow(c);
  const out: number[] = [];
  if (r > 0) out.push(c - ROWS);
  if (r < REELS - 1) out.push(c + ROWS);
  if (w > 0) out.push(c - 1);
  if (w < ROWS - 1) out.push(c + 1);
  return out;
}

export function playWalk(paws: number, rng: Rng, details = true): WalkResult {
  const startSpins = WALK.spinsForPaws[Math.min(5, paws)];
  let spinsLeft = startSpins;
  let played = 0;
  let pos = randInt(rng, CELLS);
  const startCell = pos;
  const mult = 1;
  let rawTotal = 0;
  const spins: WalkSpin[] = [];
  // Park wilds stay on the reels for the rest of the bonus.
  const sticky = new Set<number>();

  while (spinsLeft > 0) {
    spinsLeft--;
    played++;
    const { grid, stops } = spinReels(walkStrips, rng);
    const finalGrid = grid.slice();
    const from = pos;
    // Jerry roams the dog park: each spin he trots 0, 1 or 2 squares in a random direction
    // (preferring squares that aren't wild yet), and every square he leaves becomes a sticky wild.
    const steps = WALK.stepCounts[pickWeighted(rng, WALK.stepWeights)];
    const path: number[] = [];
    const ate = false;
    const boost = 0;
    for (let k = 0; k < steps; k++) {
      const nbrs = neighbours(pos);
      const fresh = nbrs.filter((n) => !sticky.has(n) && !path.includes(n));
      const pool = fresh.length ? fresh : nbrs;
      path.push(pos);
      pos = pool[randInt(rng, pool.length)];
    }
    for (const c of path) sticky.add(c);
    sticky.delete(pos);
    for (const c of sticky) finalGrid[c] = S.WILD;
    finalGrid[pos] = S.WILD;
    // Every Jerry that lands on the park reels is wild for that spin.
    const jerryWilds: number[] = [];
    for (let i = 0; i < CELLS; i++) if (finalGrid[i] === S.JERRY) { finalGrid[i] = S.WILD; jerryWilds.push(i); }

    let extra = 0;
    if (count(finalGrid, S.PAW) >= WALK.retriggerPaws && played + spinsLeft < WALK.maxSpins) {
      extra = Math.min(WALK.retriggerSpins, WALK.maxSpins - played - spinsLeft);
      spinsLeft += extra;
    }
    const wins: WayWin[] | undefined = details ? [] : undefined;
    // Jerry's appetite multiplier applies to every win on the spin.
    const win = evaluateWays(finalGrid, undefined, wins, PAYTABLE) * mult;
    if (wins) for (const w of wins) w.pay *= mult;
    rawTotal += win;
    if (details) {
      spins.push({ grid, stops, from, to: pos, path, ate, boost, multiplier: mult, crumbs: [...sticky], jerryWilds, finalGrid, wins: wins!, win, extraSpins: extra, spinsLeft });
    }
  }
  const total = Math.min(LIMITS.bonusCap, Math.max(LIMITS.walkFloor, rawTotal));
  return { kind: 'walk', startSpins, startCell, spins, rawTotal, total };
}

/* ------------------------------------------------------------------ */
/* Bonus 2: Heart Link — Jerry runs to Mama                            */
/* ------------------------------------------------------------------ */

/** Board cell types in Heart Link. */
export const HL_EMPTY = 0, HL_HEART = 1, HL_MAMA = 2, HL_JERRY = 3;

export interface MamaLanding {
  cell: number; // the reel 5 square she lands on (she then expands to fill reel 5)
  mult: number; // the multiplier she shows: every heart value on the board is multiplied by it
}

export interface HeartStep {
  landed: { cell: number; type: number; value: number; jackpot: number }[]; // new hearts (value before Mama); jackpot tier or -1
  mama: MamaLanding | null; // Mama landed at random on this spin
  boardFull: boolean; // the hearts filled every square of reels 2-4 on this spin (Mama is then guaranteed after the last spin)
  values: number[]; // every heart value on the board after this respin (Mama applied)
  spinsLeft: number; // after this spin
}

export interface HeartResult {
  kind: 'heart';
  initial: { cell: number; value: number; jackpot: number }[]; // plates on reels 2-4 become hearts (value before Mama)
  initialMama: MamaLanding | null; // always null: the Mama Bonus that starts the bonus doesn't multiply
  startValues: number[]; // starting heart values (the plates)
  steps: HeartStep[];
  types: number[]; // final board
  values: number[];
  jackpots: number[]; // jackpot tier on each heart, or -1
  wonJackpots: number[]; // tiers of the jackpot hearts on the final board, left to right
  collected: number[]; // every heart on the final board, left to right (they all pay)
  /** Full board: Mama's guaranteed bonus multiplier, awarded after the last spin (values after it). */
  fullBoardMama: { mama: MamaLanding; values: number[] } | null;
  mamaCount: number; // how many times Mama landed (random landings plus the full-board bonus)
  heartSum: number; // sum of every heart value at the end
  rawTotal: number;
  total: number; // after floor and cap
}

const isHeartCol = (c: number) => { const r = cellReel(c); return r >= 1 && r <= REELS - 2; };

/** Every heart on the board, left to right. */
export function heartsOnBoard(types: ArrayLike<number>): number[] {
  const out: number[] = [];
  for (let i = 0; i < types.length; i++) if (types[i] === HL_HEART) out.push(i);
  return out;
}

export function rollHeartValue(rng: Rng): number {
  return HEART.values[pickWeighted(rng, HEART.weights)];
}

export function rollMamaMultiplier(rng: Rng): number {
  return HEART.mamaValues[pickWeighted(rng, HEART.mamaWeights)];
}

/**
 * Heart Link: Jerry fills reel 1. Hearts with values land on reels 2-4 and stick. Whenever Mama
 * lands on reel 5 on a respin (at random, and always when the hearts fill reels 2-4) she expands,
 * shows a multiplier and multiplies every heart value on the board before the next spin. When the
 * spins run out, every heart pays its value. Jackpot hearts pay their jackpot (not multiplied).
 */
export function playHeart(grid: number[], plateValues: number[], rng: Rng, details = true): HeartResult {
  const types = new Array<number>(CELLS).fill(HL_EMPTY);
  const values = new Array<number>(CELLS).fill(0);
  for (let row = 0; row < ROWS; row++) types[row] = HL_JERRY;
  const jackpots = new Array<number>(CELLS).fill(-1);
  const initial: { cell: number; value: number; jackpot: number }[] = [];
  let mamaCell = -1;
  for (let i = 0; i < CELLS; i++) {
    if (grid[i] === S.PLATE && isHeartCol(i)) {
      const jp = plateJackpot(plateValues[i]);
      types[i] = HL_HEART;
      values[i] = jp >= 0 ? 0 : plateValues[i];
      jackpots[i] = jp;
      initial.push({ cell: i, value: values[i], jackpot: jp });
    } else if (grid[i] === S.MBONUS && cellReel(i) === REELS - 1 && mamaCell < 0) {
      mamaCell = i;
    }
  }
  const multiplyAll = (m: number) => { for (let i = 0; i < CELLS; i++) if (types[i] === HL_HEART && jackpots[i] < 0) values[i] *= m; };
  let mamaCount = 0;
  // The Mama Bonus that starts Heart Link only triggers it; Mama multiplies when she lands on a respin.
  const initialMama: MamaLanding | null = null;
  void mamaCell;
  const startValues = values.slice();
  const steps: HeartStep[] = [];
  let spinsLeft = HEART.spins;
  const open = () => types.some((t, i) => t === HL_EMPTY && isHeartCol(i));
  let fullDone = false; // the full-board guarantee happens once
  // Every spin plays, even after the board fills: the rest are chances for Mama.
  while (spinsLeft > 0) {
    const landed: { cell: number; type: number; value: number; jackpot: number }[] = [];
    for (let i = ROWS; i < CELLS - ROWS; i++) {
      if (types[i] !== HL_EMPTY) continue;
      if (rng() < HEART.pHeart) {
        const jp = rollJackpotToken(rng);
        const v = jp >= 0 ? 0 : rollHeartValue(rng);
        types[i] = HL_HEART; values[i] = v; jackpots[i] = jp;
        landed.push({ cell: i, type: HL_HEART, value: v, jackpot: jp });
      }
    }
    let mama: MamaLanding | null = null;
    // Mama lands at random on any spin. Filling reels 2-4 earns her bonus multiplier after the last spin.
    const mamaRoll = rng() < HEART.pMama;
    const boardFull = !fullDone && !open();
    if (boardFull) fullDone = true;
    if (mamaRoll) {
      mama = { cell: (REELS - 1) * ROWS + randInt(rng, ROWS), mult: rollMamaMultiplier(rng) };
      multiplyAll(mama.mult);
      mamaCount++;
    }
    // A fixed number of spins: nothing that lands adds more.
    spinsLeft--;
    if (details) steps.push({ landed, mama, boardFull, values: values.slice(), spinsLeft });
  }
  // Full board: after every spin has played, Mama pops up with her bonus multiplier.
  let fullBoardMama: HeartResult['fullBoardMama'] = null;
  if (fullDone) {
    const mama = { cell: (REELS - 1) * ROWS + randInt(rng, ROWS), mult: rollMamaMultiplier(rng) };
    multiplyAll(mama.mult);
    mamaCount++;
    fullBoardMama = { mama, values: values.slice() };
  }
  const collected = heartsOnBoard(types);
  const wonJackpots: number[] = [];
  let heartSum = 0;
  for (const c of collected) { heartSum += values[c]; if (jackpots[c] >= 0) wonJackpots.push(jackpots[c]); }
  const rawTotal = heartSum;
  const total = Math.min(LIMITS.bonusCap, Math.max(LIMITS.heartFloor, rawTotal));
  return { kind: 'heart', initial, initialMama, startValues, steps, types, values, jackpots, wonJackpots, collected, fullBoardMama, mamaCount, heartSum, rawTotal, total };
}

/** Heart Link starts when a Jerry Bonus (reel 1) and a Mama Bonus (reel 5) land together. */
export function heartTriggered(grid: ArrayLike<number>): boolean {
  let jerry = false, mama = false;
  for (let row = 0; row < ROWS; row++) {
    if (grid[row] === S.JBONUS) jerry = true;
    if (grid[(REELS - 1) * ROWS + row] === S.MBONUS) mama = true;
  }
  return jerry && mama;
}

/* ------------------------------------------------------------------ */
/* A full paid round                                                   */
/* ------------------------------------------------------------------ */

export interface RoundResult {
  landedGrid: number[]; // what the reels stopped on
  stops: number[];
  plateValues: number[]; // value for every PLATE cell (0 elsewhere)
  lucky: LuckyRun | null;
  grid: number[]; // after the Lucky Run's wilds
  wins: WayWin[];
  baseWin: number;
  walk: WalkResult | null;
  heart: HeartResult | null;
  total: number; // multiple of bet, after the round cap
  capped: boolean;
}

export function playRound(rng: Rng, details = true): RoundResult {
  const { grid: landedGrid, stops } = spinReels(baseStrips, rng);
  const plateValues = new Array<number>(CELLS).fill(0);
  for (let i = 0; i < CELLS; i++) if (landedGrid[i] === S.PLATE) plateValues[i] = rollPlateValue(rng);

  const grid = landedGrid.slice();
  const lucky = rng() < LUCKY.chance ? applyLuckyRun(grid, rng) : null;

  const wins: WayWin[] | undefined = details ? [] : undefined;
  const baseWin = evaluateWays(grid, undefined, wins);

  const paws = count(grid, S.PAW);
  const walk = paws >= TRIGGERS.walkPaws ? playWalk(paws, rng, details) : null;
  const heart = heartTriggered(grid) ? playHeart(grid, plateValues, rng, details) : null;

  const raw = baseWin + (walk?.total ?? 0) + (heart?.total ?? 0);
  const total = Math.min(LIMITS.roundCap, raw);
  return { landedGrid, stops, plateValues, lucky, grid, wins: wins ?? [], baseWin, walk, heart, total, capped: raw > total };
}

/* ------------------------------------------------------------------ */
/* Bonus buy                                                           */
/* ------------------------------------------------------------------ */

export type BuyKind = 'walk' | 'heart';

/** Does this round count as a bought bonus of the given kind? */
export function isBuyRound(r: RoundResult, kind: BuyKind): boolean {
  if (kind === 'walk') return !!r.walk && !r.heart && r.walk.startSpins === WALK.spinsForPaws[TRIGGERS.walkPaws];
  return !!r.heart && !r.walk;
}

/**
 * A bought bonus is an ordinary paid spin that happens to trigger the chosen bonus
 * (for Doggy Park, exactly 3 paws and 6 free spins). We search seeded spins quickly, then
 * replay the winning seed with full details so what you see is that exact spin.
 */
export function playBuyRound(kind: BuyKind, rng: Rng): RoundResult {
  const base = Math.floor(rng() * 2 ** 31);
  for (let i = 0; i < 1_000_000; i++) {
    if (isBuyRound(playRound(seededRng(base + i), false), kind)) return playRound(seededRng(base + i), true);
  }
  throw new Error('no bonus found');
}
