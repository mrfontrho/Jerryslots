# Jerry Has Bills 🐶💵

A free-play slot machine app starring **Jerry**, a fawn pug-chihuahua with a red sequin vest, his Ooh La La heart toy, and his Mama.
It's a mobile-first installable web app (PWA). Open it on a phone and use **Add to Home Screen**.

> Free play only. Credits have no cash value and can't be bought or cashed out.

## The game

**Look:** the Dog Park Daydream theme (blue sky, drifting clouds, rolling hills, a candy-red cabinet) with Pixar-style art: Jerry redrawn as a whole dog in three-quarter view, Mama, and every symbol softly shaded with glossy highlights. Food plates show their value by dish: pizza 2x, ice cream 3x, Alfredo pasta 4x, shrimp 6x, steak 8x.

- **5 reels × 4 rows, 1024 ways.** Matching symbols on neighbouring reels from the left pay, in any row.
- **Premium symbols:** Jerry, Mama, Jerry's red harness vest, the Ooh La La heart. **Low symbols:** bone, tennis ball, food bowl, leash, hydrant.
- **Wild:** Jerry wearing his red vest. There are **no wilds in regular spins**; he only appears in features: dropped by the Lucky Run, walking in the Hungry Jerry Walk, and filling reel 1 in Heart Link.
- **Luck has arrived!** Now and then, while the reels are still spinning, Jerry tears across the screen with a random pack from the dog park chasing him (golden retriever, dalmatian, black lab, corgi, husky, poodle, beagle). He drops 1–3 wilds onto the spinning reels, the reels stop under them, and the spin always pays at least the bet. Then he pops his head up over the reels, Mama calls **"Jers!"** from offscreen, and he does his signature head tilt.

### Bonus 1: Hungry Jerry Walk (3+ paws), the volatile one
6/8/10 free spins. Jerry stands on the reels as a **walking wild** and wanders 0, 1 or 2 squares at random each spin (he goes for a treat if one is right next to him). Every square he leaves becomes a **crumb wild that stays on the reels for the rest of the bonus**, so the reels fill up as he wanders. Each treat adds **+1, +2 or +3** to his appetite multiplier (up to x25), which applies to every win. There is **no minimum**: it pays exactly what Jerry wins (about 5% of Walks pay under 5x) and can reach the 250x cap. 2+ paws add 2 spins.

### Bonus 2: Heart Link (6+ food plates): Jerry runs to Mama
Jerry fills **all of reel 1** as one tall wild for the whole bonus, and Mama waits on **reel 5**. The trigger plates on reels 2–4 turn into Ooh La La hearts worth their value. Hearts worth 1x or 2x land on reels 2, 3 and 4 and stick over 3 respins (anything new resets them). Hearts join Jerry **reel by reel, left to right**: every heart on reel 2 joins, and the next reel's hearts join once the reel before has one. Glowing love lines show the chain, and only joined hearts pay. If Mama lands on reel 5 (x2, x3, x5 or x10) and reels 2–4 all have hearts, Jerry reaches her and **her multiplier multiplies everything he collected**. About 1 in 4 Heart Links reach Mama. Pays 15x at minimum.

### Progressive jackpots (Mini, Minor, Major)
Three pots show at the top of the screen, scaled to your bet. Every spin adds a little to each; a pot tops out at its cap and resets to its seed when won. Food plates and Heart Link hearts can show **MINI**, **MINOR** or **MAJOR** instead of a value; a jackpot plate on reels 2–4 becomes a jackpot heart when Heart Link starts, and the jackpot pays when that heart joins Jerry's chain (Mama doesn't multiply jackpots). No Grand.

| Jackpot | Seed | Cap | Won about | Average win |
|---|---|---|---|---|
| Mini | 10x | 30x | 1 in 1,740 spins | 17x |
| Minor | 25x | 75x | 1 in 5,400 spins | 40x |
| Major | 100x | 250x | 1 in 20,700 spins | 156x |

### Buy a bonus
The **BUY** button skips the wait: pick the Hungry Jerry Walk (**39.3x** bet, a spin that lands 3 paws and 6 free spins) or Heart Link (**38.2x** bet, a spin that lands 6+ plates; its price includes its share of the jackpots). Prices are the measured average payout of that spin divided by 95%, so a buy returns the same 95% as regular play (simulated: 95.1% and 95.0%).

### Out of credits
When the balance can't cover the smallest bet, Mama pays Jerry's bills: she slides in, money rains down, and the balance resets to 1,000. If you can't afford your current bet, the bet steps down automatically.

### Real reels
Each reel is drawn as a curved drum, with shading and the neighbouring symbols peeking in at the top and bottom. It kicks back, spins at its own speed through its real reel strip with a vertical motion streak, and slows to a stop with a bounce at a randomly varied moment. Two paws make the remaining reels spin longer. Tap the reels or the spin button to slam-stop. Outcomes come from the math engine; the reels land on them physically, the way video slots work.

## The math

All numbers are multiples of the bet. Full details are in [`docs/MATH_REPORT.md`](docs/MATH_REPORT.md) (10 million simulated spins).

| | Target | Result |
|---|---|---|
| RTP | 95% | **95.01%** (±0.41%) |
| Hit frequency | ~25% | 25.2% |
| Any bonus | about 1 in 75 | 1 in 75 (Walk 1 in 126, Heart Link 1 in 188) |
| Hungry Jerry Walk | volatile | no minimum, median 26x, 1 in 100 over 240x, 250x cap |
| Heart Link | Jerry runs to Mama | 15x minimum, median 21x, ~1 in 4 reach Mama, 1 in 100 over 200x |
| Bonus buy | 95% | Walk 39.3x (95.1%), Heart Link 38.2x (95.0%) |
| Max win per spin | no huge jackpot | 300x cap (jackpots paid on top; Major tops out at 250x), no Grand |

RTP split: base game 41.5%, Lucky Run 3.7%, Hungry Jerry Walk 30.6%, Heart Link 16.8%, jackpots 2.4%.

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

**Demo mode** (for showing off or testing): add `?demo=walk`, `?demo=heart`, `?demo=mama` (Heart Link that reaches Mama), `?demo=jackpot` (Heart Link that wins a jackpot), `?demo=lucky` or `?demo=big` to the URL and the next spin shows that feature. Chain them like `?demo=lucky,walk,heart`.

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
