/**
 * Full Monte Carlo simulation of the game as played, with a written report.
 * Run: npm run sim            (10,000,000 spins)
 *      npm run sim -- 2000000 (custom count)
 * Writes docs/MATH_REPORT.md.
 */
import { writeFileSync } from 'node:fs';
import { BASE_PAY_SCALE, BASE_PAYTABLE, BUY, FOODIE, HEART, JACKPOTS, LIMITS, LUCKY, PAYTABLE, PLATES, TRIGGERS, WALK } from '../src/math/config';
import { JackpotPots } from '../src/math/jackpots';
import { baseStrips, isBuyRound, playBuyRound, playRound, walkStrips } from '../src/math/engine';
import { seededRng } from '../src/math/rng';
import { PAYING, S, SYMBOL_NAMES } from '../src/math/symbols';
import { evaluateWays } from '../src/math/ways';

const N = Number(process.argv[2] ?? 10_000_000);
const SEED = Number(process.argv[3] ?? 20261128);
const rng = seededRng(SEED);

let total = 0, sumSq = 0, hits = 0, capped = 0;
let lineWin = 0, luckyCount = 0, luckyExtra = 0;
let walkCount = 0, walkWin = 0, heartCount = 0, heartWin = 0, bothCount = 0;
const walkPays: number[] = [];
const heartPays: number[] = [];
const bonusGaps: number[] = [];
let sinceBonus = 0;
let maxWin = 0;
// bucket 0 = no win, bucket 1 = under 1x (a win smaller than the bet), then [edge, next edge)
const buckets = [0, 0, 1, 2, 5, 10, 20, 50, 100, 250, Infinity];
const bucketCounts = new Array(buckets.length - 1).fill(0);
let walkFloor = 0, walkCap = 0, heartFloor = 0, heartCap = 0;
// Progressive jackpots: pots grow every spin and reset when won (paid on top of the round cap).
const pots = new JackpotPots();
const jpCount = JACKPOTS.tiers.map(() => 0), jpWin = JACKPOTS.tiers.map(() => 0), jpMax = JACKPOTS.tiers.map(() => 0);
let jpTotal = 0;
// Foodie Parade: food plates on spins without a bonus fill the counter; at the target it pays a free bonus.
let paradeJpSum = 0;
let food = 0, paradeCount = 0, paradeWin = 0, paradeWalk = 0, foodSeen = 0;
const prng = seededRng(SEED + 7);

const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const r = playRound(rng, false);
  pots.contribute(1);
  let jp = 0;
  if (r.heart) for (const tier of r.heart.wonJackpots) {
    const v = pots.award(tier);
    jp += v; jpCount[tier]++; jpWin[tier] += v; if (v > jpMax[tier]) jpMax[tier] = v;
  }
  jpTotal += jp;
  const w = r.total + jp;
  total += w; sumSq += w * w;
  if (w > 0) hits++;
  if (r.capped) capped++;
  if (w > maxWin) maxWin = w;
  if (w === 0) bucketCounts[0]++;
  else for (let b = 1; b < bucketCounts.length; b++) {
    if (w < buckets[b + 1]) { bucketCounts[b]++; break; }
  }
  if (r.lucky) {
    luckyCount++;
    const without = evaluateWays(r.landedGrid);
    luckyExtra += r.baseWin - without;
    lineWin += without;
  } else {
    lineWin += r.baseWin;
  }
  sinceBonus++;
  if (r.walk || r.heart) { bonusGaps.push(sinceBonus); sinceBonus = 0; }
  else {
    let plates = 0;
    for (const s of r.landedGrid) if (s === S.PLATE) plates++;
    food += plates; foodSeen += plates;
    if (food >= FOODIE.target) {
      // The parade: a free bonus round (the same spin as a bought bonus), played right after.
      food = 0;
      const kind = prng() < FOODIE.walkChance ? 'walk' : 'heart';
      const pr = playBuyRound(kind, prng);
      let pjp = 0;
      if (pr.heart) for (const tier of pr.heart.wonJackpots) { const v = pots.award(tier); pjp += v; paradeJpSum += v; jpCount[tier]++; jpWin[tier] += v; jpTotal += v; }
      const pw = pr.total + pjp;
      paradeCount++; paradeWin += pw; if (kind === 'walk') paradeWalk++;
      total += pw; sumSq += pw * pw + 2 * w * pw;
      bonusGaps.push(sinceBonus); sinceBonus = 0;
    }
  }
  if (r.walk && r.heart) bothCount++;
  if (r.walk) {
    walkCount++; walkWin += r.walk.total; walkPays.push(r.walk.total);
    if (r.walk.rawTotal < LIMITS.walkFloor) walkFloor++;
    if (r.walk.rawTotal > LIMITS.bonusCap) walkCap++;
  }
  if (r.heart) {
    heartCount++; heartWin += r.heart.total; heartPays.push(r.heart.total);
    if (r.heart.rawTotal < LIMITS.heartFloor) heartFloor++;
    if (r.heart.rawTotal > LIMITS.bonusCap) heartCap++;
  }
  if (i > 0 && i % 1_000_000 === 0) process.stdout.write(`  ${i / 1e6}M spins, RTP so far ${((total / i) * 100).toFixed(3)}%\n`);
}
const secs = (Date.now() - t0) / 1000;

