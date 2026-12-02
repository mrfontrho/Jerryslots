import {
  BASE_FILL, BASE_LINE_PAYS, BASE_REFILL, BONUS, BONUS_FILL, BONUS_LINE_PAYS, BONUS_REFILL, COINS, Fill, LIMITS,
} from './config';
import { BASE_LINES, BONUS_LINES } from './lines';
import { Rng, pickWeighted } from '../../../src/math/rng';
import { BASE_ROWS, BONUS_ROWS, LOW, REELS, S, isCoin } from './symbols';

export type Pot = 'jerry' | 'sandy';
export type BonusKind = 'jerry' | 'sandy' | 'both';

/** One collapse: `removed` squares empty, everything above falls down, new symbols fall in from the top. */
export interface Collapse {
  removed: number[];
  grid: number[]; // the grid after the fall
}

/** Sandy after a win she was part of: she moves to a new 2x2 (`at`) or leaves for the rest of the spin. */
export interface SandyHop { action: 'move' | 'leave'; from: number[]; to: number[]; at: number; grid: number[] }

/** Jerry's bark: the big one (every plain symbol) or a small one (all of one plain symbol). */
export interface Bark extends Collapse { big: boolean }

/**
 * One pay-and-drop step: the winning lines pay and their symbols vanish (`grid` is after the
 * fall). Then, in this order: Sandy hops or leaves if she was in a win (bonus); and, if that
 * was the last tumble of a chain, Jerry barks (Bark and Combined bonuses).
 */
export interface CascadeStep extends Collapse { lines: LineWin[]; pay: number; sandy?: SandyHop; bark?: Bark }
export interface LineWin { line: number; symbol: number; length: number; cells: number[]; pay: number }

export interface SpinOutcome {
  rows: number;
  /** What the reels land on (coins included; Sandy's squares already WILD). */
  landed: number[];
  /** Sandy's 2x2 (bonus only): the four squares she lies on, and its top-left square. */
  sandy: number[];
  sandyAt: number;
  /** Jerry's big bark, when the spin landed with no wins at all (otherwise it follows the first chain of tumbles). */
  bark: Bark | null;
  /** Coins kick up to the bowls, then their squares fill in (regular spins only). */
  coins: { cell: number; kind: number }[];
  coinFill: Collapse | null;
  cascades: CascadeStep[];
  finalGrid: number[];
  lineWins: LineWin[];
  cascadeWin: number;
  lineWin: number;
  win: number;
}

export interface CoinEvent { cell: number; kind: number; pots: Pot[]; triggered: Pot[] }

export interface BonusResult { kind: BonusKind; spins: SpinOutcome[]; rawTotal: number; total: number }

export interface RoundResult {
  base: SpinOutcome;
  coinEvents: CoinEvent[];
  bonus: BonusResult | null;
  baseWin: number;
  total: number;
  capped: boolean;
}

const fillTotals = new WeakMap<Fill, { syms: number[]; weights: number[]; total: number }>();
function fillTable(f: Fill) {
  let t = fillTotals.get(f);
  if (!t) {
    const syms = Object.keys(f.weights).map(Number);
    const weights = syms.map((s) => f.weights[s]);
    t = { syms, weights, total: weights.reduce((a, b) => a + b, 0) };
    fillTotals.set(f, t);
  }
  return t;
}
function draw(f: Fill, rng: Rng, above: number): number {
  if (above >= 0 && above !== S.WILD && !isCoin(above) && f.weights[above] && rng() < f.stick) return above;
  const t = fillTable(f);
  return t.syms[pickWeighted(rng, t.weights, t.total)];
}

/** Repeat the symbol beside this square in the column to the left (longer runs on the lines). */
function fromLeft(g: number[], rows: number, r: number, row: number, rng: Rng): number {
  void rng;
  const s = g[(r - 1) * rows + row];
  return s === S.WILD || isCoin(s) ? -1 : s;
}

