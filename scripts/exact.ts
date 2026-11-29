/**
 * Fast tuning report:
 *  - EXACT base-game line RTP and bonus trigger odds, computed from the reel strips
 *    (every stop position on every reel, using reel independence).
 *  - Monte Carlo averages for each bonus on its own (cheap, for tuning).
 * Run: npm run exact
 */
import { BASE_PAYTABLE as PAYTABLE, LIMITS, TRIGGERS } from '../src/math/config';
import { baseStrips, heartTriggered, playHeart, playWalk, rollPlateValue } from '../src/math/engine';
import { seededRng } from '../src/math/rng';
import { CELLS, PAYING, REELS, ROWS, S } from '../src/math/symbols';

const windows = (strip: number[]) => strip.map((_, stop) => Array.from({ length: ROWS }, (_, r) => strip[(stop + r) % strip.length]));

// Per reel: E[count of sym-or-wild], P(count == 0), and distributions of paws / plates.
let lineRtp = 0;
const perSymbol: Record<string, number> = {};
const reelStats = baseStrips.map((strip) => {
  const wins = windows(strip);
  const n = wins.length;
  const exp: Record<number, number> = {};
  const zero: Record<number, number> = {};
  for (const sym of PAYING) {
    let e = 0, z = 0;
    for (const w of wins) {
      const c = w.filter((x) => x === sym || x === S.WILD).length;
      e += c; if (c === 0) z++;
    }
    exp[sym] = e / n; zero[sym] = z / n;
  }
  const paw = new Array(ROWS + 1).fill(0);
  const plate = new Array(ROWS + 1).fill(0);
  for (const w of wins) {
    paw[w.filter((x) => x === S.PAW).length] += 1 / n;
    plate[w.filter((x) => x === S.PLATE).length] += 1 / n;
  }
  return { exp, zero, paw, plate };
});

for (const sym of PAYING) {
  let symRtp = 0;
  for (let k = 3; k <= REELS; k++) {
    let e = 1;
    for (let r = 0; r < k; r++) e *= reelStats[r].exp[sym];
    if (k < REELS) e *= reelStats[k].zero[sym];
    symRtp += PAYTABLE[sym][k - 3] * e;
  }
  perSymbol[sym] = symRtp;
  lineRtp += symRtp;
}

const convolve = (dists: number[][]) => dists.reduce((acc, d) => {
  const out = new Array(acc.length + d.length - 1).fill(0);
  acc.forEach((a, i) => d.forEach((b, j) => { out[i + j] += a * b; }));
  return out;
}, [1]);
const pawDist = convolve(reelStats.map((s) => s.paw));
const plateDist = convolve(reelStats.map((s) => s.plate));
const pWalk = pawDist.slice(TRIGGERS.walkPaws).reduce((a, b) => a + b, 0);
const hasSym = (r: number, sym: number) => windows(baseStrips[r]).filter((w) => w.includes(sym)).length / baseStrips[r].length;
const pHeart = hasSym(0, S.JBONUS) * hasSym(REELS - 1, S.MBONUS);
void plateDist;

// Bonus averages by simulation.
const N = Number(process.argv[2] ?? 200000);
const rng = seededRng(12345);
const pawW = pawDist.slice(TRIGGERS.walkPaws);
let walkLow = 0, walkSq = 0, walkSum = 0, walkMin = Infinity, walkMax = 0, walkFloor = 0, walkCap = 0;
for (let i = 0; i < N; i++) {
  const r = rng() * pWalk;
  let acc = 0, paws = TRIGGERS.walkPaws;
  for (let k = 0; k < pawW.length; k++) { acc += pawW[k]; if (r < acc) { paws = TRIGGERS.walkPaws + k; break; } }
  const w = playWalk(paws, rng, false);
  walkSum += w.total; walkSq += w.total * w.total; walkMin = Math.min(walkMin, w.rawTotal); walkMax = Math.max(walkMax, w.rawTotal);
  if (w.rawTotal < LIMITS.walkFloor) walkFloor++;
  if (w.total < 15) walkLow++;
  if (w.rawTotal > LIMITS.bonusCap) walkCap++;
}
// Heart Link starts from a random grid with Jerry + Mama Bonus: sample placements from the strips.
let heartSq = 0, heartSum = 0, heartMin = Infinity, heartMax = 0, heartFloor = 0, heartCap = 0, heartN = 0;
if (pHeart <= 0) throw new Error("Heart Link can never trigger with these strips");
while (heartN < N) {
  const grid: number[] = [];
  for (let r = 0; r < REELS; r++) {
    const strip = baseStrips[r];
    const stop = Math.floor(rng() * strip.length);
    for (let row = 0; row < ROWS; row++) grid.push(strip[(stop + row) % strip.length]);
  }
  if (!heartTriggered(grid)) continue;
  heartN++;
  const values = grid.map((x) => (x === S.PLATE ? rollPlateValue(rng) : 0));
  const h = playHeart(grid, values, rng, false);
  heartSum += h.total; heartSq += h.total * h.total; heartMin = Math.min(heartMin, h.rawTotal); heartMax = Math.max(heartMax, h.rawTotal);
  if (h.rawTotal < LIMITS.heartFloor) heartFloor++;
  if (h.rawTotal > LIMITS.bonusCap) heartCap++;
}
const walkAvg = walkSum / N;
const heartAvg = heartSum / N;

const pct = (x: number) => (x * 100).toFixed(2) + '%';
console.log('Base line RTP (exact, before Lucky Run and caps):', pct(lineRtp));
for (const sym of PAYING) console.log(`   symbol ${sym}: ${pct(perSymbol[sym])}`);
console.log(`Walk trigger: 1 in ${(1 / pWalk).toFixed(1)}   avg pay ${walkAvg.toFixed(2)}x  -> RTP ${pct(pWalk * walkAvg)}`);
console.log(`   std dev ${Math.sqrt(walkSq / N - walkAvg * walkAvg).toFixed(1)}  below 15x ${pct(walkLow / N)}`);
console.log(`   raw min ${walkMin.toFixed(2)}  raw max ${walkMax.toFixed(1)}  floored ${pct(walkFloor / N)}  capped ${pct(walkCap / N)}`);
console.log(`Heart trigger: 1 in ${(1 / pHeart).toFixed(1)}   avg pay ${heartAvg.toFixed(2)}x  -> RTP ${pct(pHeart * heartAvg)}`);
console.log(`   std dev ${Math.sqrt(heartSq / N - heartAvg * heartAvg).toFixed(1)}`);
console.log(`   raw min ${heartMin.toFixed(2)}  raw max ${heartMax.toFixed(1)}  floored ${pct(heartFloor / N)}  capped ${pct(heartCap / N)}`);
console.log(`Any bonus: 1 in ${(1 / (pWalk + pHeart)).toFixed(1)}`);
console.log('Strip lengths:', baseStrips.map((s) => s.length).join(', '), ' cells', CELLS);
console.log('Subtotal without Lucky Run:', pct(lineRtp + pWalk * walkAvg + pHeart * heartAvg));
