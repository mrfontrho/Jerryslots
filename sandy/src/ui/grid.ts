import { el, speed } from '../../../src/ui/dom';
import { REELS, S } from '../math/symbols';
import { symbolArt } from '../art/symbols';

/**
 * The cascading reel window: 6 columns, 3 rows (6 in the bonuses). Symbols drop in from the
 * top, winning symbols pop, and everything above falls into the gaps. Cells are addressed
 * reel-major (index = reel * rows + row), the same as the math engine.
 */
export class CascadeGrid {
  readonly root: HTMLElement;
  readonly fx: HTMLElement;
  private layer: HTMLElement;
  private sandyEl: HTMLElement | null = null;
  rows = 3;
  grid: number[] = [];
  private els: (HTMLElement | null)[] = [];

  constructor(parent: HTMLElement) {
    this.root = el('div', 'grid');
    this.layer = el('div', 'cells');
    this.fx = el('div', 'fx');
    this.root.append(this.layer, this.fx);
    parent.appendChild(this.root);
  }

  get cellSize() { return this.root.getBoundingClientRect().width / REELS; }

  private make(sym: number, i: number): HTMLElement {
    const c = el('div', `cell s${sym}`, sym === S.WILD ? '' : symbolArt(sym));
    this.place(c, i);
    return c;
  }
  private place(c: HTMLElement, i: number) {
    c.style.setProperty('--x', String(Math.floor(i / this.rows)));
    c.style.setProperty('--y', String(i % this.rows));
  }

  setRows(rows: number) {
    this.rows = rows;
    this.root.style.setProperty('--rows', String(rows));
    this.root.dataset.rows = String(rows);
  }

  /** Draw a settled grid. */
  render(grid: number[], rows = this.rows) {
    this.setRows(rows);
    this.layer.innerHTML = '';
    this.grid = grid.slice();
    this.els = grid.map((s, i) => { const c = this.make(s, i); this.layer.appendChild(c); return c; });
  }

  cell(i: number): HTMLElement | null { return this.els[i]; }

  /** Center of a cell in page coordinates. */
  cellCenter(i: number) {
    const r = this.root.getBoundingClientRect();
    const size = r.width / REELS;
    return { x: r.left + (Math.floor(i / this.rows) + 0.5) * size, y: r.top + ((i % this.rows) + 0.5) * size, size };
  }

  private dur(ms: number) { return speed.hurry ? Math.min(ms, 90) : ms * speed.factor; }

  /**
   * A spin: what's showing falls out the bottom, then the new symbols drop in column by
   * column from the left. `onColumn` fires as each column lands.
   */
  async dropIn(grid: number[], onColumn?: (reel: number) => void, rows = this.rows): Promise<void> {
    const size = this.cellSize;
    const old = this.els.filter(Boolean) as HTMLElement[];
    const fall = old.map((c) => {
      const x = Number(c.style.getPropertyValue('--x'));
      const a = c.animate([{ translate: '0 0', opacity: 1 }, { translate: `0 ${(this.rows + 1) * size}px`, opacity: 0.6 }],
        { duration: this.dur(260), delay: this.dur(x * 40), easing: 'cubic-bezier(.5,0,1,1)', fill: 'forwards' });
      return a.finished.then(() => c.remove());
    });
    await Promise.all(fall);
    this.setRows(rows);
    this.layer.innerHTML = '';
    this.grid = grid.slice();
    this.els = new Array(grid.length).fill(null);
    const lands: Promise<void>[] = [];
    for (let r = 0; r < REELS; r++) {
      const colDelay = this.dur(r * 110);
      const colDone: Promise<unknown>[] = [];
      for (let row = this.rows - 1; row >= 0; row--) {
        const i = r * this.rows + row;
        const c = this.make(grid[i], i);
        this.layer.appendChild(c);
        this.els[i] = c;
        const from = -(row + 1 + (this.rows - 1 - row) * 0.35) * size - size;
        const a = c.animate([{ translate: `0 ${from}px` }, { translate: '0 6px', offset: 0.85 }, { translate: '0 0' }],
          { duration: this.dur(380), delay: colDelay + this.dur((this.rows - 1 - row) * 30), easing: 'cubic-bezier(.4,0,.8,1)', fill: 'backwards' });
        colDone.push(a.finished);
      }
      lands.push(Promise.all(colDone).then(() => onColumn?.(r)));
    }
    await Promise.all(lands);
  }

  /** Winning symbols burst and vanish. */
  async pop(cells: number[]): Promise<void> {
    await Promise.all(cells.map((i) => {
      const c = this.els[i];
      if (!c) return Promise.resolve();
      c.classList.add('popping');
      const a = c.animate([{ scale: '1', opacity: 1 }, { scale: '1.3', opacity: 1, offset: 0.4 }, { scale: '0.1', opacity: 0 }],
        { duration: this.dur(420), easing: 'ease-in', fill: 'forwards' });
      return a.finished.then(() => { c.remove(); this.els[i] = null; });
    }));
  }

