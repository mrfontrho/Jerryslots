import {
  BASE_FILL, BASE_LINE_PAYS, BASE_REFILL, BONUS, BONUS_CASCADE_PAYS, BONUS_FILL, BONUS_REFILL,
  CASCADE_MIN, CASCADE_TIERS, COINS, Fill, LIMITS,
} from './config';
import { BASE_LINES } from './lines';
import { Rng, pickWeighted } from '../../../src/math/rng';
import { BASE_ROWS, BONUS_ROWS, LOW, PAYING, REELS, S, isCoin } from './symbols';

export type Pot = 'jerry' | 'sandy';
export type BonusKind = 'jerry' | 'sandy' | 'both';

/** One collapse: `removed` squares empty, everything above falls down, new symbols fall in from the top. */
export interface Collapse {
  removed: number[];
  grid: number[]; // the grid after the fall
}

export interface CascadeWin { symbol: number; count: number; cells: number[]; wilds: number; pay: number }
/** One pay-and-drop step: 8+ wins (bonuses) or line wins (regular spins), then the winners vanish. */
export interface CascadeStep extends Collapse { wins: CascadeWin[]; lines: LineWin[]; pay: number }
export interface LineWin { line: number; symbol: number; length: number; cells: number[]; pay: number }

export interface SpinOutcome {
  rows: number;
  /** What the reels land on (coins included; Sandy's squares already WILD). */
  landed: number[];
  /** Sandy's 2x2 (bonus only): the four squares she lies on, and its top-left square. */
  sandy: number[];
  sandyAt: number;
  /** Jerry's bark (bonus only): the scared symbols run off and premium symbols fall in. */
  bark: Collapse | null;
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

const tierIndex = (n: number) => { let t = -1; for (let i = 0; i < CASCADE_TIERS.length; i++) if (n >= CASCADE_TIERS[i]) t = i; return t; };

/** Every symbol with 8+ on the reels (Sandy counting for each). */
function findCascade(grid: number[], sandyWilds: number, minReal: number, pays: Record<number, number[]>, used: Set<number>): CascadeWin[] {
  const wins: CascadeWin[] = [];
  for (const sym of PAYING) {
    // Sandy helps each symbol once a spin.
    const wilds = used.has(sym) ? 0 : sandyWilds;
    const cells: number[] = [];
    for (let i = 0; i < grid.length; i++) if (grid[i] === sym) cells.push(i);
    const real = cells.length;
    const need = wilds > 0 ? Math.max(minReal, CASCADE_MIN - wilds) : CASCADE_MIN;
    if (real < need) continue;
    const count = real + (wilds > 0 ? wilds : 0);
    const t = tierIndex(count);
    if (t < 0) continue;
    wins.push({ symbol: sym, count, cells, wilds: wilds > 0 ? wilds : 0, pay: pays[sym][t] });
  }
  return wins;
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

/**
 * Pay, vanish, drop, repeat.
 * Regular spins: every line of 3+ pays, the winning symbols disappear and new ones fall in,
 * until no line wins. Bonuses: every symbol with 8+ anywhere pays (Sandy counting for each)
 * and disappears, until no symbol has 8+. Bonuses have no line pays.
 */
function resolve(out: SpinOutcome, grid: number[], fixed: Set<number>, bonus: boolean, rng: Rng) {
  const rows = out.rows;
  const refill = bonus ? BONUS_REFILL : BASE_REFILL;
  const wilds = fixed.size;
  const used = new Set<number>();
  for (let k = 0; k < BONUS.maxCascades; k++) {
    const wins = bonus ? findCascade(grid, wilds, BONUS.sandyMinReal, BONUS_CASCADE_PAYS, used) : [];
    const lines = bonus ? [] : evaluateLines(grid, rows, BASE_LINES, BASE_LINE_PAYS);
    if (!wins.length && !lines.length) break;
    wins.forEach((w) => { if (w.wilds) used.add(w.symbol); });
    const removed = new Set<number>();
    wins.forEach((w) => w.cells.forEach((c) => removed.add(c)));
    lines.forEach((w) => w.cells.forEach((c) => removed.add(c)));
    grid = collapse(grid, rows, removed, fixed, refill, rng);
    out.cascades.push({ wins, lines, removed: [...removed].sort((a, b) => a - b), grid, pay: sum(wins) + sum(lines) });
  }
  out.finalGrid = grid;
  out.lineWins = [];
  out.cascadeWin = out.cascades.reduce((s, c) => s + sum(c.wins), 0);
  out.lineWin = out.cascades.reduce((s, c) => s + sum(c.lines), 0);
  out.win = out.cascadeWin + out.lineWin;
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
    const r = Math.floor(rng() * (REELS - 1)), row = Math.floor(rng() * (rows - 1));
    sandyAt = r * rows + row;
    for (const c of [sandyAt, sandyAt + 1, sandyAt + rows, sandyAt + rows + 1]) { fixed.add(c); landed[c] = S.WILD; }
  }
  const out = emptyOutcome(rows, landed);
  out.sandy = [...fixed].sort((a, b) => a - b);
  out.sandyAt = sandyAt;
  let grid = landed;
  if (kind !== 'sandy') {
    const scared: number[] = [];
    for (let i = 0; i < grid.length; i++) if (LOW.includes(grid[i])) scared.push(i);
    if (scared.length) {
      grid = collapse(grid, rows, new Set(scared), fixed, BONUS.barkFill, rng);
      out.bark = { removed: scared, grid };
    }
  }
  resolve(out, grid, fixed, true, rng);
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
