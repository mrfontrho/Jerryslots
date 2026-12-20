import { symbolArt } from '../art/oliver';
import { BASE_REELS } from '../math/config';
import { REELS, ROWS, S } from '../math/symbols';
import { el, speed } from '../../../src/ui/dom';

/** A square's markup: its symbol, plus a multiplier tag on bonus wilds. */
export function cellHtml(sym: number, mult = 1): string {
  return `<div class="o-cell s${sym}">${symbolArt(sym)}${mult > 1 ? `<span class="mult">x${mult}</span>` : ''}</div>`;
}

export interface SpinOpts {
  grid: number[];
  mults: number[];
  /** Keeps every reel spinning until it resolves (Oliver stirring the pot). */
  hold?: Promise<void>;
  onStop: (reel: number) => void;
  /** Called when reels keep spinning longer because two bonus symbols are showing. */
  onTease?: (reel: number) => void;
}

interface Run {
  r: number; p: number; v: number; V: number; t0: number; stopAt: number;
  phase: 'accel' | 'spin' | 'decel' | 'bounce'; planned: boolean; target: number;
  from: number; dist: number; decelT: number; tDecel: number; tBounce: number; done: boolean;
  keys: number[]; over: Map<number, string>;
}

const OVER = 0.18;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Random filler symbols that pass by while a reel spins. */
function fillers(r: number): number[] {
  const t = Object.entries(BASE_REELS.weights).map(([s, w]) => [Number(s), w]);
  if (r >= 1 && r <= 3) t.push([S.WILD, BASE_REELS.wild * 1.5]);
  t.push([S.BONUS, 2]);
  const total = t.reduce((a, [, w]) => a + w, 0);
  return Array.from({ length: 36 }, () => {
    let x = Math.random() * total;
    for (const [s, w] of t) { x -= w; if (x < 0) return s; }
    return t[0][0];
  });
}

/** The 5x3 reel window. Cells are reel-major (index = reel * 3 + row). */
export class Reels {
  readonly root: HTMLElement;
  readonly fx: HTMLElement;
  private reelEls: HTMLElement[] = [];
  private grid: number[] = [];
  private mults: number[] = [];
  private run: Run[] | null = null;
  private holding = false;
  private filler: number[][] = Array.from({ length: REELS }, (_, r) => fillers(r));

  constructor(parent: HTMLElement) {
    this.root = el('div', 'o-reels');
    for (let r = 0; r < REELS; r++) {
      const reel = el('div', 'o-reel');
      for (let j = 0; j < ROWS + 2; j++) reel.appendChild(el('div', 'o-slot'));
      this.root.appendChild(reel);
      this.reelEls.push(reel);
    }
    this.fx = el('div', 'o-fx');
    this.root.appendChild(this.fx);
    parent.appendChild(this.root);
  }

  private size() { return this.reelEls[0].getBoundingClientRect().height / ROWS || 80; }

  /** Show a settled grid. */
  render(grid: number[], mults: number[] = grid.map(() => 1)) {
    this.grid = grid.slice();
    this.mults = mults.slice();
    const size = this.size();
    for (let r = 0; r < REELS; r++) {
      const slots = this.reelEls[r].children;
      for (let j = 0; j < ROWS + 2; j++) {
        const s = slots[j] as HTMLElement;
        const row = j - 1;
        const sym = row >= 0 && row < ROWS ? grid[r * ROWS + row] : this.filler[r][(j * 7 + r) % this.filler[r].length];
        s.innerHTML = row >= 0 && row < ROWS ? cellHtml(sym, mults[r * ROWS + row]) : cellHtml(sym === S.BONUS ? S.TOMATO : sym);
        s.style.transform = `translateY(${(row * size).toFixed(1)}px)`;
        s.dataset.k = '';
      }
      this.reelEls[r].classList.remove('blur', 'teasing');
    }
  }

  relayout() { if (!this.run) this.render(this.grid, this.mults); }

  get spinning() { return !!this.run; }

  /** The element showing a square of the settled grid. */
  cell(i: number): HTMLElement {
    return (this.reelEls[Math.floor(i / ROWS)].children[(i % ROWS) + 1] as HTMLElement).firstElementChild as HTMLElement;
  }

  /** Page position and size of a square. */
  rect(i: number) { return this.reelEls[Math.floor(i / ROWS)].children[(i % ROWS) + 1].getBoundingClientRect(); }

