import { seededRng, randInt } from './rng';
import { S } from './symbols';

export interface StripSpec {
  counts: Partial<Record<number, number>>;
  /** How many of the strip's food plates sit in back-to-back pairs (the rest are singles). */
  platePairs?: number;
  /** Ordinary symbols are grouped into stacks of up to this many in a row (default 1). */
  stack?: number;
}

const SPECIALS = new Set<number>([S.WILD, S.PAW, S.PLATE, S.FOOD, S.JBONUS, S.MBONUS]);

/**
 * Builds a fixed reel strip, like a physical reel:
 *  1. ordinary symbols are shuffled with a fixed seed;
 *  2. special symbols (wilds, paws, plates, treats) are dealt round-robin into blocks
 *     and inserted at evenly spaced positions.
 * Even spacing keeps trigger odds stable and predictable when counts are tuned:
 * a reel never shows two paws, and plates only come in pairs where the spec says so.
 */
export function buildStrip(spec: StripSpec, seed: number): number[] {
  const rng = seededRng(seed);
  const fillers: number[] = [];
  const blocks: number[][] = [];
  for (const [symStr, n] of Object.entries(spec.counts)) {
    const sym = Number(symStr);
    if (!n) continue;
    if (!SPECIALS.has(sym)) {
      for (let i = 0; i < n; i++) fillers.push(sym);
      continue;
    }
    let left = n;
    if (sym === S.PLATE) {
      for (let p = 0; p < (spec.platePairs ?? 0) && left >= 2; p++, left -= 2) blocks.push([sym, sym]);
    }
    for (; left > 0; left--) blocks.push([sym]);
  }
  shuffleInStacks(fillers, spec.stack ?? 1, rng);
  // Interleave the special blocks by kind so the same kind doesn't bunch up.
  const byKind = new Map<number, number[][]>();
  for (const b of blocks) {
    const list = byKind.get(b[0]) ?? [];
    list.push(b);
    byKind.set(b[0], list);
  }
  const queues = [...byKind.values()].sort((a, b) => b.length - a.length);
  const total = blocks.length;
  const ordered: number[][] = [];
  const taken = queues.map(() => 0);
  for (let k = 0; k < total; k++) {
    // Take from the kind that is furthest behind its fair share.
    let best = 0, bestLag = -Infinity;
    queues.forEach((q, i) => {
      if (taken[i] >= q.length) return;
      const lag = ((k + 1) * q.length) / total - taken[i];
      if (lag > bestLag) { bestLag = lag; best = i; }
    });
    ordered.push(queues[best][taken[best]++]);
  }
  const strip: number[] = [];
  let f = 0;
  for (let k = 0; k < ordered.length; k++) {
    const until = Math.round(((k + 1) * fillers.length) / ordered.length);
    while (f < until) strip.push(fillers[f++]);
    strip.push(...ordered[k]);
  }
  while (f < fillers.length) strip.push(fillers[f++]);
  return strip;
}

/** Shuffle in place, keeping copies of a symbol together in runs of 1..maxStack (random length). */
function shuffleInStacks(fillers: number[], maxStack: number, rng: () => number) {
  const counts = new Map<number, number>();
  for (const f of fillers) counts.set(f, (counts.get(f) ?? 0) + 1);
  const runs: number[][] = [];
  for (const [sym, n] of counts) {
    let left = n;
    while (left > 0) {
      const size = Math.min(left, maxStack > 1 ? 1 + randInt(rng, maxStack) : 1);
      runs.push(new Array(size).fill(sym));
      left -= size;
    }
  }
  for (let i = runs.length - 1; i > 0; i--) {
    const j = randInt(rng, i + 1);
    [runs[i], runs[j]] = [runs[j], runs[i]];
  }
  fillers.length = 0;
  for (const r of runs) fillers.push(...r);
}

export function buildStrips(specs: StripSpec[], seedBase: number): number[][] {
  return specs.map((s, i) => buildStrip(s, seedBase + i * 101));
}
