# Jerry Has Bills 🐶💵

A free-play slot machine app starring **Jerry**, a fawn pug-chihuahua with a red sequin vest, his Ooh La La heart toy, and his Mama.
It's a mobile-first installable web app (PWA). Open it on a phone and use **Add to Home Screen**.

> Free play only. Credits have no cash value and can't be bought or cashed out.

## The game

- **5 reels × 4 rows, 1024 ways.** Matching symbols on neighbouring reels from the left pay, in any row.
- **Premium symbols:** Jerry, Mama, the red sequin vest, the Ooh La La heart. **Low symbols:** bone, tennis ball, food bowl, leash, hydrant.
- **Wild:** Jerry wearing his red sequin vest (reels 2–4).
- **Luck has arrived!** Now and then Jerry gallops across the screen and drops 1–3 wilds. When he shows up, the spin always pays at least the bet. He also takes a victory lap on bonus triggers and big wins.

### Bonus 1: Hungry Jerry Walk (3+ paws)
10/12/14 free spins. Jerry stands on the reels as a **walking wild**. Each spin he trots one square toward the nearest treat and leaves wild crumbs on the square he walked through. Every treat he eats adds **+1** to his multiplier (up to x5), and the multiplier applies to every win he's part of. 2+ paws add 2 spins.

### Bonus 2: Heart Link (6+ food plates)
Mama waits on the left side, Jerry on the right. Food plates (with values) and Ooh La La hearts stick over 3 respins, and anything new resets the count. A chain of touching tiles from reel 1 to reel 5 **links Jerry to Mama**, and every plate on the chain pays **double**.

## The math

All numbers are multiples of the bet. Full details are in [`docs/MATH_REPORT.md`](docs/MATH_REPORT.md) (10 million simulated spins).

| | Target | Result |
|---|---|---|
| RTP | 95% | **94.95%** (±0.32%) |
| Hit frequency | ~25% | 25.1% |
| Any bonus | every 50–150 spins | 1 in 66 (median gap 45 spins) |
| Bonus pays | 15x–250x | 15x minimum, median ~28x, 99th percentile ~85x, 250x cap |
| Max win per spin | no huge jackpot | 300x cap, no grand prize |

RTP split: base game 41.8%, Lucky Run 4.3%, Hungry Jerry Walk 28.3%, Heart Link 20.5%.

All tuning lives in [`src/math/config.ts`](src/math/config.ts). After changing it:

```bash
npm run exact        # exact base-game RTP + trigger odds from the reel strips, plus bonus averages (seconds)
npm run sim          # full 10M-spin Monte Carlo; rewrites docs/MATH_REPORT.md (~20s)
```

Outcomes are decided by the engine (`src/math/engine.ts`) before any animation plays. The UI only presents the result. Live play uses `crypto.getRandomValues`.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173 (also on your LAN, so you can open it on your phone)
npm run build        # static build in dist/ (works from any folder or host)
npm run preview
```

**Demo mode** (for showing off or testing): add `?demo=walk`, `?demo=heart`, `?demo=lucky` or `?demo=big` to the URL and the next spin shows that feature. Chain them like `?demo=lucky,walk,heart`.

## Project layout

```
src/math/      engine, reel strips, ways evaluation, RNG, all tunable settings
src/art/       all art drawn in code as SVG (Jerry, Mama, symbols, running Jerry)
src/ui/        reel window and DOM helpers
src/game.ts    game flow: spins, Lucky Run, both bonuses, autoplay, turbo, paytable
src/audio.ts   synthesized sound effects and bonus music (no audio files)
scripts/       exact.ts, simulate.ts, make-icons.ts
public/        PWA manifest, service worker, icons
```
