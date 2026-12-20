/** Finds each spice level's wild weight so its bonus pays TARGET x bet on average. Run: npx tsx oliver/scripts/tune.ts [target] [n] */
import { SPICE, TIERS, LIMITS } from '../src/math/config';
import { playBonus } from '../src/math/engine';
import { seededRng } from '../../src/math/rng';

const TARGET = Number(process.argv[2] ?? 32.6);
const N = Number(process.argv[3] ?? 60000);
const mix = (u: number) => (u < 0.003 ? 5 : u < 0.078 ? 4 : 3);
const avg = (t: (typeof TIERS)[number], seed: number) => {
  const rng = seededRng(seed);
  let s = 0;
  for (let i = 0; i < N; i++) s += Math.min(LIMITS.roundCap, playBonus(t, mix(rng()), rng).rawTotal);
  return s / N;
};
for (const t of TIERS) {
  let lo = 0.5, hi = 40;
  for (let k = 0; k < 14; k++) {
    SPICE[t].wild = (lo + hi) / 2;
    if (avg(t, 7 + k) < TARGET) lo = SPICE[t].wild; else hi = SPICE[t].wild;
  }
  console.log(t, ((lo + hi) / 2).toFixed(2));
}
