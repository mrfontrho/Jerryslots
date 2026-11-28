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
}

interface ReelRun {
  r: number; strip: number[]; len: number; p: number; p0?: number; v: number; base: number;
  phase: 'windup' | 'accel' | 'spin' | 'decel' | 'bounce'; t0: number; tA?: number; stopAt: number;
  overrides: Map<number, string>; B: number; offLow: number; target: number;
  decelStart: number; decelFrom: number; decelDist: number; decelT: number; bounceStart: number;
  planned: boolean; teased: boolean; blur: boolean; done: boolean;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;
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

  /** Draw a settled grid with no animation. */
  render(grid: number[], info: InfoFn = () => ({})) {
    this.grid = grid.slice();
    this.cellInfoCache = grid.map((sym, i) => info(i, sym));
    for (let r = 0; r < REELS; r++) {
      let html = '';
      for (let row = 0; row < ROWS; row++) {
        const i = r * ROWS + row;
        html += cellHtml(grid[i], this.cellInfoCache[i]);
      }
      this.strips[r].innerHTML = html;
      this.strips[r].classList.remove('blur');
      this.strips[r].style.transform = 'translateY(0)';
    }
  }

  cell(i: number): HTMLElement {
    return this.strips[Math.floor(i / ROWS)].children[i % ROWS] as HTMLElement;
  }

  setCell(i: number, sym: number, info: CellInfo = {}) {
    this.grid[i] = sym;
    this.cellInfoCache[i] = info;
    const old = this.cell(i);
    const tmp = el('div');
    tmp.innerHTML = cellHtml(sym, info);
    old.replaceWith(tmp.firstElementChild as HTMLElement);
  }

  private cellSize(): number {
    return this.reels[0].getBoundingClientRect().height / ROWS;
  }

  /**
   * Spin like a physical reel: a small kick back, acceleration to full speed, constant
   * spinning through the real reel strip (blurred), then a slow-down onto the result with
   * a bounce. Each reel stops at a slightly random moment. When two paws are showing, the
   * remaining reels keep spinning longer to tease the bonus.
   * `hold` keeps every reel spinning until it resolves (used by the Lucky Run).
   */
  spin(opts: SpinOpts): Promise<void> {
    const { grid, strips, stops, info, fillerInfo, onStop, onTease, hold } = opts;
    const size = this.cellSize();
    const turbo = speed.turbo;
    const V = turbo ? 30 : 22; // symbols per second at full speed
    const DECEL = turbo ? 0.42 : 0.7; // seconds to slow down
    const OVER = 0.16; // overshoot before bouncing back, in symbols
    const now = performance.now();
    const firstStop = (turbo ? 420 : 900) + rand(0, 90);
    const reels: ReelRun[] = [];
    for (let r = 0; r < REELS; r++) {
      const strip = strips[r];
      const len = strip.length;
      // Start somewhere on the strip; the 4 symbols already showing stay put until they scroll away.
      const p0 = 1000 * len + Math.floor(rand(0, len));
      const overrides = new Map<number, string>();
      for (let row = 0; row < ROWS; row++) overrides.set(p0 + row, cellHtml(this.grid[r * ROWS + row], this.cellInfoCache[r * ROWS + row] ?? {}));
      reels.push({
        r, strip, len, p: p0, v: 0, base: 0, phase: 'windup', t0: now + r * (turbo ? 25 : 45),
        stopAt: now + firstStop + r * (turbo ? 110 : 230) + rand(-60, 70),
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
    const BUF = ROWS + 9;
    const paint = (rr: ReelRun, force = false) => {
      const el = this.strips[rr.r];
      if (force || rr.p < rr.base || rr.p + ROWS > rr.base + BUF) {
        rr.base = Math.floor(rr.p) - (BUF - ROWS - 1);
        let html = '';
        for (let k = rr.base; k < rr.base + BUF; k++) html += cellFor(rr, k);
        el.innerHTML = html;
      }
      el.style.transform = `translateY(${-(rr.p - rr.base) * size}px)`;
      const blur = rr.v > V * 0.55;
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
              rr.v = V * k * k;
              rr.p -= rr.v * dt;
              if (k >= 1) rr.phase = 'spin';
              break;
            }
            case 'spin': {
              rr.v = V;
              rr.p -= V * dt;
              if (run.holdUntil === 0 && t >= rr.stopAt) {
                // Tease: two paws showing makes the rest of the reels spin longer.
                if (!rr.teased && !speed.hurry && pawsBefore(rr.r) >= 2) {
                  rr.teased = true;
                  const extra = turbo ? 650 : 1300;
                  reels.forEach((o) => { if (o.r >= rr.r && !o.planned) { o.stopAt += extra; o.teased = true; } });
                  this.reels[rr.r].classList.add('teasing');
                  this.root.classList.add('tease');
                  onTease(rr.r);
                  break;
                }
                // Plan the stop: splice the result in just above the window and slow onto it.
                const D = Math.max(1.5, (V * DECEL) / 3 - OVER);
                rr.target = Math.round(rr.p - D);
                rr.B = Math.floor(rr.p) - 1;
                rr.offLow = mod(stops[rr.r] - rr.target, rr.len);
                rr.planned = true;
                rr.decelStart = t;
                rr.decelFrom = rr.p;
                rr.decelDist = rr.p - (rr.target - OVER);
                rr.decelT = (3 * rr.decelDist) / V;
                rr.phase = 'decel';
                paint(rr, true);
              }
              break;
            }
            case 'decel': {
              const k = Math.min(1, (t - rr.decelStart) / (rr.decelT * 1000));
              const e = 1 - Math.pow(1 - k, 3);
              rr.p = rr.decelFrom - rr.decelDist * e;
              rr.v = V * Math.pow(1 - k, 2);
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
          // Settle: keep just the 4 result cells.
          this.render(grid, info);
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
