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
/* Bonus 2: Heart Link (Jerry & Mama)                                  */
/* ------------------------------------------------------------------ */

export const HL_EMPTY = 0, HL_PLATE = 1, HL_HEART = 2;

export interface HeartStep {
  landed: { cell: number; type: number; value: number }[];
  respinsLeft: number; // after this respin
  linked: number[]; // cells currently on a Mama-to-Jerry chain
}

export interface HeartResult {
  kind: 'heart';
  initial: { cell: number; value: number }[];
  steps: HeartStep[];
  types: number[]; // final board
  values: number[];
  linked: number[]; // final linked cells
  plateSum: number;
  linkedBonus: number; // extra paid for linked plates
  rawTotal: number;
  total: number; // after floor and cap
}

/** Cells in any 4-connected group that touches both reel 1 (Mama's side) and reel 5 (Jerry's side). */
export function findLinked(types: ArrayLike<number>): number[] {
  const seen = new Uint8Array(CELLS);
  const linked: number[] = [];
  for (let start = 0; start < ROWS; start++) {
    if (types[start] === HL_EMPTY || seen[start]) continue;
    const group: number[] = [];
    const stack = [start];
    seen[start] = 1;
    let touchesRight = false;
    while (stack.length) {
      const c = stack.pop()!;
      group.push(c);
      const r = cellReel(c), w = cellRow(c);
      if (r === REELS - 1) touchesRight = true;
      const nbrs = [r > 0 ? c - ROWS : -1, r < REELS - 1 ? c + ROWS : -1, w > 0 ? c - 1 : -1, w < ROWS - 1 ? c + 1 : -1];
      for (const nb of nbrs) {
        if (nb >= 0 && !seen[nb] && types[nb] !== HL_EMPTY) { seen[nb] = 1; stack.push(nb); }
      }
    }
    if (touchesRight) linked.push(...group);
  }
  return linked.sort((a, b) => a - b);
}

export function playHeart(grid: number[], plateValues: number[], rng: Rng, details = true): HeartResult {
  const types = new Array<number>(CELLS).fill(HL_EMPTY);
  const values = new Array<number>(CELLS).fill(0);
  const initial: { cell: number; value: number }[] = [];
  for (let i = 0; i < CELLS; i++) {
    if (grid[i] === S.PLATE) {
      types[i] = HL_PLATE;
      values[i] = plateValues[i];
      initial.push({ cell: i, value: plateValues[i] });
    }
  }
  const steps: HeartStep[] = [];
  let respins = HEART.respins;
  let filled = initial.length;
  while (respins > 0 && filled < CELLS) {
    const landed: { cell: number; type: number; value: number }[] = [];
    for (let i = 0; i < CELLS; i++) {
      if (types[i] !== HL_EMPTY) continue;
      const r = rng();
      if (r < HEART.pPlate) {
        const v = rollPlateValue(rng);
        types[i] = HL_PLATE; values[i] = v;
        landed.push({ cell: i, type: HL_PLATE, value: v });
      } else if (r < HEART.pPlate + HEART.pHeart) {
        types[i] = HL_HEART;
        landed.push({ cell: i, type: HL_HEART, value: 0 });
      }
    }
    filled += landed.length;
    respins = landed.length ? HEART.respins : respins - 1;
    if (details) steps.push({ landed, respinsLeft: respins, linked: findLinked(types) });
  }
  const linked = findLinked(types);
  let plateSum = 0;
  for (let i = 0; i < CELLS; i++) if (types[i] === HL_PLATE) plateSum += values[i];
  let linkedBonus = 0;
  for (const c of linked) if (types[c] === HL_PLATE) linkedBonus += values[c] * (HEART.linkMultiplier - 1);
  const rawTotal = plateSum + linkedBonus;
  const total = Math.min(LIMITS.bonusCap, Math.max(LIMITS.heartFloor, rawTotal));
  return { kind: 'heart', initial, steps, types, values, linked, plateSum, linkedBonus, rawTotal, total };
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