  spin(o: SpinOpts): Promise<void> {
    const L = speed.level - 1;
    const V = [22, 30, 38][L];
    const now = performance.now();
    const first = [850, 420, 230][L];
    this.holding = !!o.hold;
    const runs: Run[] = [];
    for (let r = 0; r < REELS; r++) {
      const over = new Map<number, string>();
      // What's showing stays put until it scrolls away (p = 0 is the resting window).
      for (let row = -1; row <= ROWS; row++) {
        const slot = this.reelEls[r].children[row + 1] as HTMLElement;
        over.set(row, slot.innerHTML.replace(/ win| land/g, ''));
      }
      runs.push({
        r, p: 0, v: 0, V: V * rand(0.95, 1.08), t0: now + r * 45, stopAt: now + first + r * [230, 120, 70][L] + rand(-40, 50),
        phase: 'accel', planned: false, target: 0, from: 0, dist: 0, decelT: 0, tDecel: 0, tBounce: 0, done: false,
        keys: new Array(ROWS + 2).fill(NaN), over,
      });
    }
    this.run = runs;
    if (o.hold) void o.hold.then(() => {
      this.holding = false;
      const t = performance.now();
      runs.forEach((rr) => { if (!rr.planned) rr.stopAt = t + 250 + rr.r * 260; });
    });
    const symAt = (rr: Run, k: number): string => {
      if (rr.planned && k >= rr.target && k < rr.target + ROWS) { const i = rr.r * ROWS + (k - rr.target); return cellHtml(o.grid[i], o.mults[i]); }
      const v = rr.over.get(k);
      if (v !== undefined) return v;
      return cellHtml(this.filler[rr.r][mod(k, this.filler[rr.r].length)]);
    };
    let teased = false;
    const bonusesBefore = (r: number) => { let n = 0; for (let i = 0; i < r * ROWS; i++) if (o.grid[i] === S.BONUS) n++; return n; };
    const paint = (rr: Run, size: number) => {
      const slots = this.reelEls[rr.r].children;
      const base = Math.floor(rr.p) - 1;
      for (let j = 0; j < ROWS + 2; j++) {
        const k = base + j;
        const s = slots[j] as HTMLElement;
        if (rr.keys[j] !== k) { rr.keys[j] = k; s.innerHTML = symAt(rr, k); }
        s.style.transform = `translateY(${((k - rr.p) * size).toFixed(1)}px)`;
      }
      this.reelEls[rr.r].classList.toggle('blur', rr.v > rr.V * 0.6);
    };
    return new Promise((resolve) => {
      let last = performance.now();
      const frame = (t: number) => {
        if (this.run !== runs) return;
        const dt = Math.min(0.05, (t - last) / 1000);
        last = t;
        const size = this.size();
        for (const rr of runs) {
          if (rr.done || t < rr.t0) continue;
          switch (rr.phase) {
            case 'accel': {
              const k = Math.min(1, (t - rr.t0) / 200);
              rr.v = rr.V * k * k;
              rr.p -= rr.v * dt;
              if (k >= 1) rr.phase = 'spin';
              break;
            }
            case 'spin':
              rr.v = rr.V;
              rr.p -= rr.V * dt;
              if (!this.holding && t >= rr.stopAt) {
                // Two bonus symbols showing: the rest spin longer.
                if (!teased && o.onTease && !speed.hurry && rr.r >= 2 && bonusesBefore(rr.r) >= 2) {
                  teased = true;
                  runs.forEach((x) => { if (x.r >= rr.r && !x.planned) { x.stopAt += (x.r - rr.r + 1) * (speed.turbo ? 500 : 1000); this.reelEls[x.r].classList.add('teasing'); } });
                  o.onTease?.(rr.r);
                  break;
                }
                const D = Math.max(2, Math.round(rr.V * 0.22));
                rr.target = Math.floor(rr.p) - D - ROWS;
                rr.planned = true;
                rr.keys.fill(NaN);
                rr.from = rr.p;
                rr.dist = rr.p - (rr.target - OVER);
                rr.decelT = (2.2 * rr.dist) / rr.V;
                rr.tDecel = t;
                rr.phase = 'decel';
              }
              break;
            case 'decel': {
              const k = Math.min(1, (t - rr.tDecel) / (rr.decelT * 1000));
              rr.p = rr.from - rr.dist * (1 - Math.pow(1 - k, 2.2));
              rr.v = rr.V * Math.pow(1 - k, 1.2);
              if (k >= 1) { rr.phase = 'bounce'; rr.tBounce = t; this.reelEls[rr.r].classList.remove('teasing'); o.onStop(rr.r); }
              break;
            }
            case 'bounce': {
              const k = Math.min(1, (t - rr.tBounce) / 160);
              rr.p = rr.target - OVER * (1 - k) * (1 - k);
              rr.v = 0;
              if (k >= 1) { rr.p = rr.target; rr.done = true; }
              break;
            }
          }
          paint(rr, size);
        }
        if (runs.every((rr) => rr.done)) {
          this.run = null;
          this.render(o.grid, o.mults);
          resolve();
          return;
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  }

  /** Slam-stop: reels that haven't started stopping stop now. */
  hurry() {
    if (!this.run || this.holding) return;
    const t = performance.now();
    this.run.forEach((rr, i) => { if (!rr.planned) rr.stopAt = Math.min(rr.stopAt, t + i * 40); });
  }

  showWins(cells: Iterable<number>) {
    this.clearWins();
    this.root.classList.add('showing-wins');
    for (const c of cells) this.cell(c)?.classList.add('win');
  }

  clearWins() {
    this.root.classList.remove('showing-wins');
    this.root.querySelectorAll('.o-cell.win').forEach((c) => c.classList.remove('win'));
  }
}
