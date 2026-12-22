/** Small helpers shared by the hand-drawn scenes: gradients, flames, repeats and steady "random" scatter. */

type Stop = [offset: number, color: string, opacity?: number];
const stops = (s: Stop[]) => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
export const linear = (id: string, s: Stop[], dir = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${dir}>${stops(s)}</linearGradient>`;
/** Lit from the upper left by default, like everything else in the games. */
export const radial = (id: string, s: Stop[], at = 'cx=".36" cy=".28" r=".8"') => `<radialGradient id="${id}" ${at}>${stops(s)}</radialGradient>`;
export const CENTER = 'cx=".5" cy=".5" r=".5"';
export const ACROSS = 'x1="0" y1="0" x2="1" y2="0"';

export const times = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');

/** A repeatable scatter: the same seed always places things in the same spots. */
export function scatter(seed: number) {
  const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  return { next, range: (a: number, b: number) => a + next() * (b - a) };
}

/** Sun rays fanning out from (x, y). */
export const rays = (x: number, y: number, fill: string, opacity: number) =>
  times(18, (i) => {
    const a = i * 0.349, b = a + 0.17;
    return `<path d="M${x} ${y}L${(x + 1400 * Math.cos(a)).toFixed(0)} ${(y + 1400 * Math.sin(a)).toFixed(0)}L${(x + 1400 * Math.cos(b)).toFixed(0)} ${(y + 1400 * Math.sin(b)).toFixed(0)}Z" fill="${fill}" opacity="${opacity}"/>`;
  });

/**
 * A full-screen backdrop, drawn on a 390 x 844 phone. CSS (.scene-svg) scales it to the
 * screen's height and lets it spill sideways, so scenery should run well past both edges.
 */
export const scene = (inner: string, cls = '') =>
  `<svg class="scene-svg ${cls}" viewBox="0 0 390 844" aria-hidden="true">${inner}</svg>`;
/** How far scenery runs past the phone's edges, for wide screens. */
export const WIDE = `x="-1200" width="2790"`;
