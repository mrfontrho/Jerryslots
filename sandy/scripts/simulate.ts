/**
 * When Jerry Met Sandy: Monte Carlo simulation of the game as played.
 * Run: npm run sim:sandy            (5,000,000 spins)
 *      npm run sim:sandy -- 1000000 (custom count)
 */
import { BONUS, BUY, COINS, LIMITS } from '../src/math/config';
import { BonusKind, playBonus, playRound } from '../src/math/engine';
import { seededRng } from '../../src/math/rng';

const N = Number(process.argv[2] ?? 5_000_000);
const SEED = Number(process.argv[3] ?? 20261202);
const BONUS_N = Number(process.argv[4] ?? 200_000);
const rng = seededRng(SEED);

let total = 0, sumSq = 0, hits = 0, capped = 0, maxWin = 0;
let baseLine = 0, baseCascade = 0, cascadeSpins = 0, cascadeSteps = 0, coinSpins = 0, coins = 0;
const bonusCount: Record<string, number> = { jerry: 0, sandy: 0, both: 0 };
const bonusWin: Record<string, number> = { jerry: 0, sandy: 0, both: 0 };
for (let i = 0; i < N; i++) {
  const r = playRound(rng);
  const w = r.total;
  total += w; sumSq += w * w;
  if (w > 0) hits++;
  if (r.capped) capped++;
  if (w > maxWin) maxWin = w;
  baseLine += r.base.lineWin; baseCascade += r.base.cascadeWin;
  if (r.base.cascades.length) { cascadeSpins++; cascadeSteps += r.base.cascades.length; }
  if (r.base.coins.length) { coinSpins++; coins += r.base.coins.length; }
  if (r.bonus) { bonusCount[r.bonus.kind]++; bonusWin[r.bonus.kind] += r.total - r.baseWin; }
}
const pct = (x: number) => (100 * x / N).toFixed(2) + '%';
const oneIn = (n: number) => (n ? (N / n).toFixed(1) : '-');
const rtp = total / N;
const sd = Math.sqrt(sumSq / N - rtp * rtp);
console.log(`spins ${N.toLocaleString()}  seed ${SEED}`);
console.log(`RTP ${(rtp * 100).toFixed(2)}%  (±${(196 * sd / Math.sqrt(N)).toFixed(2)}%)  hit ${pct(hits)}  max ${maxWin.toFixed(1)}x  capped ${capped}`);
console.log(`base lines ${pct(baseLine)}  base cascades ${pct(baseCascade)}  cascade spins 1 in ${oneIn(cascadeSpins)} (avg ${(cascadeSteps / Math.max(1, cascadeSpins)).toFixed(2)} steps)`);
console.log(`coin spins 1 in ${oneIn(coinSpins)}  coins/spin ${(coins / N).toFixed(3)}  spins per coin ${(N / coins).toFixed(2)}`);
for (const k of ['jerry', 'sandy', 'both']) {
  console.log(`bonus ${k.padEnd(5)} 1 in ${oneIn(bonusCount[k]).padStart(7)}  RTP ${pct(bonusWin[k])}  avg ${(bonusWin[k] / Math.max(1, bonusCount[k])).toFixed(1)}x`);
}
const any = bonusCount.jerry + bonusCount.sandy + bonusCount.both;
console.log(`any bonus 1 in ${oneIn(any)}  (trigger chance per coin at a bowl: 1 in ${(1 / COINS.triggerChance).toFixed(0)})`);

// Bonus averages measured directly (for buy prices): a bought bonus is the triggering spin plus the bonus.
const brng = seededRng(SEED + 1);
const avgBaseGivenCoin = baseLine / N + baseCascade / N; // close enough for the base part of a bought spin
for (const k of ['jerry', 'sandy', 'both'] as BonusKind[]) {
  let s = 0, s2 = 0, cap = 0, sl = 0, sc = 0, steps = 0; const pays: number[] = [];
  for (let i = 0; i < BONUS_N; i++) { const b = playBonus(k, brng); s += b.total; s2 += b.total * b.total; if (b.rawTotal >= LIMITS.bonusCap) cap++; pays.push(b.total); for (const o of b.spins) { sl += o.lineWin; sc += o.cascadeWin; steps += o.cascades.length; } }
  pays.sort((a, b) => a - b);
  const avg = s / BONUS_N;
  const q = (p: number) => pays[Math.floor(p * (pays.length - 1))].toFixed(1);
  console.log(`${k.padEnd(5)} bonus avg ${avg.toFixed(2)}x  median ${q(0.5)}  p10 ${q(0.1)}  p90 ${q(0.9)}  p99 ${q(0.99)}  capped 1 in ${cap ? (BONUS_N / cap).toFixed(0) : '-'}  buy ${( (avg + avgBaseGivenCoin) / 0.95).toFixed(1)}x (now ${BUY[k]}x)  lines ${(sl / BONUS_N).toFixed(1)} cascades ${(sc / BONUS_N).toFixed(1)} steps/spin ${(steps / BONUS_N / 3).toFixed(2)}`);
}
void BONUS;
