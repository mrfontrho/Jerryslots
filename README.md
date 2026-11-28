# Jerry Has Bills 🐶💵

A free-play slot machine app starring **Jerry**, a fawn pug-chihuahua with a red sequin vest, his Ooh La La heart toy, and his Mama.
It's a mobile-first installable web app (PWA). Open it on a phone and use **Add to Home Screen**.

> Free play only. Credits have no cash value and can't be bought or cashed out.

## The game

**Look:** the Dog Park Daydream theme (blue sky, drifting clouds, rolling hills, a candy-red cabinet) with Pixar-style art: Jerry redrawn as a whole dog in three-quarter view, Mama, and every symbol softly shaded with glossy highlights. Food plates show their value by dish: pizza 2x, ice cream 3x, Alfredo pasta 4x, shrimp 6x, steak 8x.

- **5 reels × 4 rows, 1024 ways.** Matching symbols on neighbouring reels from the left pay, in any row.
- **Premium symbols:** Jerry, Mama, Jerry's red harness vest, the Ooh La La heart. **Low symbols:** bone, tennis ball, food bowl, leash, hydrant.
- **Wild:** Jerry wearing his red vest. There are **no wilds in regular spins**; he only appears in features: dropped by the Lucky Run, roaming in the Doggy Park, and filling reel 1 in Heart Link.
- **Luck has arrived!** Now and then, while the reels are still spinning, Jerry tears across the screen with a random pack from the dog park chasing him (golden retriever, dalmatian, black lab, corgi, husky, poodle, beagle). He drops 1–3 wilds onto the spinning reels, the reels stop under them, and the spin always pays at least the bet. Then he pops his head up over the reels, Mama calls **"Jers!"** from offscreen, and he does his signature head tilt.

### Bonus 1: Doggy Park (3+ paws)
6/8/10 free spins. Jerry is off the leash and roams the dog park as a **wild**: each spin he romps 0, 1 or 2 squares in a random direction, and every square he leaves becomes a **sticky park wild for the rest of the bonus**, so each spin adds 0 to 2 wilds. **Every Jerry that lands on the park reels is wild** for that spin. Bushes, tulips, daisies and trees on the park reels are scenery and pay nothing. This is the swingy bonus: there is **no minimum**: it pays exactly what the wilds win, up to the 250x cap. 2+ paws add 2 spins.

### Bonus 2: Heart Link (Jerry Bonus + Mama Bonus): Mama multiplies the love
Two special bonus symbols start it: the **Jerry Bonus**, which only lands on reel 1, and the **Mama Bonus**, which only lands on reel 5. Land both in one spin (a Jerry Bonus on reel 1 makes reel 5 spin longer). Jerry fills **all of reel 1** as one tall wild for the whole bonus. Food plates land on reels 2–4 only; any showing when the bonus starts turn into Ooh La La hearts worth their value. Hearts worth 1x or 2x land on reels 2, 3 and 4 and stick over 3 respins (anything new resets them).

**Mama is the multiplier.** The Mama Bonus that started the bonus is her first visit, and she can land on reel 5 on any respin after that. Each time she expands over reel 5, shows a random **x2, x3, x5 or x10**, and **every heart on screen is multiplied** before the next spin, so her visits stack. She visits once in about 58% of Heart Links, twice in 29%, three times in 10%, and more in 3%. When the respins run out, every heart pays its value. Pays 15x at minimum.

