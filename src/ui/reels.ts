import { Dish, cachedArt } from '../art/art';
import { PLATES } from '../math/config';
import { CELLS, REELS, ROWS, S } from '../math/symbols';
import { el, speed } from './dom';

export interface CellInfo {
  label?: string; // value tag shown on plates
  dish?: Dish;
  variant?: number; // treat look
  cls?: string; // extra classes
}

export function dishFor(value: number): Dish {
  const i = PLATES.values.indexOf(value);
  return PLATES.dishes[i >= 0 ? i : 0];
}

export function cellHtml(sym: number, info: CellInfo = {}): string {
  const art = sym < 0 ? '' : cachedArt(sym, { dish: info.dish, variant: info.variant });
  const label = info.label ? `<span class="val">${info.label}</span>` : '';
  return `<div class="cell s${sym} ${info.cls ?? ''}">${art}${label}</div>`;
}

type InfoFn = (i: number, sym: number) => CellInfo;

export interface SpinOpts {
  grid: number[];
  strips: number[][];
  stops: number[];
  info: InfoFn;
  /** Info for passing strip symbols; `idx` is the strip position (stable per position). */
  fillerInfo: (sym: number, idx: number) => CellInfo;
  onStop: (reel: number, teased: boolean) => void;
  onTease: (reel: number) => void;
  hold?: Promise<void>;
  /** Spin speed relative to a regular spin (bonuses spin slower). Default 1. */
  speed?: number;
}

