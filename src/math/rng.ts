/** A random source returning a float in [0, 1). */
export type Rng = () => number;

/** Seeded sfc32 generator: fast, good quality, deterministic. Used for simulation and strip building. */
export function seededRng(seed: number): Rng {
  let a = 0x9e3779b9 ^ seed;
  let b = 0x243f6a88 ^ (seed * 31);
  let c = 0xb7e15162 ^ (seed * 17);
  let d = 1;
  const next = (): number => {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 20; i++) next();
  return next;
}

/** Cryptographically strong RNG for live play (falls back to Math.random). */
export function cryptoRng(): Rng {
  const g = globalThis.crypto;
  if (!g || typeof g.getRandomValues !== 'function') return Math.random;
  const buf = new Uint32Array(256);
  let i = buf.length;
  return () => {
    if (i >= buf.length) { g.getRandomValues(buf); i = 0; }
    return buf[i++] / 4294967296;
  };
}

export function randInt(rng: Rng, n: number): number {
  return Math.floor(rng() * n);
}

/** Pick an index from a list of weights. */
export function pickWeighted(rng: Rng, weights: readonly number[], total?: number): number {
  const t = total ?? weights.reduce((s, w) => s + w, 0);
  let r = rng() * t;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r < 0) return i;
  }
  return weights.length - 1;
}
