import { BASE_PAYTABLE } from './config';
import { PAYING, REELS, ROWS, S } from './symbols';

export interface WayWin {
  symbol: number;
  length: number; // 3, 4 or 5 reels
  ways: number; // number of ways (wild multipliers included)
  pay: number; // multiple of total bet
  cells: number[]; // cells that are part of this win
}

/**
 * 1024-ways evaluation, left to right from reel 1.
 * - Wild substitutes for every paying symbol.
 * - `weights` gives a per-cell multiplier for wilds (the walking Jerry); defaults to 1.
 * - A win needs at least one natural copy of the symbol (wilds alone pay nothing).
 * Returns the total pay; fills `out` with win details when given. `table` defaults to the
 * regular-spin pays; the Doggy Park passes its own.
 */
export function evaluateWays(grid: ArrayLike<number>, weights?: ArrayLike<number>, out?: WayWin[], table: Record<number, [number, number, number]> = BASE_PAYTABLE): number {
  let total = 0;
  for (let p = 0; p < PAYING.length; p++) {
    const sym = PAYING[p];
    let ways = 1;
    let len = 0;
    let natural = false;
    for (let r = 0; r < REELS; r++) {
      let c = 0;
      const base = r * ROWS;
      for (let row = 0; row < ROWS; row++) {
        const cell = grid[base + row];
        if (cell === sym) { c += 1; natural = true; }
        else if (cell === S.WILD) c += weights ? weights[base + row] : 1;
      }
      if (c === 0) break;
      ways *= c;
      len++;
    }
    if (len >= 3 && natural) {
      const pay = table[sym][len - 3] * ways;
      total += pay;
      if (out) {
        const cells: number[] = [];
        for (let r = 0; r < len; r++) {
          for (let row = 0; row < ROWS; row++) {
            const i = r * ROWS + row;
            if (grid[i] === sym || grid[i] === S.WILD) cells.push(i);
          }
        }
        out.push({ symbol: sym, length: len, ways, pay, cells });
      }
    }
  }
  return total;
}