// Bonus buys: average payout of a spin that triggers each bonus, and the RTP at the set price.
const BUYS = Number(process.argv[4] ?? 100_000);
const buyStats = (['walk', 'heart'] as const).map((kind) => {
  const brng = seededRng(SEED + (kind === 'walk' ? 1 : 2));
  let n = 0, sum = 0, sq = 0;
  while (n < BUYS) { const r = playRound(brng, false); if (!isBuyRound(r, kind)) continue; n++; sum += r.total; sq += r.total * r.total; }
  // A bought Heart Link also has its share of jackpots, at the pots' average size from the main run.
  const jpPerHeart = kind === 'heart' && heartCount ? (jpTotal - paradeJpSum) / heartCount : 0;
  const avg = sum / n + jpPerHeart;
  const ci = 1.96 * Math.sqrt(Math.max(0, sq / n - (sum / n) ** 2)) / Math.sqrt(n);
  return { kind, avg, ci, price: BUY[kind], rtp: avg / BUY[kind], fair: avg / 0.95 };
});

const paradeJp = paradeJpSum;
const rtp = total / N;
const mean = rtp;
const sd = Math.sqrt(sumSq / N - mean * mean);
const ci = 1.96 * sd / Math.sqrt(N);
const pct = (x: number, d = 2) => (x * 100).toFixed(d) + '%';
const oneIn = (n: number) => (n ? (N / n).toFixed(1) : '∞');
const quant = (arr: number[], q: number) => {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};
const fx = (x: number) => x.toFixed(2) + 'x';
const minOf = (a: number[]) => a.reduce((m, v) => (v < m ? v : m), Infinity);
const maxOf = (a: number[]) => a.reduce((m, v) => (v > m ? v : m), -Infinity);
const dist = (arr: number[]) =>
  `| ${fx(minOf(arr))} | ${fx(quant(arr, 0.1))} | ${fx(quant(arr, 0.25))} | ${fx(quant(arr, 0.5))} | ${fx(quant(arr, 0.75))} | ${fx(quant(arr, 0.9))} | ${fx(quant(arr, 0.99))} | ${fx(maxOf(arr))} |`;
const ranges = (arr: number[]) => {
  const edges = [0, 5, 15, 25, 50, 100, 150, LIMITS.bonusCap + 0.0001];
  const labels = ['under 5x', '5–15x', '15–25x', '25–50x', '50–100x', '100–150x', `150–${LIMITS.bonusCap}x`];
  const counts = new Array(labels.length).fill(0);
  for (const v of arr) for (let k = 0; k < labels.length; k++) if (v <= edges[k + 1] + 1e-9) { counts[k]++; break; }
  return labels.map((l, k) => `| ${l} | ${pct(counts[k] / arr.length, 1)} |`).join('\n');
};

