import { BASE_ROWS, REELS } from './symbols';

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

if (BASE_LINES.some((l) => l.length !== REELS || l.some((r) => r < 0 || r >= BASE_ROWS))) throw new Error('bad base line');