  /** Jerry's bark: scared symbols jump and run off the side. */
  async scare(cells: number[]): Promise<void> {
    await Promise.all(cells.map((i, k) => {
      const c = this.els[i];
      if (!c) return Promise.resolve();
      const dir = Math.floor(i / this.rows) < REELS / 2 ? -1 : 1;
      const size = this.cellSize;
      const a = c.animate([
        { translate: '0 0', rotate: '0deg' },
        { translate: `0 ${-size * 0.35}px`, rotate: `${dir * -10}deg`, offset: 0.25 },
        { translate: `${dir * size * 7}px ${-size * 0.2}px`, rotate: `${dir * 25}deg`, opacity: 0.2 },
      ], { duration: this.dur(620), delay: this.dur((k % 6) * 25), easing: 'ease-in', fill: 'forwards' });
      return a.finished.then(() => { c.remove(); this.els[i] = null; });
    }));
  }

  /**
   * Gravity, exactly as the engine does it: in each column the remaining symbols fall to the
   * lowest open squares (Sandy's squares in `fixed` stay put), and new symbols fall in on top.
   */
  async collapse(removed: number[], fixed: Set<number>, next: number[]): Promise<void> {
    const size = this.cellSize;
    const gone = new Set(removed);
    // Anything still showing in a removed square goes now.
    for (const i of gone) { this.els[i]?.remove(); this.els[i] = null; }
    const nextEls: (HTMLElement | null)[] = this.els.slice();
    const anims: Promise<unknown>[] = [];
    for (let r = 0; r < REELS; r++) {
      const slots: number[] = [];
      for (let row = 0; row < this.rows; row++) { const i = r * this.rows + row; if (!fixed.has(i)) slots.push(i); }
      const survivors = slots.filter((i) => !gone.has(i));
      const nNew = slots.length - survivors.length;
      if (!nNew) continue;
      // Survivors move to the bottom slots, keeping order.
      survivors.forEach((from, k) => {
        const to = slots[nNew + k];
        const c = this.els[from]!;
        nextEls[to] = c;
        if (to !== from) {
          const dy = ((to % this.rows) - (from % this.rows)) * size;
          this.place(c, to);
          anims.push(c.animate([{ translate: `0 ${-dy}px` }, { translate: '0 4px', offset: 0.85 }, { translate: '0 0' }],
            { duration: this.dur(260 + Math.sqrt(dy / size) * 90), easing: 'cubic-bezier(.4,0,.8,1)' }).finished);
        }
      });
      // New symbols fall in from above.
      for (let k = 0; k < nNew; k++) {
        const to = slots[k];
        const c = this.make(next[to], to);
        this.layer.appendChild(c);
        nextEls[to] = c;
        const dy = ((to % this.rows) + nNew - k + 0.5) * size;
        anims.push(c.animate([{ translate: `0 ${-dy}px` }, { translate: '0 4px', offset: 0.85 }, { translate: '0 0' }],
          { duration: this.dur(320 + Math.sqrt(dy / size) * 70), delay: this.dur((nNew - 1 - k) * 40), easing: 'cubic-bezier(.4,0,.8,1)', fill: 'backwards' }).finished);
      }
    }
    // Squares that didn't change keep their element.
    this.els = nextEls;
    this.grid = next.slice();
    await Promise.all(anims);
  }

  /** Sandy lands on these squares: whatever was there is covered by her (blank wild squares). */
  cover(cells: number[]) {
    for (const i of cells) {
      this.els[i]?.remove();
      const c = this.make(S.WILD, i);
      this.layer.appendChild(c);
      this.els[i] = c;
      this.grid[i] = S.WILD;
    }
  }

  /** Replace one square in place (used for coins leaving). */
  remove(i: number) { this.els[i]?.remove(); this.els[i] = null; }

  showWins(cells: Iterable<number>, cls = 'win') {
    this.root.classList.add('showing-wins');
    for (const i of cells) this.els[i]?.classList.add(cls);
  }
  clearWins() {
    this.root.classList.remove('showing-wins');
    this.layer.querySelectorAll('.cell.win, .cell.line-win').forEach((c) => c.classList.remove('win', 'line-win'));
    this.sandyEl?.classList.remove('win');
  }

  /** Sandy flops onto the 2x2 square whose top-left is `at` (-1 clears her). */
  async sandyFlop(at: number, art: string): Promise<void> {
    if (this.sandyEl) {
      const old = this.sandyEl;
      this.sandyEl = null;
      await old.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.8' }], { duration: this.dur(220), fill: 'forwards' }).finished;
      old.remove();
    }
    if (at < 0) return;
    const s = el('div', 'sandy-block', art);
    s.style.setProperty('--x', String(Math.floor(at / this.rows)));
    s.style.setProperty('--y', String(at % this.rows));
    this.fx.before(s);
    this.sandyEl = s;
    const size = this.cellSize;
    await s.animate([
      { translate: `0 ${-size * 4}px`, scale: '0.9 1.1' },
      { translate: '0 0', scale: '1.15 .82', offset: 0.7 },
      { translate: '0 0', scale: '.96 1.04', offset: 0.85 },
      { translate: '0 0', scale: '1 1' },
    ], { duration: this.dur(560), easing: 'cubic-bezier(.5,0,.6,1)' }).finished;
  }
  sandyWin(on: boolean) { this.sandyEl?.classList.toggle('win', on); }
  get sandyBlock() { return this.sandyEl; }
}
