import { BASE_REELS, BONUS_WEIGHTS, LIMITS, PAYTABLE, SCATTER_CHANCE, SPICE, Tier } from './config';
import { Rng, pickWeighted } from '../../../src/math/rng';
import { PAYING, REELS, ROWS, S } from './symbols';

export interface WayWin {
  symbol: number;
  length: number; // 3, 4 or 5 reels
  ways: number; // ways, wild multipliers included
  pay: number; // multiple of total bet
  cells: number[];
}

export interface SpinOutcome {
  grid: number[];
  /** Wild multiplier on each square (1 except bonus wilds). */
  mults: number[];
  wins: WayWin[];
  win: number;
}

export interface BonusResult {
  tier: Tier;
  scatters: number;
  spins: SpinOutcome[];
  rawTotal: number;
}

export interface RoundResult {
  base: SpinOutcome;
  /** Bonus symbols that landed (3+ start the bonus). */
  scatters: number;
  scatterCells: number[];
  bonus: BonusResult | null;
  baseWin: number;
  total: number;
  capped: boolean;
}

interface Table { syms: number[]; w: number[]; total: number }
const tables = new WeakMap<object, Map<number, Table>>();
/** Draw table for a reel set; `wild` < 0 means no wilds (reels 1 and 5). */
function table(weights: Record<number, number>, wild: number): Table {
  let m = tables.get(weights);
  if (!m) { m = new Map(); tables.set(weights, m); }
  let t = m.get(wild);
  if (!t) {
    const syms = Object.keys(weights).map(Number);
    const w = syms.map((s) => weights[s]);
    if (wild > 0) { syms.push(S.WILD); w.push(wild); }
    t = { syms, w, total: w.reduce((a, b) => a + b, 0) };
    m.set(wild, t);
  }
  return t;
}

function drawCell(reel: number, weights: Record<number, number>, wild: number, rng: Rng): number {
  const t = table(weights, reel >= 1 && reel <= 3 ? wild : -1);
  return t.syms[pickWeighted(rng, t.w, t.total)];
}

/**
 * 243 ways, left to right from reel 1. Wilds stand in for every paying symbol; a wild's
 * multiplier counts as that many ways. A win needs a natural symbol (reel 1 has no wilds,
 * so it always does).
 */
export function evaluateWays(grid: number[], mults: number[]): WayWin[] {
  const wins: WayWin[] = [];
  for (const sym of PAYING) {
    let ways = 1, len = 0;
    for (let r = 0; r < REELS; r++) {
      let c = 0;
      for (let row = 0; row < ROWS; row++) {
        const i = r * ROWS + row;
        if (grid[i] === sym) c += 1;
        else if (grid[i] === S.WILD) c += mults[i];
      }
      if (!c) break;
      ways *= c;
      len++;
    }
    if (len < 3) continue;
    const cells: number[] = [];
    for (let i = 0; i < len * ROWS; i++) if (grid[i] === sym || grid[i] === S.WILD) cells.push(i);
    wins.push({ symbol: sym, length: len, ways, pay: PAYTABLE[sym][len - 3] * ways, cells });
  }
  return wins;
}

const sum = (a: { pay: number }[]) => a.reduce((s, w) => s + w.pay, 0);

/** A regular spin: 5x3, wilds x1, up to one bonus symbol per reel. */
export function baseSpin(rng: Rng): { out: SpinOutcome; scatterCells: number[] } {
  const grid = new Array<number>(REELS * ROWS);
  const scatterCells: number[] = [];
  for (let r = 0; r < REELS; r++) {
    const sc = rng() < SCATTER_CHANCE ? Math.floor(rng() * ROWS) : -1;
    for (let row = 0; row < ROWS; row++) {
      const i = r * ROWS + row;
      if (row === sc) { grid[i] = S.BONUS; scatterCells.push(i); } else grid[i] = drawCell(r, BASE_REELS.weights, BASE_REELS.wild, rng);
    }
  }
  const mults = new Array<number>(grid.length).fill(1);
  const wins = evaluateWays(grid, mults);
  return { out: { grid, mults, wins, win: sum(wins) }, scatterCells };
}

/** One free spin at the chosen spice level. */
export function bonusSpin(tier: Tier, rng: Rng): SpinOutcome {
  const spec = SPICE[tier];
  const grid = new Array<number>(REELS * ROWS);
  const mults = new Array<number>(grid.length).fill(1);
  for (let r = 0; r < REELS; r++) {
    for (let row = 0; row < ROWS; row++) {
      const i = r * ROWS + row;
      grid[i] = drawCell(r, BONUS_WEIGHTS, spec.wild, rng);
      if (grid[i] === S.WILD) mults[i] = spec.mults[pickWeighted(rng, spec.multWeights)];
    }
  }
  const wins = evaluateWays(grid, mults);
  return { grid, mults, wins, win: sum(wins) };
}

export function freeSpins(tier: Tier, scatters: number): number {
  return SPICE[tier].spins[Math.min(5, Math.max(3, scatters)) - 3];
}

export function playBonus(tier: Tier, scatters: number, rng: Rng): BonusResult {
  const spins: SpinOutcome[] = [];
  for (let k = freeSpins(tier, scatters); k > 0; k--) spins.push(bonusSpin(tier, rng));
  return { tier, scatters, spins, rawTotal: sum(spins.map((s) => ({ pay: s.win }))) };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * A regular spin. The bonus is played separately once the player picks a spice level
 * (`finishRound`); for the simulation `chooseTier` picks it straight away.
 */
export function playRound(rng: Rng, chooseTier?: (scatters: number) => Tier): RoundResult {
  const { out: base, scatterCells } = baseSpin(rng);
  const scatters = scatterCells.length;
  const round: RoundResult = { base, scatters, scatterCells, bonus: null, baseWin: base.win, total: 0, capped: false };
  if (scatters >= 3 && chooseTier) round.bonus = playBonus(chooseTier(scatters), scatters, rng);
  return settle(round);
}

/** A bought bonus: a real spin that lands 3+ pots (searched for, so the odds are the game's own). */
export function playBuyRound(rng: Rng): RoundResult {
  for (let i = 0; i < 5_000_000; i++) {
    const r = playRound(rng);
    if (r.scatters >= 3) return r;
  }
  throw new Error('no bonus found');
}

/** Add the bonus once its spice level is chosen. */
export function finishRound(round: RoundResult, tier: Tier, rng: Rng): RoundResult {
  round.bonus = playBonus(tier, round.scatters, rng);
  return settle(round);
}

function settle(r: RoundResult): RoundResult {
  const raw = r.base.win + (r.bonus?.rawTotal ?? 0);
  r.total = round2(Math.min(LIMITS.roundCap, raw));
  r.capped = raw > LIMITS.roundCap;
  return r;
}
