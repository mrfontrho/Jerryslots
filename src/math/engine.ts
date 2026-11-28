import { BASE_STRIPS, HEART, JACKPOTS, LIMITS, LUCKY, PLATES, TRIGGERS, WALK, WALK_STRIPS } from './config';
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
/* Bonus 1: Hungry Jerry Walk                                          */
/* ------------------------------------------------------------------ */

export interface WalkSpin {
  grid: number[]; // landed symbols (before Jerry's overlay)
  stops: number[];
  from: number; // Jerry's cell before the spin
  to: number; // Jerry's cell after eating (same as from if no food)
  path: number[]; // cells he walked through this spin (they become crumb wilds)
  crumbs: number[]; // every crumb wild on the reels after this spin's walk (they never go away)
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
  let mult = 1;
  let rawTotal = 0;
  const spins: WalkSpin[] = [];
  // Crumb wilds stay on the reels for the rest of the bonus.
  const sticky = new Set<number>();

  while (spinsLeft > 0) {
    spinsLeft--;
    played++;
    const { grid, stops } = spinReels(walkStrips, rng);
    const finalGrid = grid.slice();
    const from = pos;
    // Jerry wanders 0, 1 or 2 squares at random. Every square he leaves becomes a sticky wild.
    // If a treat is right next to him he goes for it, and stops to eat.
    const steps = WALK.stepCounts[pickWeighted(rng, WALK.stepWeights)];
    const path: number[] = [];
    let ate = false;
    let boost = 0;
    for (let k = 0; k < steps; k++) {
      const nbrs = neighbours(pos);
      const food = nbrs.filter((n) => grid[n] === S.FOOD);
      const fresh = nbrs.filter((n) => !sticky.has(n) && !path.includes(n));
      const pool = food.length ? food : fresh.length ? fresh : nbrs;
      const next = pool[randInt(rng, pool.length)];
      path.push(pos);
      pos = next;
      if (grid[pos] === S.FOOD) {
        ate = true;
        boost = WALK.treatBoosts[pickWeighted(rng, WALK.treatWeights)];
        mult = Math.min(WALK.maxMultiplier, mult + boost);
        break;
      }
    }
    for (const c of path) sticky.add(c);
    sticky.delete(pos);
    for (const c of sticky) finalGrid[c] = S.WILD;
    finalGrid[pos] = S.WILD;

    let extra = 0;
    if (count(finalGrid, S.PAW) >= WALK.retriggerPaws && played + spinsLeft < WALK.maxSpins) {
      extra = Math.min(WALK.retriggerSpins, WALK.maxSpins - played - spinsLeft);
      spinsLeft += extra;
    }
    const wins: WayWin[] | undefined = details ? [] : undefined;
    // Jerry's appetite multiplier applies to every win on the spin.
    const win = evaluateWays(finalGrid, undefined, wins) * mult;
    if (wins) for (const w of wins) w.pay *= mult;
    rawTotal += win;
    if (details) {
      spins.push({ grid, stops, from, to: pos, path, ate, boost, multiplier: mult, crumbs: [...sticky], finalGrid, wins: wins!, win, extraSpins: extra, spinsLeft });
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

export interface HeartStep {
  landed: { cell: number; type: number; value: number; jackpot: number }[]; // value: heart credits or Mama's multiplier; jackpot tier or -1
  respinsLeft: number; // after this respin
  connected: number[]; // hearts and Mamas currently joined to Jerry
}

export interface HeartResult {
  kind: 'heart';
  initial: { cell: number; value: number; jackpot: number }[]; // trigger plates on reels 2-4 become hearts
  steps: HeartStep[];
  types: number[]; // final board
  values: number[];
  jackpots: number[]; // jackpot tier on each heart, or -1
  wonJackpots: number[]; // tiers of joined jackpot hearts, in the order Jerry reaches them
  connected: number[]; // final chain (hearts and Mamas joined to Jerry)
  order: number[]; // connected hearts in the order Jerry reaches them (for the payout)
  heartSum: number; // value of connected hearts
  mamaMultiplier: number; // total multiplier of connected Mamas (1 if none)
  rawTotal: number;
  total: number; // after floor and cap
}

const isHeartCol = (c: number) => { const r = cellReel(c); return r >= 1 && r <= REELS - 2; };
const isMamaCol = (c: number) => cellReel(c) === REELS - 1;

/**
 * Everything joined to Jerry (who fills reel 1), reel by reel from left to right: every heart
 * on reel 2 is joined; hearts on the next reel join once the reel before has a joined heart;
 * Mamas on reel 5 join once reels 2, 3 and 4 all have hearts. Returned in reach order.
 */
export function connectedToJerry(types: ArrayLike<number>): number[] {
  const order: number[] = [];
  for (let r = 1; r < REELS; r++) {
    const want = r === REELS - 1 ? HL_MAMA : HL_HEART;
    const found: number[] = [];
    for (let row = 0; row < ROWS; row++) if (types[r * ROWS + row] === want) found.push(r * ROWS + row);
    if (!found.length) break;
    order.push(...found);
  }
  return order;
}

export function rollHeartValue(rng: Rng): number {
  return HEART.values[pickWeighted(rng, HEART.weights)];
}

export function rollMamaMultiplier(rng: Rng): number {
  return HEART.mamaValues[pickWeighted(rng, HEART.mamaWeights)];
}

export function playHeart(grid: number[], plateValues: number[], rng: Rng, details = true): HeartResult {
  const types = new Array<number>(CELLS).fill(HL_EMPTY);
  const values = new Array<number>(CELLS).fill(0);
  for (let row = 0; row < ROWS; row++) types[row] = HL_JERRY;
  const jackpots = new Array<number>(CELLS).fill(-1);
  const initial: { cell: number; value: number; jackpot: number }[] = [];
  for (let i = 0; i < CELLS; i++) {
    if (grid[i] === S.PLATE && isHeartCol(i)) {
      const jp = plateJackpot(plateValues[i]);
      types[i] = HL_HEART;
      values[i] = jp >= 0 ? 0 : plateValues[i];
      jackpots[i] = jp;
      initial.push({ cell: i, value: values[i], jackpot: jp });
    }
  }
  const steps: HeartStep[] = [];
  let respins = HEART.respins;
  const open = () => types.some((t, i) => t === HL_EMPTY && (isHeartCol(i) || isMamaCol(i)));
  while (respins > 0 && open()) {
    const landed: { cell: number; type: number; value: number; jackpot: number }[] = [];
    for (let i = ROWS; i < CELLS; i++) {
      if (types[i] !== HL_EMPTY) continue;
      if (isHeartCol(i)) {
        if (rng() < HEART.pHeart) {
          const jp = rollJackpotToken(rng);
          const v = jp >= 0 ? 0 : rollHeartValue(rng);
          types[i] = HL_HEART; values[i] = v; jackpots[i] = jp;
          landed.push({ cell: i, type: HL_HEART, value: v, jackpot: jp });
        }
      } else if (rng() < HEART.pMama) {
        const m = rollMamaMultiplier(rng);
        types[i] = HL_MAMA; values[i] = m;
        landed.push({ cell: i, type: HL_MAMA, value: m, jackpot: -1 });
      }
    }
    respins = landed.length ? HEART.respins : respins - 1;
    if (details) steps.push({ landed, respinsLeft: respins, connected: connectedToJerry(types) });
  }
  const connected = connectedToJerry(types);
  let heartSum = 0, mamaSum = 0;
  const order: number[] = [];
  const wonJackpots: number[] = [];
  for (const c of connected) {
    if (types[c] === HL_HEART) { heartSum += values[c]; order.push(c); if (jackpots[c] >= 0) wonJackpots.push(jackpots[c]); }
    else if (types[c] === HL_MAMA) mamaSum += values[c];
  }
  const mamaMultiplier = mamaSum > 0 ? mamaSum : 1;
  const rawTotal = heartSum * mamaMultiplier;
  const total = Math.min(LIMITS.bonusCap, Math.max(LIMITS.heartFloor, rawTotal));
  return { kind: 'heart', initial, steps, types, values, jackpots, wonJackpots, connected, order, heartSum, mamaMultiplier, rawTotal, total };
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
  const plates = count(grid, S.PLATE);
  const walk = paws >= TRIGGERS.walkPaws ? playWalk(paws, rng, details) : null;
  const heart = plates >= TRIGGERS.heartPlates ? playHeart(grid, plateValues, rng, details) : null;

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
 * (for the Walk, exactly 3 paws and 6 free spins). We search seeded spins quickly, then
 * replay the winning seed with full details so what you see is that exact spin.
 */
export function playBuyRound(kind: BuyKind, rng: Rng): RoundResult {
  const base = Math.floor(rng() * 2 ** 31);
  for (let i = 0; i < 1_000_000; i++) {
    if (isBuyRound(playRound(seededRng(base + i), false), kind)) return playRound(seededRng(base + i), true);
  }
  throw new Error('no bonus found');
}