### Progressive jackpots (Mini, Minor, Major)
Three pots show at the top of the screen, scaled to your bet and shown in whole dollars. Every spin adds a little to each; a pot tops out at its cap and resets to its seed when won. Food plates and Heart Link hearts can show **MINI**, **MINOR** or **MAJOR** instead of a value; a jackpot plate on reels 2–4 becomes a jackpot heart when Heart Link starts, and a jackpot heart on the board at the end pays its jackpot (Mama doesn't multiply jackpots). No Grand.

| Jackpot | Seed | Cap | Won about | Average win |
|---|---|---|---|---|
| Mini | 5x | 15x | 1 in 1,820 spins | 8x |
| Minor | 20x | 50x | 1 in 5,340 spins | 30x |
| Major | 75x | 200x | 1 in 22,800 spins | 119x |

### Buy a bonus
The **BUY** button skips the wait: pick the Doggy Park (**35.9x** bet, a spin that lands 3 paws and 6 free spins) or Heart Link (**37.0x** bet, a spin that lands the Jerry Bonus and Mama Bonus; its price includes its share of the jackpots). Prices are the measured average payout of that spin divided by 95%, so a buy returns the same 95% as regular play (simulated: 95.0% and 95.0%).

### Controls
**SPEED** cycles through three spin speeds (one, two or three arrows lit). **AUTO** plays 10–100 spins and stops when a bonus starts. Inside a bonus, each free spin or respin waits for a tap on SPIN; toggle **AUTO** during the bonus to let it play itself.

### Out of credits
When the balance can't cover the smallest bet, Mama pays Jerry's bills: she slides in, money rains down, and the balance resets to 1,000. If you can't afford your current bet, the bet steps down automatically.

### Real reels
Each reel is drawn as a curved drum, with shading and the neighbouring symbols peeking in at the top and bottom. It kicks back, spins at its own speed through its real reel strip with a vertical motion streak, and slows to a stop with a bounce at a randomly varied moment. Two paws, or a Jerry Bonus on reel 1, make the remaining reels spin longer. Tap the reels or the spin button to slam-stop. Outcomes come from the math engine; the reels land on them physically, the way video slots work.

## The math

All numbers are multiples of the bet. Full details are in [`docs/MATH_REPORT.md`](docs/MATH_REPORT.md) (10 million simulated spins).

| | Target | Result |
|---|---|---|
| RTP | 95% | **95.14%** (±0.45%) |
| Hit frequency | ~25% | 25.7% |
| Any bonus | about 1 in 75 | 1 in 73 (Doggy Park 1 in 119, Heart Link 1 in 190) |
| Doggy Park | more volatile | no minimum, 1 in 10 pay nothing, median 16x, 1 in 10 over 100x, 250x cap |
| Heart Link | less volatile | 15x minimum, median 19x, 9 in 10 under 60x, 250x cap; Mama visits 1–3 times in 97% |
| Bonus buy | 95% | Doggy Park 35.9x, Heart Link 37.0x (both 95%) |
| Max win per spin | no huge jackpot | 300x cap (jackpots paid on top; Major tops out at 200x), no Grand |

RTP split: base game 41.8%, Lucky Run 4.1%, Doggy Park 31.0%, Heart Link 16.9%, jackpots 1.4%.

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

**Demo mode** (for showing off or testing): add `?demo=walk`, `?demo=heart`, `?demo=mama` (Heart Link where Mama visits twice or more), `?demo=jerry` (Doggy Park with a wild Jerry), `?demo=jackpot` (Heart Link that wins a jackpot), `?demo=lucky` or `?demo=big` to the URL and the next spin shows that feature. Chain them like `?demo=lucky,walk,heart`.

## Project layout

```
src/math/      engine, reel strips, ways evaluation, RNG, all tunable settings
src/art/       all art drawn in code as SVG (Jerry, Mama, symbols, running Jerry, the dog-park pack)
src/ui/        reel window and DOM helpers
src/game.ts    game flow: spins, Lucky Run, both bonuses, autoplay, 3-step spin speed, paytable
src/audio.ts   synthesized sound effects, bonus music and Mama's "Jers!" call (device speech voice)
src/sw-template.js  offline service worker (vite.config.ts fills in the file list and version)
scripts/       exact.ts, simulate.ts, make-icons.ts
public/        PWA manifest and icons
.github/       GitHub Pages deploy workflow
```
