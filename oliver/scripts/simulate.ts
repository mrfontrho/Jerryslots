/**
 * Chef Oliver: Monte Carlo simulation of the game as played.
 * Run: npm run sim:oliver                 (5,000,000 spins, spice level picked at random)
 *      npm run sim:oliver -- 1000000 SEED BONUS_N
 */
import { BUY_PRICE, LIMITS, SPICE, TIERS, Tier } from '../src/math/config';
import { finishRound, playBonus, playBuyRound, playRound } from '../src/math/engine';
import { seededRng } from '../../src/math/rng';

const N = Number(process.argv[2] ?? 5_000_000);
const SEED = Number(process.argv[3] ?? 20261220);
const BONUS_N = Number(process.argv[4] ?? 200_000);
const rng = seededRng(SEED);
const pickTier = (): Tier => TIERS[Math.floor(rng() * 3)];

let total = 0, sumSq = 0, hits = 0, capped = 0, maxWin = 0, baseWin = 0, bonuses = 0, bonusWin = 0, big = 0;
const byCount = [0, 0, 0];
for (let i = 0; i < N; i++) {
  const r = playRound(rng, pickTier);
  const w = r.total;
  total += w; sumSq += w * w;
  if (w > 0) hits++;
  if (r.capped) capped++;
  if (w > maxWin) maxWin = w;
  baseWin += Math.min(r.baseWin, w);
  if (r.bonus) { bonuses++; bonusWin += w - Math.min(r.baseWin, w); byCount[r.scatters - 3]++; if (w >= 100) big++; }
}
const pct = (x: number) => (100 * x / N).toFixed(2) + '%';
const rtp = total / N;
const sd = Math.sqrt(sumSq / N - rtp * rtp);
console.log(`spins ${N.toLocaleString()}  seed ${SEED}`);
console.log(`RTP ${(rtp * 100).toFixed(2)}%  (±${(196 * sd / Math.sqrt(N)).toFixed(2)}%)  hit ${pct(hits)}  max ${maxWin.toFixed(1)}x  capped ${capped}`);
console.log(`ways pays ${pct(baseWin)} (${(100 * baseWin / total).toFixed(1)}% of the return)  bonus ${pct(bonusWin)} (${(100 * bonusWin / total).toFixed(1)}%)`);
console.log(`bonus 1 in ${(N / Math.max(1, bonuses)).toFixed(1)}  (3/4/5 symbols: ${byCount.map((c) => (100 * c / Math.max(1, bonuses)).toFixed(1) + '%').join(' / ')})  100x+ 1 in ${big ? (N / big).toFixed(0) : '-'}`);

// Each spice level on its own: average, spread and how often it reaches 100x.
const brng = seededRng(SEED + 1);
for (const t of TIERS) {
  let s = 0, s2 = 0, cap = 0, hundred = 0;
  const pays: number[] = [];
  for (let i = 0; i < BONUS_N; i++) {
    const u = brng();
    const scat = u < byCount[2] / bonuses ? 5 : u < (byCount[1] + byCount[2]) / bonuses ? 4 : 3;
    const b = playBonus(t, scat, brng);
    const v = Math.min(LIMITS.roundCap, b.rawTotal);
    s += v; s2 += v * v; pays.push(v);
    if (b.rawTotal >= LIMITS.roundCap) cap++;
    if (v >= 100) hundred++;
  }
  pays.sort((a, b) => a - b);
  const avg = s / BONUS_N;
  const q = (p: number) => pays[Math.floor(p * (pays.length - 1))].toFixed(1);
  console.log(`${SPICE[t].name.padEnd(6)} avg ${avg.toFixed(2)}x  sd ${Math.sqrt(s2 / BONUS_N - avg * avg).toFixed(1)}  median ${q(0.5)}  p10 ${q(0.1)}  p90 ${q(0.9)}  p99 ${q(0.99)}  100x+ ${(100 * hundred / BONUS_N).toFixed(2)}%  capped 1 in ${cap ? (BONUS_N / cap).toFixed(0) : '-'}`);
}

// Bonus buy: a real triggering spin plus the bonus, at the buy price.
{
  const r2 = seededRng(SEED + 2);
  const n = Math.max(20000, Math.floor(BONUS_N / 2));
  let s = 0;
  for (let i = 0; i < n; i++) s += finishRound(playBuyRound(r2), TIERS[Math.floor(r2() * 3)], r2).total;
  console.log(`buy: pays ${(s / n).toFixed(2)}x on average for ${BUY_PRICE}x = ${(100 * s / n / BUY_PRICE).toFixed(1)}% return`);
}