/** Land a full grid, column by column (a square can repeat the one to its left or above it). */
function landGrid(rows: number, f: Fill, rng: Rng): number[] {
  const g = new Array<number>(REELS * rows);
  for (let r = 0; r < REELS; r++) {
    let above = -1;
    for (let row = 0; row < rows; row++) {
      // A square can repeat its neighbour on the left (longer line runs), or the one above it.
      const left = r > 0 && f.hstick && rng() < f.hstick ? fromLeft(g, rows, r, row, rng) : -1;
      above = left >= 0 ? left : draw(f, rng, above);
      g[r * rows + row] = above;
    }
  }
  return g;
}

/**
 * Gravity: in each column the remaining symbols fall to the lowest open squares (squares in
 * `fixed`, Sandy's, never move and are skipped over), and new symbols fill the top.
 * The UI animates with the same rule.
 */
export function collapse(grid: number[], rows: number, removed: Set<number>, fixed: Set<number>, f: Fill, rng: Rng): number[] {
  const out = grid.slice();
  for (let r = 0; r < REELS; r++) {
    const slots: number[] = [];
    for (let row = 0; row < rows; row++) { const i = r * rows + row; if (!fixed.has(i)) slots.push(i); }
    const survivors = slots.filter((i) => !removed.has(i)).map((i) => grid[i]);
    const nNew = slots.length - survivors.length;
    if (!nNew) continue;
    // New symbols are drawn bottom-up so a clump reads naturally as it falls in.
    const fresh: number[] = [];
    let above = survivors.length ? survivors[0] : -1;
    for (let k = nNew - 1; k >= 0; k--) {
      const left = r > 0 && f.hstick && rng() < f.hstick ? fromLeft(out, rows, r, slots[k] % rows, rng) : -1;
      above = left >= 0 ? left : draw(f, rng, above);
      fresh.unshift(above);
    }
    const col = [...fresh, ...survivors];
    slots.forEach((i, k) => { out[i] = col[k]; });
  }
  return out;
}

/** Line pays: matching symbols from the left on each line, Sandy (wild) standing in. */
export function evaluateLines(grid: number[], rows: number, lines: number[][], pays: Record<number, number[]>): LineWin[] {
  const wins: LineWin[] = [];
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    let sym = -1, len = 0;
    for (let r = 0; r < REELS; r++) {
      const s = grid[r * rows + line[r]];
      if (s === S.WILD) { len++; continue; }
      if (!pays[s]) break;
      if (sym === -1) { sym = s; len++; continue; }
      if (s === sym) { len++; continue; }
      break;
    }
    if (sym === -1) sym = S.JERRY; // a line of nothing but Sandy pays as Jerry, the top symbol
    if (len < 3) continue;
    // A wild-led line could pay more as wilds alone: not possible here (Sandy covers at most 2 reels).
    const pay = pays[sym][len - 3];
    const cells: number[] = [];
    for (let r = 0; r < len; r++) cells.push(r * rows + line[r]);
    wins.push({ line: li, symbol: sym, length: len, cells, pay });
  }
  return wins;
}

const sum = (a: { pay: number }[]) => a.reduce((s, w) => s + w.pay, 0);

/** A random 2x2 for Sandy: its top-left square and its four squares. */
function sandySpot(rows: number, rng: Rng, avoid = -1): { at: number; cells: number[] } {
  let at: number;
  do { at = Math.floor(rng() * (REELS - 1)) * rows + Math.floor(rng() * (rows - 1)); } while (at === avoid);
  return { at, cells: [at, at + 1, at + rows, at + rows + 1] };
}

/**
 * Jerry's bark: every square of the chosen plain symbol types runs off (all of them for the
 * big bark, one random type for a small bark) and mostly-premium symbols fall in.
 */
function bark(grid: number[], rows: number, fixed: Set<number>, rng: Rng, full: boolean): Bark | null {
  const present = LOW.filter((t) => grid.some((s, i) => s === t && !fixed.has(i)));
  if (!present.length) return null;
  const types = full ? present : [present[Math.floor(rng() * present.length)]];
  const removed: number[] = [];
  for (let i = 0; i < grid.length; i++) if (types.includes(grid[i]) && !fixed.has(i)) removed.push(i);
  return { removed, grid: collapse(grid, rows, new Set(removed), fixed, BONUS.barkFill, rng), big: full };
}

