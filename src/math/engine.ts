import { BASE_STRIPS, HEART, LIMITS, LUCKY, PLATES, TRIGGERS, WALK, WALK_STRIPS } from './config';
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

export function rollPlateValue(rng: Rng): number {
  return PLATES.values[pickWeighted(rng, PLATES.weights, plateTotal)];
}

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

function nearestFood(grid: number[], from: number, rng: Rng): number {
  let best = -1;
  let bestD = Infinity;
  let ties = 0;
  const fr = cellReel(from), fw = cellRow(from);
  for (let i = 0; i < CELLS; i++) {
    if (i === from || grid[i] !== S.FOOD) continue;
    const d = Math.abs(cellReel(i) - fr) + Math.abs(cellRow(i) - fw);
    if (d < bestD) { bestD = d; best = i; ties = 1; }
    else if (d === bestD) { ties++; if (rng() * ties < 1) best = i; }
  }
  return best;
}

/** Walk across reels first, then along rows. Returns cells left behind (start included, destination excluded). */
function walkPath(from: number, to: number): number[] {
  const path: number[] = [];
  let r = cellReel(from), w = cellRow(from);
  const tr = cellReel(to), tw = cellRow(to);
  while (r !== tr || w !== tw) {
    path.push(r * ROWS + w);
    if (r !== tr) r += Math.sign(tr - r);
    else w += Math.sign(tw - w);
  }
  return path;
}

/** The cell reached after `steps` steps along a path (path[i] is the cell left on step i+1). */
function stepAlong(path: number[], steps: number, target: number): number {
  return steps < path.length ? path[steps] : target;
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
    const target = nearestFood(grid, from, rng);
    let path: number[] = [];
    let ate = false;
    let boost = 0;
    if (target >= 0) {
      const full = walkPath(from, target);
      path = full.slice(0, WALK.maxSteps);
      ate = full.length <= WALK.maxSteps;
      // Without reaching the food he still trots part of the way there.
      pos = ate ? target : stepAlong(full, WALK.maxSteps, target);
      if (ate) { boost = WALK.treatBoosts[pickWeighted(rng, WALK.treatWeights)]; mult = Math.min(WALK.maxMultiplier, mult + boost); }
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
  landed: { cell: number; type: number; value: number }[]; // value: heart credits or Mama's multiplier
  respinsLeft: number; // after this respin
  connected: number[]; // hearts and Mamas currently joined to Jerry
}

export interface HeartResult {
  kind: 'heart';
  initial: { cell: number; value: number }[]; // trigger plates on reels 2-4 become hearts
  steps: HeartStep[];
  types: number[]; // final board
  values: number[];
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
  const initial: { cell: number; value: number }[] = [];
  for (let i = 0; i < CELLS; i++) {
    if (grid[i] === S.PLATE && isHeartCol(i)) {
      types[i] = HL_HEART;
      values[i] = plateValues[i];
      initial.push({ cell: i, value: plateValues[i] });
    }
  }
  const steps: HeartStep[] = [];
  let respins = HEART.respins;
  const open = () => types.some((t, i) => t === HL_EMPTY && (isHeartCol(i) || isMamaCol(i)));
  while (respins > 0 && open()) {
    const landed: { cell: number; type: number; value: number }[] = [];
    for (let i = ROWS; i < CELLS; i++) {
      if (types[i] !== HL_EMPTY) continue;
      if (isHeartCol(i)) {
        if (rng() < HEART.pHeart) {
          const v = rollHeartValue(rng);
          types[i] = HL_HEART; values[i] = v;
          landed.push({ cell: i, type: HL_HEART, value: v });
        }
      } else if (rng() < HEART.pMama) {
        const m = rollMamaMultiplier(rng);
        types[i] = HL_MAMA; values[i] = m;
        landed.push({ cell: i, type: HL_MAMA, value: m });
      }
    }
    respins = landed.length ? HEART.respins : respins - 1;
    if (details) steps.push({ landed, respinsLeft: respins, connected: connectedToJerry(types) });
  }
  const connected = connectedToJerry(types);
  let heartSum = 0, mamaSum = 0;
  const order: number[] = [];
  for (const c of connected) {
    if (types[c] === HL_HEART) { heartSum += values[c]; order.push(c); }
    else if (types[c] === HL_MAMA) mamaSum += values[c];
  }
  const mamaMultiplier = mamaSum > 0 ? mamaSum : 1;
  const rawTotal = heartSum * mamaMultiplier;
  const total = Math.min(LIMITS.bonusCap, Math.max(LIMITS.heartFloor, rawTotal));
  return { kind: 'heart', initial, steps, types, values, connected, order, heartSum, mamaMultiplier, rawTotal, total };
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