interface ReelRun {
  r: number; strip: number[]; len: number; p: number; p0?: number; v: number; V: number; base: number;
  phase: 'windup' | 'accel' | 'spin' | 'decel' | 'bounce'; t0: number; tA?: number; stopAt: number;
  overrides: Map<number, string>; B: number; offLow: number; target: number;
  decelStart: number; decelFrom: number; decelDist: number; decelT: number; bounceStart: number;
  planned: boolean; teased: boolean; blur: boolean; done: boolean;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** How far round the drum the window's top and bottom edges sit (radians). */
const DRUM_EDGE = 0.5;

/**
 * Place a reel's cells on a drum. `firstK` is the strip position of the first child and `p`
 * the (fractional) position at the top of the window. Cells bend away near the edges and
 * the ones beyond the curve are hidden.
 */
function layoutDrum(el: HTMLElement, firstK: number, p: number, size: number) {
  const H = ROWS * size;
  const R = H / 2 / DRUM_EDGE;
  const kids = el.children;
  for (let j = 0; j < kids.length; j++) {
    const c = kids[j] as HTMLElement;
    const yc = (firstK + j - p + 0.5) * size;
    const th = (yc - H / 2) / R;
    if (Math.abs(th) > 1.35) { c.style.visibility = 'hidden'; continue; }
    c.style.visibility = '';
    const y = H / 2 + R * Math.sin(th);
    c.style.translate = `0 ${(y - size / 2).toFixed(2)}px`;
    c.style.scale = `1 ${Math.cos(th).toFixed(3)}`;
  }
}

/** A cell's markup without one-off animation classes, for reuse while spinning. */
function cleanCell(c: HTMLElement): string {
  const d = c.cloneNode(true) as HTMLElement;
  d.classList.remove('win', 'poof', 'landed-special', 'hl-new', 'hl-stop');
  d.style.translate = ''; d.style.scale = ''; d.style.visibility = '';
  return d.outerHTML;
}
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const easeOutBack = (k: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

/** The 5x4 reel window. Cells are addressed reel-major (index = reel * 4 + row). */
export class Reels {
  readonly root: HTMLElement;
  readonly fx: HTMLElement;
  private reels: HTMLElement[] = [];
  private strips: HTMLElement[] = [];
  private run: { reels: ReelRun[]; holdUntil: number } | null = null;
  /** Cell info for what is showing now, so a spin can start from it seamlessly. */
  private cellInfoCache: (CellInfo | undefined)[] = [];
  grid: number[] = new Array(CELLS).fill(S.BONE);

  constructor(parent: HTMLElement) {
    this.root = el('div', 'reels');
    for (let r = 0; r < REELS; r++) {
      const reel = el('div', 'reel');
      const strip = el('div', 'strip');
      reel.appendChild(strip);
      this.root.appendChild(reel);
      this.reels.push(reel);
      this.strips.push(strip);
    }
    this.fx = el('div', 'fx');
    this.root.appendChild(this.fx);
    parent.appendChild(this.root);
  }

  /** Strips used for the symbols that peek in above and below the window at rest. */
  edgeStrips: number[][] | null = null;

  /**
   * Draw a settled grid. Each reel also shows the strip symbols just above and below the
   * window, squashed by the drum's curve, like a real reel at rest.
   */
  render(grid: number[], info: InfoFn = () => ({}), edges?: { above: string; below: string }[]) {
    this.grid = grid.slice();
    this.cellInfoCache = grid.map((sym, i) => info(i, sym));
    const size = this.cellSize();
    for (let r = 0; r < REELS; r++) {
      let above = edges?.[r].above, below = edges?.[r].below;
      if (above === undefined || below === undefined) {
        const st = this.edgeStrips?.[r];
        const pick = () => (st ? st[Math.floor(Math.random() * st.length)] : S.BONE);
        const plain = (sym: number) => (sym === S.PLATE || sym === S.FOOD || sym === S.PAW || sym === S.JBONUS || sym === S.MBONUS ? S.BONE : sym);
        above = cellHtml(plain(pick()), {});
        below = cellHtml(plain(pick()), {});
      }
      let html = above;
      for (let row = 0; row < ROWS; row++) {
        const i = r * ROWS + row;
        html += cellHtml(grid[i], this.cellInfoCache[i]);
      }
      html += below;
      this.strips[r].innerHTML = html;
      this.strips[r].classList.remove('blur');
      layoutDrum(this.strips[r], -1, 0, size);
    }
  }

  /** Re-apply the drum layout (after a resize). */
  relayout() {
    const size = this.cellSize();
    if (!this.run) this.strips.forEach((st) => layoutDrum(st, -1, 0, size));
  }

  get spinning() { return !!this.run; }

  cell(i: number): HTMLElement {
    return this.strips[Math.floor(i / ROWS)].children[(i % ROWS) + 1] as HTMLElement;
  }

  setCell(i: number, sym: number, info: CellInfo = {}) {
    this.grid[i] = sym;
    this.cellInfoCache[i] = info;
    const old = this.cell(i);
    const tmp = el('div');
    tmp.innerHTML = cellHtml(sym, info);
    const next = tmp.firstElementChild as HTMLElement;
    next.style.translate = old.style.translate;
    next.style.scale = old.style.scale;
    old.replaceWith(next);
  }

  private cellSize(): number {
    return this.reels[0].getBoundingClientRect().height / ROWS;
  }

  /**
   * Spin like a physical reel: a small kick back, acceleration to full speed, constant
   * spinning through the real reel strip (blurred), then a slow-down onto the result with
   * a bounce. Each reel stops at a slightly random moment. When reels 2 and 3 both show a paw, reel 4 (the last paw reel) and the
   * remaining reels keep spinning longer to tease the bonus.
   * `hold` keeps every reel spinning until it resolves (used by the Lucky Run).
   */
  spin(opts: SpinOpts): Promise<void> {
    const { grid, strips, stops, info, fillerInfo, onStop, onTease, hold } = opts;
    const pace = opts.speed ?? 1;
    const size = this.cellSize();
    const turbo = speed.turbo;
    const L = speed.level - 1; // 0 normal, 1 fast, 2 fastest
    const VBASE = [24, 32, 40][L] * pace; // symbols per second at full speed (each reel varies a little)
    const DECEL = [0.72, 0.42, 0.3][L]; // seconds to slow down
    const OVER = 0.16; // overshoot before bouncing back, in symbols
    const now = performance.now();
    const firstStop = [900, 420, 220][L] + rand(0, 90);
    const reels: ReelRun[] = [];
    for (let r = 0; r < REELS; r++) {
      const strip = strips[r];
      const len = strip.length;
      // Start somewhere on the strip; the 4 symbols already showing stay put until they scroll away.
      const p0 = 1000 * len + Math.floor(rand(0, len));
      const overrides = new Map<number, string>();
      for (let row = 0; row < ROWS; row++) overrides.set(p0 + row, cellHtml(this.grid[r * ROWS + row], { ...(this.cellInfoCache[r * ROWS + row] ?? {}), cls: '' }));
      // Keep the symbols peeking above and below too, so the first frame matches the resting reel.
      const kids = this.strips[r].children;
      if (kids.length === ROWS + 2) { overrides.set(p0 - 1, cleanCell(kids[0] as HTMLElement)); overrides.set(p0 + ROWS, cleanCell(kids[ROWS + 1] as HTMLElement)); }
      reels.push({
        r, strip, len, p: p0, v: 0, V: VBASE * rand(0.9, 1.12), base: 0, phase: 'windup', t0: now + r * (turbo ? 20 : 40) + rand(0, 30),
        stopAt: now + firstStop + r * [250, 120, 70][L] + rand(-50, 60) * (L === 2 ? 0.5 : 1),
        overrides, B: -Infinity, offLow: 0, target: 0, decelStart: 0, decelFrom: 0, decelDist: 0, decelT: 0, bounceStart: 0,
        planned: false, teased: false, blur: false, done: false,
      });
    }
    this.run = { reels, holdUntil: hold ? Infinity : 0 };
    if (hold) {
      void hold.then(() => {
        const t = performance.now();
        if (!this.run) return;
        this.run.holdUntil = 0;
        reels.forEach((rr) => { if (!rr.planned) rr.stopAt = t + 200 + rr.r * (turbo ? 110 : 230) + rand(-60, 70); });
      });
    }
    // A Jerry Bonus on reel 1 means a Mama Bonus on reel 5 would start Heart Link.
    const jerryBonusUp = [0, 1, 2, 3].some((row) => grid[row] === S.JBONUS);
    const pawsBefore = (r: number) => {
      let n = 0;
      for (let i = 0; i < r * ROWS; i++) if (grid[i] === S.PAW) n++;
      return n;
    };
    const cellFor = (rr: ReelRun, k: number): string => {
      const o = rr.overrides.get(k);
      if (o !== undefined) return o;
      if (rr.planned && k >= rr.target && k < rr.target + ROWS) {
        const i = rr.r * ROWS + (k - rr.target);
        return cellHtml(grid[i], info(i, grid[i]));
      }
      const idx = mod(k <= rr.B ? k + rr.offLow : k, rr.len);
      const sym = rr.strip[idx];
      return cellHtml(sym, fillerInfo(sym, idx));
    };
    const BUF = ROWS + 10;
    const paint = (rr: ReelRun, force = false) => {
      const el = this.strips[rr.r];
      if (force || rr.p - 1 < rr.base || rr.p + ROWS + 1 > rr.base + BUF) {
        rr.base = Math.floor(rr.p) - (BUF - ROWS - 2);
        let html = '';
        for (let k = rr.base; k < rr.base + BUF; k++) html += cellFor(rr, k);
        el.innerHTML = html;
      }
      layoutDrum(el, rr.base, rr.p, size);
      // Slow bonus spins stay sharp so the symbols can be followed.
      const blur = rr.v > rr.V * 0.6 && rr.V > 16;
      if (blur !== rr.blur) { rr.blur = blur; el.classList.toggle('blur', blur); }
    };
    reels.forEach((rr) => paint(rr, true));

    return new Promise((resolve) => {
      let last = performance.now();
      const frame = (t: number) => {
        const dt = Math.min(0.05, (t - last) / 1000);
        last = t;
        const run = this.run;
        if (!run || run.reels !== reels) return;
        for (const rr of reels) {
          if (rr.done) continue;
          if (t < rr.t0) continue;
          const el = t - rr.t0;
          switch (rr.phase) {
            case 'windup': {
              // Nudge up a quarter symbol, then fall into the spin.
              const k = Math.min(1, el / 110);
              rr.p = rr.p0 ?? (rr.p0 = rr.p);
              rr.p = rr.p0! + 0.28 * Math.sin(k * Math.PI / 2);
              if (k >= 1) { rr.phase = 'accel'; rr.tA = t; }
              break;
            }
            case 'accel': {
              const k = Math.min(1, (t - rr.tA!) / 220);
              rr.v = rr.V * k * k;
              rr.p -= rr.v * dt;
              if (k >= 1) rr.phase = 'spin';
              break;
            }
            case 'spin': {
              rr.v = rr.V;
              rr.p -= rr.V * dt;
              if (run.holdUntil === 0 && t >= rr.stopAt) {
                // Tease: two paws showing, or a Jerry Bonus waiting for Mama, makes the rest spin longer.
                if (!rr.teased && !speed.hurry && ((pawsBefore(rr.r) >= 2 && rr.r <= 3) || (jerryBonusUp && rr.r === this.reels.length - 1))) {
                  rr.teased = true;
                  const extra = turbo ? 650 : 1300;
                  reels.forEach((o) => { if (o.r >= rr.r && !o.planned) { o.stopAt += extra; o.teased = true; } });
                  this.reels[rr.r].classList.add('teasing');
                  this.root.classList.add('tease');
                  onTease(rr.r);
                  break;
                }
                // Plan the stop: splice the result in just above the window and slow onto it.
                const D = Math.max(1.5, (rr.V * DECEL) / 3 - OVER);
                rr.target = Math.round(rr.p - D);
                rr.B = Math.floor(rr.p) - 1;
                rr.offLow = mod(stops[rr.r] - rr.target, rr.len);
                rr.planned = true;
                rr.decelStart = t;
                rr.decelFrom = rr.p;
                rr.decelDist = rr.p - (rr.target - OVER);
                rr.decelT = (3 * rr.decelDist) / rr.V;
                rr.phase = 'decel';
                paint(rr, true);
              }
              break;
            }
            case 'decel': {
              const k = Math.min(1, (t - rr.decelStart) / (rr.decelT * 1000));
              const e = 1 - Math.pow(1 - k, 3);
              rr.p = rr.decelFrom - rr.decelDist * e;
              rr.v = rr.V * Math.pow(1 - k, 2);
              if (k >= 1) { rr.phase = 'bounce'; rr.bounceStart = t; onStop(rr.r, rr.teased); }
              break;
            }
            case 'bounce': {
              const k = Math.min(1, (t - rr.bounceStart) / 180);
              rr.p = rr.target - OVER * (1 - easeOutBack(k));
              rr.v = 0;
              if (k >= 1) {
                rr.p = rr.target;
                rr.done = true;
                this.reels[rr.r].classList.remove('teasing');
              }
              break;
            }
          }
          paint(rr);
        }
        if (reels.every((rr) => rr.done)) {
          this.run = null;
          this.root.classList.remove('tease');
          // Settle onto the result, keeping the real strip neighbours peeking in at the edges.
          this.render(grid, info, reels.map((rr) => ({ above: cellFor(rr, rr.target - 1), below: cellFor(rr, rr.target + ROWS) })));
          resolve();
          return;
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  }

  /** Slam-stop: every reel that hasn't started stopping stops now (no tease). */
  hurry() {
    if (!this.run) return;
    const t = performance.now();
    this.run.holdUntil = 0;
    this.run.reels.forEach((rr, i) => { if (!rr.planned) rr.stopAt = Math.min(rr.stopAt, t + i * 40); });
  }

  showWins(cells: Iterable<number>) {
    this.clearWins();
    this.root.classList.add('showing-wins');
    for (const c of cells) this.cell(c).classList.add('win');
  }

  clearWins() {
    this.root.classList.remove('showing-wins');
    this.root.querySelectorAll('.cell.win').forEach((c) => c.classList.remove('win'));
  }

  /** Center of a cell in percent of the reel window (for overlays). */
  static slotPos(i: number) {
    return { left: Math.floor(i / ROWS) * 20, top: (i % ROWS) * 25 };
  }
}
