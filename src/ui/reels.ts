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

/** The 5x4 reel window. Cells are addressed reel-major (index = reel * 4 + row). */
export class Reels {
  readonly root: HTMLElement;
  readonly fx: HTMLElement;
  private reels: HTMLElement[] = [];
  private strips: HTMLElement[] = [];
  private anims: Animation[] = [];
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
    for (let r = 0; r < REELS; r++) {
      let html = '';
      for (let row = 0; row < ROWS; row++) {
        const i = r * ROWS + row;
        html += cellHtml(grid[i], info(i, grid[i]));
      }
      this.strips[r].innerHTML = html;
      this.strips[r].style.transform = 'translateY(0)';
    }
  }

  cell(i: number): HTMLElement {
    return this.strips[Math.floor(i / ROWS)].children[i % ROWS] as HTMLElement;
  }

  setCell(i: number, sym: number, info: CellInfo = {}) {
    this.grid[i] = sym;
    const old = this.cell(i);
    const tmp = el('div');
    tmp.innerHTML = cellHtml(sym, info);
    old.replaceWith(tmp.firstElementChild as HTMLElement);
  }

  private cellSize(): number {
    return this.reels[0].getBoundingClientRect().height / ROWS;
  }

  /**
   * Spin to `grid`, scrolling the real strip symbols past. Reels stop left to right.
   * When two paws are already showing, the remaining reels slow down to tease the bonus.
   */
  async spin(
    grid: number[],
    strips: number[][],
    stops: number[],
    info: InfoFn,
    fillerInfo: (sym: number) => CellInfo,
    onStop: (reel: number, teasing: boolean) => void,
    onTease: (reel: number) => void,
  ): Promise<void> {
    const size = this.cellSize();
    const turbo = speed.turbo;
    const baseDur = turbo ? 380 : 750;
    const stagger = turbo ? 90 : 210;
    const filler = turbo ? 8 : 14;
    const promises: Promise<void>[] = [];
    let extraDelay = 0;
    let pawsSoFar = 0;
    this.anims = [];

    for (let r = 0; r < REELS; r++) {
      const strip = strips[r];
      const len = strip.length;
      const old = this.grid.slice(r * ROWS, r * ROWS + ROWS);
      const teasing = pawsSoFar >= 2 && !speed.hurry;
      const extraFill = teasing ? filler * 2 : 0;
      const count = filler + extraFill;
      let html = '';
      for (let row = 0; row < ROWS; row++) {
        const i = r * ROWS + row;
        html += cellHtml(grid[i], info(i, grid[i]));
      }
      for (let k = 0; k < count; k++) {
        const sym = strip[(stops[r] + ROWS + k) % len];
        html += cellHtml(sym, fillerInfo(sym));
      }
      for (let row = 0; row < ROWS; row++) html += cellHtml(old[row], {});
      const stripEl = this.strips[r];
      stripEl.innerHTML = html;
      const startY = -(count + ROWS) * size;
      stripEl.style.transform = `translateY(${startY}px)`;
      if (teasing) extraDelay += turbo ? 500 : 1100;
      const dur = baseDur + r * stagger + extraDelay;
      const anim = stripEl.animate(
        [
          { transform: `translateY(${startY}px)` },
          { transform: `translateY(${size * 0.12}px)`, offset: 0.9 },
          { transform: 'translateY(0)' },
        ],
        { duration: speed.hurry ? 120 : dur, easing: 'cubic-bezier(.25,.1,.25,1)', fill: 'forwards' },
      );
      this.anims.push(anim);
      if (teasing) {
        const reelEl = this.reels[r];
        const delay = Math.max(0, (dur - (turbo ? 500 : 1100)) * 0.8);
        setTimeout(() => { reelEl.classList.add('teasing'); this.root.classList.add('tease'); onTease(r); }, speed.hurry ? 0 : delay);
      }
      const reelIndex = r;
      promises.push(
        anim.finished.then(() => {
          stripEl.style.transform = 'translateY(0)';
          anim.cancel();
          // Keep only the 4 visible cells.
          while (stripEl.children.length > ROWS) stripEl.removeChild(stripEl.lastElementChild!);
          this.reels[reelIndex].classList.remove('teasing');
          onStop(reelIndex, teasing);
        }),
      );
      for (let row = 0; row < ROWS; row++) if (grid[r * ROWS + row] === S.PAW) pawsSoFar++;
    }
    await Promise.all(promises);
    this.root.classList.remove('tease');
    this.grid = grid.slice();
  }

  /** Slam-stop: finish all running reel animations now. */
  hurry() {
    for (const a of this.anims) {
      try { if (a.playState === 'running') a.finish(); } catch { /* already done */ }
    }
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