/**
 * Pay, vanish, drop, repeat: every winning line pays, its symbols disappear and new ones fall
 * in, until no line wins. Regular spins use the 20 lines on 6x3; the bonuses the 50 lines on 6x6.
 * In the bonuses, after each tumble: if a paying line used Sandy she moves to a new 2x2
 * (`sandyMoveChance`) or else leaves for the rest of the spin.
 * Bark and Combined bonuses: Jerry only barks once the board has settled (no more natural
 * wins). The first time it's the big bark; after that, each chain of tumbles a bark sets off
 * ends with a small bark (`smallBarkChance`). A missed small bark, or a bark that sets off no
 * wins, ends the spin.
 */
function resolve(out: SpinOutcome, grid: number[], fixed: Set<number>, bonus: boolean, rng: Rng, barks = false) {
  const rows = out.rows;
  const refill = bonus ? BONUS_REFILL : BASE_REFILL;
  let bigDone = false, sinceBark = 0;
  for (let k = 0; k < BONUS.maxCascades; k++) {
    const lines = evaluateLines(grid, rows, bonus ? BONUS_LINES : BASE_LINES, bonus ? BONUS_LINE_PAYS : BASE_LINE_PAYS);
    if (!lines.length) {
      // Settled. Jerry barks: the big bark first, then (smallBarkChance) a small one after each chain.
      if (!barks || (bigDone && sinceBark === 0)) break;
      if (bigDone && rng() >= BONUS.smallBarkChance) break;
      const b = bark(grid, rows, fixed, rng, !bigDone);
      bigDone = true;
      sinceBark = 0;
      if (!b) break;
      const last = out.cascades[out.cascades.length - 1];
      if (last) last.bark = b; else out.bark = b;
      grid = b.grid;
      continue;
    }
    sinceBark++;
    const usedSandy = fixed.size > 0 && lines.some((w) => w.cells.some((c) => fixed.has(c)));
    const removed = new Set<number>();
    lines.forEach((w) => w.cells.forEach((c) => { if (!fixed.has(c)) removed.add(c); }));
    grid = collapse(grid, rows, removed, fixed, refill, rng);
    const step: CascadeStep = { lines, removed: [...removed].sort((a, b) => a - b), grid, pay: sum(lines) };
    if (usedSandy) {
      const from = [...fixed].sort((a, b) => a - b);
      if (rng() < BONUS.sandyMoveChance) {
        const spot = sandySpot(rows, rng, from[0]);
        fixed.clear(); spot.cells.forEach((c) => fixed.add(c));
        const g = grid.slice(); spot.cells.forEach((c) => { g[c] = S.WILD; });
        grid = collapse(g, rows, new Set(from.filter((c) => !fixed.has(c))), fixed, refill, rng);
        step.sandy = { action: 'move', from, to: spot.cells, at: spot.at, grid };
      } else {
        fixed.clear();
        grid = collapse(grid, rows, new Set(from), fixed, refill, rng);
        step.sandy = { action: 'leave', from, to: [], at: -1, grid };
      }
    }
    out.cascades.push(step);
  }
  out.finalGrid = grid;
  out.lineWins = [];
  out.cascadeWin = 0;
  out.lineWin = sum(out.cascades);
  out.win = out.lineWin;
}

const emptyOutcome = (rows: number, landed: number[]): SpinOutcome => ({
  rows, landed, sandy: [], sandyAt: -1, bark: null, coins: [], coinFill: null, cascades: [], finalGrid: landed, lineWins: [], cascadeWin: 0, lineWin: 0, win: 0,
});

