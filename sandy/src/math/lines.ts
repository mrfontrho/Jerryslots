import { BASE_ROWS, BONUS_ROWS, REELS } from './symbols';

/** The 20 regular-spin lines on 6x3: the row (0 top .. 2 bottom) on each reel. */
export const BASE_LINES: number[][] = [
  [1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0],
  [2, 2, 2, 2, 2, 2],
  [0, 1, 2, 2, 1, 0],
  [2, 1, 0, 0, 1, 2],
  [1, 0, 0, 0, 0, 1],
  [1, 2, 2, 2, 2, 1],
  [0, 0, 1, 1, 0, 0],
  [2, 2, 1, 1, 2, 2],
  [1, 0, 1, 0, 1, 0],
  [1, 2, 1, 2, 1, 2],
  [0, 1, 0, 1, 0, 1],
  [2, 1, 2, 1, 2, 1],
  [1, 1, 0, 0, 1, 1],
  [1, 1, 2, 2, 1, 1],
  [0, 1, 1, 1, 1, 0],
  [2, 1, 1, 1, 1, 2],
  [0, 2, 0, 2, 0, 2],
  [2, 0, 2, 0, 2, 0],
  [0, 1, 2, 1, 0, 1],
];

/**
 * The 50 bonus lines on 6x6: the 20 regular lines in the top half and again in the bottom half
 * (that covers all 6 straight rows), plus 10 that cross the middle.
 */
function bonusLines(): number[][] {
  const out: number[][] = [];
  const key = new Set<string>();
  const add = (l: number[]) => { const k = l.join(''); if (!key.has(k)) { key.add(k); out.push(l); } };
  for (const off of [0, 3]) for (const l of BASE_LINES) add(l.map((r) => r + off));
  const crossing = [3, 4, 9, 10, 11, 12, 15, 16, 5, 6, 13, 14];
  for (const off of [1, 2]) for (const i of crossing) if (out.length < 50) add(BASE_LINES[i].map((r) => r + off));
  return out.slice(0, 50);
}
export const BONUS_LINES: number[][] = bonusLines();

if (BASE_LINES.some((l) => l.length !== REELS || l.some((r) => r < 0 || r >= BASE_ROWS))) throw new Error('bad base line');
if (BONUS_LINES.length !== 50 || BONUS_LINES.some((l) => l.some((r) => r < 0 || r >= BONUS_ROWS))) throw new Error('bad bonus lines ' + BONUS_LINES.length);