const report = `# Jerry Has Bills: math report

Generated by \`npm run sim\` (${N.toLocaleString()} paid spins, seed ${SEED}, ${secs.toFixed(0)}s).
Every amount is a multiple of the total bet.

## Headline

| Measure | Target | Simulated |
|---|---|---|
| **Return to player (RTP)** | 95.00% | **${pct(rtp, 3)}** (95% confidence ±${pct(ci, 3)}) |
| Hit frequency (any win) | ~25% | ${pct(hits / N)} (1 in ${oneIn(hits)}) |
| Any bonus | every 50–150 spins | 1 in ${oneIn(walkCount + heartCount - bothCount)} |
| Bonus pay range | up to ${LIMITS.bonusCap}x, no minimum (both bonuses) | ${fx(Math.min(minOf(walkPays), minOf(heartPays)))} – ${fx(Math.max(maxOf(walkPays), maxOf(heartPays)))} |
| Volatility (std dev per spin) | medium | ${sd.toFixed(2)} |
| Biggest single spin | ≤ ${LIMITS.roundCap}x | ${fx(maxWin)} (round cap hit ${capped} times) |

## Where the RTP comes from

| Part | RTP | How often | Average pay |
|---|---|---|---|
| Regular-spin ways wins | ${pct(lineWin / N)} | wins on ${pct(hits / N)} of spins | — |
| Lucky Run (extra from Jerry's wilds) | ${pct(luckyExtra / N)} | 1 in ${oneIn(luckyCount)} | ${fx(luckyExtra / Math.max(1, luckyCount))} |
| Bonus 1: Doggy Park | ${pct(walkWin / N)} | 1 in ${oneIn(walkCount)} | ${fx(walkWin / Math.max(1, walkCount))} |
| Bonus 2: Heart Link | ${pct(heartWin / N)} | 1 in ${oneIn(heartCount)} | ${fx(heartWin / Math.max(1, heartCount))} |
| Progressive jackpots | ${pct(jpTotal / N)} | 1 in ${oneIn(jpCount.reduce((a, b) => a + b, 0))} | ${fx(jpTotal / Math.max(1, jpCount.reduce((a, b) => a + b, 0)))} |
| Foodie Parade (free bonus every ${FOODIE.target} food) | ${pct((paradeWin - (paradeJp)) / N)} | 1 in ${oneIn(paradeCount)} | ${fx(paradeWin / Math.max(1, paradeCount))} |
| Round cap adjustment | ${pct((total - lineWin - luckyExtra - walkWin - heartWin - jpTotal - (paradeWin - paradeJp)) / N, 3)} | ${capped} rounds | — |
| **Total** | **${pct(rtp, 3)}** | | |

## Foodie Parade

Every food plate that lands on a spin without a bonus adds 1 to the counter for that bet size. At ${FOODIE.target} the counter goes back to 0 and a free bonus is awarded (Doggy Park ${pct(FOODIE.walkChance, 0)}, Heart Link ${pct(1 - FOODIE.walkChance, 0)}), played as the same spin as a bought bonus.

| Measure | Value |
|---|---|
| Food per spin | ${(foodSeen / N).toFixed(3)} |
| Parades | 1 in ${oneIn(paradeCount)} spins (${paradeWalk} Doggy Park, ${paradeCount - paradeWalk} Heart Link) |
| Average parade pay | ${fx(paradeWin / Math.max(1, paradeCount))} (jackpots included) |
| Parade RTP | ${pct(paradeWin / N)} |

## Progressive jackpots

Shown at the top of the game as pot x bet. Plates and Heart Link hearts can carry a jackpot label; it pays when that heart joins Jerry. Paid on top of the round cap.

| Jackpot | Seed | Cap | Grows per spin | Won | Average win | Biggest win | RTP |
|---|---|---|---|---|---|---|---|
${JACKPOTS.tiers.map((t, i) => `| ${t.name} | ${t.seed}x | ${t.cap}x | ${t.contrib}x | 1 in ${oneIn(jpCount[i])} spins | ${fx(jpWin[i] / Math.max(1, jpCount[i]))} | ${fx(jpMax[i])} | ${pct(jpWin[i] / N)} |`).join('\n')}

## Bonus buy

| Buy | Price | Average payout | Buy RTP | Fair price at 95% |
|---|---|---|---|---|
${buyStats.map((b) => `| ${b.kind === 'walk' ? `Doggy Park (3 paws, ${WALK.spinsForPaws[3]} spins)` : 'Heart Link'} | ${b.price}x | ${b.avg.toFixed(2)}x ±${b.ci.toFixed(2)} | ${pct(b.rtp)} | ${b.fair.toFixed(1)}x |`).join('\n')}

## Bonus pay distribution

| Bonus | Min | 10% | 25% | Median | 75% | 90% | 99% | Max |
|---|---|---|---|---|---|---|---|---|
| Doggy Park ${dist(walkPays)}
| Heart Link ${dist(heartPays)}

Walks paying under 5x (no minimum): ${pct(walkPays.filter((v) => v < 5).length / Math.max(1, walkPays.length))}; that would exceed the 250x cap: ${pct(walkCap / Math.max(1, walkCount), 3)}.
Heart Links topped up to the ${LIMITS.heartFloor}x minimum: ${pct(heartFloor / Math.max(1, heartCount))}; that would exceed the 250x cap: ${pct(heartCap / Math.max(1, heartCount), 3)}.

| Bonus pays | Doggy Park | Heart Link |
|---|---|---|
${ranges(walkPays).split('\n').map((l, k) => l + ' ' + ranges(heartPays).split('\n')[k].split('|')[2] + ' |').join('\n')}

Spins between bonuses: median ${quant(bonusGaps, 0.5)}, 75% within ${quant(bonusGaps, 0.75)}, 90% within ${quant(bonusGaps, 0.9)}.
Both bonuses on the same spin: ${bothCount} times.

## Spin outcome spread

| Spin pays | Share of spins |
|---|---|
${bucketCounts.map((c, b) => `| ${b === 0 ? 'nothing' : b === 1 ? 'under 1x' : buckets[b] + 'x – ' + (buckets[b + 1] === Infinity ? 'up' : buckets[b + 1] + 'x')} | ${pct(c / N, 3)} |`).join('\n')}

## Paytable (pay per way, multiple of total bet)

Regular spins pay the Doggy Park pays x${BASE_PAY_SCALE}, rounded.

| Symbol | Regular 3 | 4 | 5 | Doggy Park 3 | 4 | 5 |
|---|---|---|---|---|---|---|
${PAYING.map((s) => `| ${SYMBOL_NAMES[s]} | ${BASE_PAYTABLE[s].join(' | ')} | ${PAYTABLE[s].join(' | ')} |`).join('\n')}

## Reel strips

Base strip lengths: ${baseStrips.map((s) => s.length).join(', ')}. Free-spin strip lengths: ${walkStrips.map((s) => s.length).join(', ')}.

## Feature settings

- Triggers: ${TRIGGERS.walkPaws}+ paws → Doggy Park; Jerry Bonus on reel 1 + Mama Bonus on reel 5 → Heart Link (plates on reels 2-4 become its starting hearts).
- Doggy Park (walk): spins ${JSON.stringify(WALK.spinsForPaws)}, +${WALK.retriggerSpins} spins for ${WALK.retriggerPaws}+ paws (max ${WALK.maxSpins}), Jerry roams ${WALK.stepCounts.join('/')} squares per spin (weights ${WALK.stepWeights.join('/')}), each square left becomes a sticky wild.
- Heart Link: Jerry fills reel 1; ${HEART.respins} respins (reset on any landing); heart chance ${HEART.pHeart} on reels 2-4 (values ${HEART.values.join('/')}x, weights ${HEART.weights.join('/')}); Mama lands on the trigger and then with chance ${HEART.pMama} per respin, multiplying every heart by x${HEART.mamaValues.join('/x')} (weights ${HEART.mamaWeights.join('/')}); every heart pays at the end.
- Plate values: ${PLATES.values.map((v, i) => `${v}x (weight ${PLATES.weights[i]})`).join(', ')}.
- Lucky Run: chance ${(LUCKY.chance * 100).toFixed(1)}% per base spin, drops ${LUCKY.wildCounts.join('/')} wilds.
- Limits: both bonuses pay up to ${LIMITS.bonusCap}x with no minimum; a round never pays more than ${LIMITS.roundCap}x.
`;
writeFileSync(new URL('../docs/MATH_REPORT.md', import.meta.url), report);
console.log(report);