/** A regular spin: 6x3, coins may land. */
export function baseSpin(rng: Rng): SpinOutcome {
  const rows = BASE_ROWS;
  const landed = landGrid(rows, BASE_FILL, rng);
  if (rng() < COINS.spinChance) {
    const n = COINS.counts[pickWeighted(rng, COINS.countWeights)];
    const cells = [...landed.keys()];
    for (let k = 0; k < n; k++) {
      const c = cells.splice(Math.floor(rng() * cells.length), 1)[0];
      landed[c] = COINS.kinds[pickWeighted(rng, COINS.kindWeights)];
    }
  }
  const out = emptyOutcome(rows, landed);
  let grid = landed;
  const coinCells = landed.map((s, i) => (isCoin(s) ? i : -1)).filter((i) => i >= 0);
  if (coinCells.length) {
    out.coins = coinCells.map((cell) => ({ cell, kind: landed[cell] }));
    grid = collapse(landed, rows, new Set(coinCells), new Set(), BASE_REFILL, rng);
    out.coinFill = { removed: coinCells, grid };
  }
  resolve(out, grid, new Set(), false, rng);
  return out;
}

/** One bonus spin on the 6x6: Sandy flops and/or Jerry barks, then cascades and lines. */
export function bonusSpin(kind: BonusKind, rng: Rng): SpinOutcome {
  const rows = BONUS_ROWS;
  const landed = landGrid(rows, BONUS_FILL, rng);
  const fixed = new Set<number>();
  let sandyAt = -1;
  if (kind !== 'jerry') {
    const spot = sandySpot(rows, rng);
    sandyAt = spot.at;
    for (const c of spot.cells) { fixed.add(c); landed[c] = S.WILD; }
  }
  const out = emptyOutcome(rows, landed);
  out.sandy = [...fixed].sort((a, b) => a - b);
  out.sandyAt = sandyAt;
  let grid = landed;
  resolve(out, grid, fixed, true, rng, kind !== 'sandy');
  return out;
}

export function playBonus(kind: BonusKind, rng: Rng): BonusResult {
  const spins: SpinOutcome[] = [];
  for (let k = 0; k < BONUS.spins; k++) spins.push(bonusSpin(kind, rng));
  const rawTotal = spins.reduce((s, o) => s + o.win, 0);
  return { kind, spins, rawTotal, total: Math.min(LIMITS.bonusCap, rawTotal) };
}

/** Coins kick up to the bowls; each arrival may start that bowl's bonus. */
function rollCoins(coins: { cell: number; kind: number }[], rng: Rng): CoinEvent[] {
  return coins.map(({ cell, kind }) => {
    const pots: Pot[] = kind === S.COIN_J ? ['jerry'] : kind === S.COIN_S ? ['sandy'] : ['jerry', 'sandy'];
    const triggered: Pot[] = pots.filter(() => rng() < COINS.triggerChance);
    if (kind === S.COIN_JS && triggered.length === 1 && rng() < COINS.comboBoth) triggered.splice(0, 1, 'jerry', 'sandy');
    return { cell, kind, pots, triggered };
  });
}

export function playRound(rng: Rng): RoundResult {
  const base = baseSpin(rng);
  const coinEvents = rollCoins(base.coins, rng);
  const hit = new Set<Pot>();
  coinEvents.forEach((e) => e.triggered.forEach((p) => hit.add(p)));
  const kind: BonusKind | null = hit.size === 2 ? 'both' : hit.has('jerry') ? 'jerry' : hit.has('sandy') ? 'sandy' : null;
  const bonus = kind ? playBonus(kind, rng) : null;
  const raw = base.win + (bonus?.total ?? 0);
  const total = Math.min(LIMITS.roundCap, raw);
  return { base, coinEvents, bonus, baseWin: base.win, total: round2(total), capped: raw > LIMITS.roundCap };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** A bought bonus: a real spin that starts the chosen bonus (searched for, so the odds are the game's own). */
export function playBuyRound(kind: BonusKind, rng: Rng): RoundResult {
  for (let i = 0; i < 5_000_000; i++) {
    const r = playRound(rng);
    if (r.bonus?.kind === kind) return r;
  }
  throw new Error('no bonus found');
}
