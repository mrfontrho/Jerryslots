# Jerry Has Bills 🐶💵

A free-play slot machine app starring **Jerry**, a fawn pug-chihuahua with a red sequin vest, his Ooh La La heart toy, and his Mama.
It's a mobile-first installable web app (PWA). Open it on a phone and use **Add to Home Screen**.

> Free play only. Credits have no cash value and can't be bought or cashed out.

## The game

- **5 reels × 4 rows, 1024 ways.** Matching symbols on neighbouring reels from the left pay, in any row.
- **Premium symbols:** Jerry, Mama, Jerry's red harness vest, the Ooh La La heart. **Low symbols:** bone, tennis ball, food bowl, leash, hydrant.
- **Wild:** Jerry wearing his red vest (reels 2–4).
- **Luck has arrived!** Now and then, while the reels are still spinning, Jerry tears across the screen with a random pack from the dog park chasing him (golden retriever, dalmatian, black lab, corgi, husky, poodle, beagle). He drops 1–3 wilds onto the spinning reels, the reels stop under them, and the spin always pays at least the bet. Then he pops his head up over the reels, Mama calls **"Jers!"** from offscreen, and he does his signature head tilt.

### Bonus 1: Hungry Jerry Walk (3+ paws), the volatile one
6/8/10 free spins. Jerry stands on the reels as a **walking wild** and trots one square per spin toward the nearest treat. Every square he leaves becomes a **crumb wild that stays on the reels for the rest of the bonus**, so the reels fill up as he wanders. Each treat adds **+1, +2 or +3** to his appetite multiplier (up to x25), which applies to every win. There is **no minimum**: it pays exactly what Jerry wins (about 5% of Walks pay under 5x) and can reach the 250x cap. 2+ paws add 2 spins.

### Bonus 2: Heart Link (6+ food plates), the steady one
Mama waits on the left side, Jerry on the right. Every empty square spins on its own; food plates (with values) and Ooh La La hearts stick over 3 respins, and anything new resets the count. A chain of touching tiles from reel 1 to reel 5 **links Jerry to Mama**, and every plate on the chain pays **x1.5**. Pays 15x at minimum, usually 18–48x.

### Buy a bonus
The **BUY** button skips the wait: pick the Hungry Jerry Walk (**32.8x** bet, a spin that lands 3 paws and 6 free spins) or Heart Link (**33.5x** bet, a spin that lands 6+ plates). Prices are the measured average payout of that spin divided by 95%, so a buy returns the same 95% as regular play (simulated: 95.0% and 94.9%).

### Out of credits
When the balance can't cover the smallest bet, Mama pays Jerry's bills: she slides in, money rains down, and the balance resets to 1,000. If you can't afford your current bet, the bet steps down automatically.

### Real reels
Each reel is drawn as a curved drum, with shading and the neighbouring symbols peeking in at the top and bottom. It kicks back, spins at its own speed through its real reel strip with a vertical motion streak, and slows to a stop with a bounce at a randomly varied moment. Two paws make the remaining reels spin longer. Tap the reels or the spin button to slam-stop. Outcomes come from the math engine; the reels land on them physically, the way video slots work.

## The math

All numbers are multiples of the bet. Full details are in [`docs/MATH_REPORT.md`](docs/MATH_REPORT.md) (10 million simulated spins).

| | Target | Result |
|---|---|---|
| RTP | 95% | **95.01%** (±0.36%) |
| Hit frequency | ~25% | 25.1% |
| Any bonus | every 50–150 spins | 1 in 66 (median gap 45 spins) |
| Hungry Jerry Walk | volatile | no minimum, median 21x, 1 in 100 over 190x, 250x cap |
| Heart Link | steady | 15x minimum, median 29x, 90% under 48x, max 87x |
| Bonus buy | 95% | Walk 32.8x (95.0%), Heart Link 33.5x (94.9%) |
| Max win per spin | no huge jackpot | 300x cap, no grand prize |

RTP split: base game 41.8%, Lucky Run 4.5%, Hungry Jerry Walk 28.8%, Heart Link 19.9%.

All tuning lives in [`src/math/config.ts`](src/math/config.ts). After changing it:

```bash
npm run exact        # exact base-game RTP + trigger odds from the reel strips, plus bonus averages (seconds)
npm run sim          # full 10M-spin Monte Carlo; rewrites docs/MATH_REPORT.md (~20s)
```

Outcomes are decided by the engine (`src/math/engine.ts`) before any animation plays. The UI only presents the result. Live play uses `crypto.getRandomValues`.

## Install it on your phone

The app is a Progressive Web App:

- **Installable:** Android and desktop Chrome show an **Install app** button; on iPhone use Safari's Share menu, then **Add to Home Screen** (the button in the game explains this).
- **Offline:** the first visit downloads the whole game (about 120 KB, fonts included), and it plays with no connection after that.
- **Automatic updates:** each build gets a new version number in its service worker. Installed copies check for updates when opened, when the phone comes back online and every 30 minutes, then reload themselves between spins with an "Updated" notice. Your balance is kept.

**Hosting:** `.github/workflows/deploy.yml` builds the game, runs a quick 1M-spin RTP check, and publishes it to GitHub Pages on every push. One-time setup in the GitHub repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**. The site is then at `https://<your-github-username>.github.io/jerryslots/`.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:5173 (also on your LAN, so you can open it on your phone)
npm run build        # static build in dist/, including the offline service worker
npm run preview      # serve the build (offline mode and updates work here)
```

**Demo mode** (for showing off or testing): add `?demo=walk`, `?demo=heart`, `?demo=lucky` or `?demo=big` to the URL and the next spin shows that feature. Chain them like `?demo=lucky,walk,heart`.

## Project layout

```
src/math/      engine, reel strips, ways evaluation, RNG, all tunable settings
src/art/       all art drawn in code as SVG (Jerry, Mama, symbols, running Jerry, the dog-park pack)
src/ui/        reel window and DOM helpers
src/game.ts    game flow: spins, Lucky Run, both bonuses, autoplay, turbo, paytable
src/audio.ts   synthesized sound effects, bonus music and Mama's "Jers!" call (device speech voice)
src/sw-template.js  offline service worker (vite.config.ts fills in the file list and version)
scripts/       exact.ts, simulate.ts, make-icons.ts
public/        PWA manifest and icons
.github/       GitHub Pages deploy workflow
```
