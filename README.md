# Jerry Has Bills 🐶💵

A free-play slot machine app starring **Jerry**, a fawn pug-chihuahua with a red sequin vest, his Ooh La La heart toy, and his Mama.
It's a mobile-first installable web app (PWA). Open it on a phone and use **Add to Home Screen**.

## Jerry's Slots: the home screen

The app opens on a **lobby** with two games: **Jerry Has Bills** (below) and **When Jerry Met Sandy** (further down). Tap a game to play; the **home button** (top left, next to **i**) brings you back. The phone's back button works too. You can't leave in the middle of a spin or a bonus.

- **Separate balances:** each game keeps its own balance and bet (the lobby shows both), and Mama tops up each one on its own.
- **One install:** one home-screen icon, one offline copy of both games, one automatic update. Each game loads the first time you open it and is cached from then on.
- **Under Construction:** Chef Oliver is locked while it's being built. Its tile carries an UNDER CONSTRUCTION ribbon, and opening it (tile or `#oliver` link) shows a construction sign asking for the dev password (`spice`, not case-sensitive). The right password unlocks it on that device; Not now goes back to the lobby. It keeps casual players out but isn't real security: the password ships with the app. Change it with `OLIVER_PASSWORD` in `src/lobby.ts`, or remove the gate when the game is ready.
- **Direct links:** `#jerry`, `#sandy` or `#oliver` on the address opens that game. The old `/sandy/` address redirects to `#sandy`.
- The lobby lives in `src/lobby.ts` and `src/lobby.css`; each game has `destroy()` so the lobby can switch games without reloading.

> Free play only. Credits have no cash value and can't be bought or cashed out.

## The game

**Look:** Dog Park Daydream in late-afternoon light. Jerry sits on top of his doghouse and the reels live inside it, under a red shingle roof, with a mailbox stuffed with bills beside him. Premium symbols sit in gold frames; the art is softly shaded in a Pixar style. Food plates show their value by dish: burrito 2x, pizza 3x, ice cream 4x, Alfredo pasta 6x, filet mignon 8x. Big wins (15x+) fill the screen: Jerry in gold sunglasses behind a heap of coins, titled "ALL BILLS PAID!" at 100x or more.

- **5 reels × 4 rows, 1024 ways.** Matching symbols on neighbouring reels from the left pay, in any row.
- **Premium symbols:** Jerry, Mama, Jerry's red harness vest, the Ooh La La heart. **Low symbols:** bone, tennis ball, food bowl, leash, Jerry's stuffed hippo toy.
- **Wild:** Jerry wearing his red vest. There are **no wilds in regular spins**; he only appears in the bonuses: roaming in the Doggy Park and filling reel 1 in Heart Link.
- **Lucky moments** ("Luck has arrived"): only when a bonus is won on a regular spin (about 1 in 3 of them; never on a bought bonus), while the reels keep spinning, the reel box glows and a teaser like "Something good is coming!" appears. Then either Jerry tears across the screen with a random pack from the dog park chasing him (golden retriever, dalmatian, black lab, corgi, husky, poodle, beagle) and pops his head up over the reels as Mama calls **"Jerry with a vest!"** and he does his signature head tilt, or Mama pops up in the middle of the reels calling **"Where's my poodle at?"**. It all finishes before the reels stop and the bonus lands.
- **Mega Love Win:** a Heart Link that pays 100x or more gets a giant **"MEGA LOVE WIN!"** over a huge beating heart while hearts pour down behind it (always at full length, like the Zoomies), then a glowing result card where Mama leans in to Jerry and says **"Mama loves you very much"**, with the win shown as a multiple of the bet.

A help chip on top of the reel box switches every 5 seconds between the two bonus triggers, shown with the real symbols: "3 [paw] = Doggy Park Bonus" and "[Jerry Bonus] + [Mama Bonus] = Heart Link Bonus".

### Bonus 1: Doggy Park (3 paws, reels 2–4)
Paws land only on reels 2, 3 and 4; a paw on all three gives **5 free spins** (every Doggy Park is 5 spins, and no extra spins are added during it), with a **SPINS PLAYED | WON** tally on top of the reel box that adds up after every spin. Jerry is off the leash and roams the dog park as a **wild**: each spin he can romp up to 2 spaces in a random direction (he moves on about 3.5 of every 6 spins), and every square he leaves becomes a **sticky park wild for the rest of the bonus** (gold-bordered so locked squares stand out), so each spin can add up to 2 wilds. **Every Jerry that lands on the park reels is wild** for that spin. Trees, bushes, tulips and daisies on the park reels are Doggy Park symbols with small pays (tree 0.05/0.15/0.41x, bush 0.04/0.12/0.31x, tulips 0.03/0.10/0.31x, daisies 0.02/0.08/0.26x for 3/4/5). This is the swingy bonus: there is **no minimum**: it pays exactly what the wilds win, up to the 200x cap. A Doggy Park that pays **100x or more** ends with **"YOU GOT THE ZOOMIES!"**: giant rainbow text and speed streaks while Jerry tears back and forth across the screen, then a glowing result card with the win as a multiple of the bet.

### Bonus 2: Heart Link (Jerry Bonus + Mama Bonus): Mama multiplies the love
Two special bonus symbols start it: the **Jerry Bonus**, which only lands on reel 1, and the **Mama Bonus**, which only lands on reel 5. Land both in one spin (a Jerry Bonus on reel 1 makes reel 5 spin longer). Jerry fills **all of reel 1** as one tall wild for the whole bonus. Food plates land on reels 2–4 only; any showing when the bonus starts turn into Ooh La La hearts worth their value. Hearts land on reels 2, 3 and 4 and stick over a **fixed 8 spins** (a SPIN 3 / 8 counter shows where you are; nothing that lands adds spins).

**Mama is the multiplier.** The Mama Bonus starts the bonus but doesn't multiply. During the spins Mama can land on reel 5 (about 1.8 times a bonus on average, with no guarantee: about 1 in 8 Heart Links she never comes, and some get 4 or more visits). Each time she expands over reel 5, shows a random **x2 (4 in 5 visits) or x3 (1 in 5)** and takes her time: and **every heart on screen is multiplied** before the next spin, so her visits stack. Every heart moves Jerry along the track toward Mama, and **filling the bar (every square of reels 2–4, about 1 in 15 Heart Links) guarantees Mama's bonus multiplier**, as the note under the bar says: any spins left still play (more chances for Mama to land), then after the last spin she pops up on reel 5 with her bonus multiplier for every heart. Hearts are worth 0.5x or 1x; after the last spin, every heart pays its value. There's no minimum: it pays exactly what the hearts are worth.

### Jackpots (Mini, Minor, Major)
Three fixed jackpots show at the top of the screen, scaled to your bet and shown in whole dollars: **Mini 10x, Minor 25x, Major 50x** your bet. Food plates and Heart Link hearts can show **MINI**, **MINOR** or **MAJOR** instead of a value; a jackpot plate on reels 2–4 becomes a jackpot heart when Heart Link starts, and a jackpot heart on the board at the end pays its jackpot (Mama doesn't multiply jackpots). No Grand.

| Jackpot | Pays | Won about |
|---|---|---|
| Mini | 10x | 1 in 1,200 spins |
| Minor | 25x | 1 in 3,600 spins |
| Major | 50x | 1 in 14,700 spins |

### Foodie Parade (must hit by)
Every food plate that lands on a regular spin **without** a bonus adds 1 to the **Foodie Parade meter** at the upper right of the reels (any value, jackpot plates too). The plates fly into the meter as they count. At **300** assorted food plates rain down behind a giant **"FOODIES FOR EVERYONE!"** and the parade awards a **free bonus: Doggy Park or Heart Link, 50/50** (played as the same spin a bonus buy gives you). It comes about every 246 spins on top of the regular bonuses.

- **One meter per bet size.** Change the bet and the meter shows where that bet left off.
- **Saved between visits.**
- **Only the parade resets it.** Winning a bonus the regular way doesn't.

To pay for the parade and more frequent bonuses, regular spins pay **0.4115x** the original line pays (rounded to the cent), about a 15% share of the total payout. The Doggy Park pays **1.028x** them, which keeps its average where it was with the 200x bonus cap; the paytable shows both.

**Bonus cap: 200x.** Neither bonus pays more than 200x the bet (jackpots are paid on top). The RTP that used to come from 200–250x results was moved into the rest of each bonus: Doggy Park pays went up 2.8%, and Heart Link hearts are worth 1x a little more often (29% of hearts instead of 20%).

### Buy a bonus
The **BUY** button skips the wait: pick the Doggy Park (**37.4x** bet, a spin that lands 3 paws and 5 free spins) or Heart Link (**47.8x** bet, a spin that lands the Jerry Bonus and Mama Bonus; its price includes its share of the jackpots). Prices are the measured average payout of that spin divided by 95%, so a buy returns the same 95% as regular play (simulated: 95.0% and 95.0%).

### Controls
**SPEED** cycles through three spin speeds (one, two or three arrows lit). Special moments always play at normal speed whatever the setting, then the game goes back to it: lucky moments (and the spin they ride on), the bonus trigger celebration, banners, Mama's multiplier, big wins, the Zoomies and Mega Love Win scenes, bonus result cards, the Foodie Parade and Mama paying the bills. **AUTO** plays 10–100 spins and stops when a bonus starts. Inside a bonus, each free spin or respin waits for a tap on SPIN; toggle **AUTO** during the bonus to let it play itself.

### Share
The info screen (the **i** button) has a **Share** button: it shows a QR code a friend can scan, a **Text the link** button that opens a text message with the link, **Copy link**, and on phones that support it, **More ways to share** (the phone's share sheet). The QR code is built into the app, so it works offline. Printable versions are in [`docs/qr/`](docs/qr/).

### Out of credits
Whenever you tap SPIN (or buy a bonus) without enough credits for it, Mama pays Jerry's bills: she slides in, money rains down, **1,000 is added to your balance**, and the spin goes ahead.

### Real reels
Each reel is drawn as a curved drum, with shading and the neighbouring symbols peeking in at the top and bottom. It kicks back, spins at its own speed through its real reel strip with a vertical motion streak, and slows to a stop with a bounce at a randomly varied moment. Two paws, or a Jerry Bonus on reel 1, make the remaining reels spin longer. Tap the reels or the spin button to slam-stop. Outcomes come from the math engine; the reels land on them physically, the way video slots work.

## The math

All numbers are multiples of the bet. Full details are in [`docs/MATH_REPORT.md`](docs/MATH_REPORT.md) (10 million simulated spins).

| | Target | Result |
|---|---|---|
| RTP | 95% | **94.84%** (±0.52%) |
| Hit frequency | ~25% | 26.9% |
| Any bonus | about 1 in 65 | 1 in 60.5 (Doggy Park 1 in 93.8, Heart Link 1 in 170.6); 1 in 48.6 counting Foodie Parades |
| Doggy Park | volatile | 5 free spins (3 paws on reels 2–4), no minimum, median 20x, 1 in 10 over 87x, 200x cap |
| Heart Link | Mama multiplies | 8 fixed spins, no minimum, median 25x, 1 in 10 over 100x, 200x cap; full board about 1 in 15 (Mama's bonus multiplier after the last spin); Mama about 1.8 visits on average (x2 80%, x3 20%) |
| Foodie Parade | free bonus every 300 food | 1 in 246 spins, average 40.4x |
| Bonus buy | 95% | Doggy Park 37.4x, Heart Link 47.8x (both 95%) |
| Max win per spin | no huge jackpot | 300x cap (jackpots paid on top; Major is 50x), no Grand |

RTP split: regular-spin pays 14.5%, Doggy Park 37.7%, Heart Link 24.7%, Foodie Parade 15.9%, jackpots 2.1% (lucky moments are presentation only).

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

**Demo mode** (for showing off or testing): add `?demo=luckmama`, `?demo=luckjerry`, `?demo=mamabonus` (a bonus that arrives with Mama's luck), `?demo=love` (Heart Link paying 100x or more), `?demo=walk`, `?demo=heart`, `?demo=mama` (Heart Link where Mama visits twice or more), `?demo=jerry` (Doggy Park with a wild Jerry), `?demo=jackpot` (Heart Link that wins a jackpot), `?demo=lucky` or `?demo=big` to the URL and the next spin shows that feature. Chain them like `?demo=lucky,walk,heart`.

## Project layout

```
src/math/      engine, reel strips, ways evaluation, RNG, all tunable settings
src/art/       all art drawn in code as SVG (Jerry, Mama, symbols, running Jerry, the dog-park pack)
src/ui/        reel window and DOM helpers
src/game.ts    game flow: spins, lucky moments, both bonuses, autoplay, 3-step spin speed, paytable
src/audio.ts   synthesized sound effects and bonus music (no spoken voice; Mama's lines show in speech bubbles)
src/art/qr.ts  the embedded QR code for sharing the game
src/sw-template.js  offline service worker (vite.config.ts fills in the file list and version)
scripts/       exact.ts, simulate.ts, make-icons.ts
public/        PWA manifest and icons
.github/       GitHub Pages deploy workflow
```

---

# When Jerry Met Sandy 🐶❤️🐶

The second game in this repo: Jerry meets **Sandy**, a white pit bull / hound mix with a tan patch over one eye, long hound ears and a freckled muzzle. It's a **tumbling slot**: 6 reels × 3 rows, **20 lines**, where wins vanish and new symbols drop in. Its code lives in [`sandy/`](sandy/); it's the second game in the lobby (https://mrfontrho.github.io/Jerryslots/#sandy), with its own balance.

**Look:** date night. A full moon over the city, string lights and a brick terrace; Jerry and Sandy share a candlelit table with their bowls on it, above a velvet-and-gold cabinet. "Sandy" in pink neon is the title. Big wins (15x+) turn the moon into a heart. Coins are drawn oversized and glowing, like Jerry Has Bills' bonus symbols (gold for Jerry, silver-blue for Sandy, pink for both).

### How a spin plays
- Lines pay 3 to 6 matching symbols in a row from the leftmost reel.
- **Tumbles:** every winning line pays, then its symbols disappear, everything above falls down and new symbols drop in. New winning lines pay and tumble too, until no line wins.
- Symbols repeat the one to their left 17% of the time as they land, so 4, 5 and 6 in a row turn up regularly: 4 about every 4 spins, 5 every 15, 6 every 44.
- Symbols: Jerry, Sandy, the red vest, the Ooh La La heart (premium); bone, tennis ball, food bowl, leash, hippo toy (plain).

### Coins, bowls and the bonuses
- **Jerry coins**, **Sandy coins** and **Jerry & Sandy coins** land on about 1 spin in 3. Each one kicks up to its dog bowl above the reels (the Jerry & Sandy coin goes to both), and its square fills in from above.
- Every coin that reaches a bowl has a **1 in 26.5** chance to start that bowl's bonus. Start both in one spin for the **Combined Bonus** (a Jerry & Sandy coin that starts one bowl starts the other 35% of the time).
- Every bonus: the reels grow to **6×6 with 50 lines** for **3 spins**, with the same tumbles and **the same pay table as regular spins**. The bonus reels repeat the symbol on their left far more often (48.7% of squares against 17%), so long lines are common.
  - **Jerry's Bark Bonus:** each spin first pays and tumbles what lands. Once the board settles, Jerry barks and every plain symbol runs off; new symbols fall in (about 67% premium) and new lines tumble. **Each time the tumbles stop**, he does a small bark **80%** of the time that scares off all of one random plain symbol. The spin ends when he doesn't bark, or a bark brings no new wins.
  - **Sandy's Snore Bonus:** each spin Sandy flops onto a random 2×2 square as a **wild** on every line through her. After any win she's part of, she gets up: **80%** of the time she hops to a new random 2×2 (new lines pay and tumble), otherwise she wanders off for the rest of that spin. If she's still lying on the reels when a spin ends, she gets up and leaves before the next spin (her squares refill with symbols that form no line), then flops somewhere new.
  - **Combined Bonus:** both at once: Sandy hopping or wandering off during the tumbles, and Jerry's barks whenever the board settles.
- **Puppy Love (100x+):** any bonus (Bark, Snore or Combined) that pays 100x or more ends with a full-screen celebration: fireworks over the bistro, a giant beating heart, Jerry and Sandy racing in from both sides to boop noses, and "Puppy Love WIN!" in pink neon script with the multiple of the bet. It always plays at full length, then the result card counts up the win. Demo: `?demo=love#sandy`.
- Also carried over: autoplay, 3-step speed, bonus buy (Bark 44x, Snore 35.5x, Combined 73.5x), Mama topping up the balance when you run out, big-win cards, the paytable with line diagrams, and share (QR, text, copy).

### The math (5M simulated spins)

| | Result |
|---|---|
| RTP | about **95%** (95.1% from the bonus averages, ±0.5%) |
| Hit frequency | 36.2% |
| Tumble on a regular spin | 1 in 2.9 (1.36 tumbles on average) |
| Coins | on 1 spin in 3.0 |
| Bark Bonus | 1 in 127, average 41.4x (median 36.3x, 1 in 100 over 122x) |
| Snore Bonus | 1 in 127, average 33.4x (median 30.1x, 1 in 100 over 94x) |
| Combined Bonus | 1 in 577, average 69.4x (median 64.1x, 1 in 100 over 169x) |
| Any bonus | 1 in 57 |
| Caps | 500x per bonus and per spin |

RTP split: regular spins 23.9% (25% of everything paid), Bark 32.7%, Snore 26.5%, Combined 12.0% (bonuses 71.2%, 75%). One pay table for everything (`LINE_SCALE`). All tuning lives in [`sandy/src/math/config.ts`](sandy/src/math/config.ts).

```bash
npm run dev              # the whole app, lobby included
npm run sim:sandy        # 5M-spin Monte Carlo with bonus averages and buy prices
```

Demo mode: open the game with `?demo=jerry`, `?demo=sandy`, `?demo=both`, `?demo=love`, `?demo=tumble`, `?demo=coin` or `?demo=big` before the hash, e.g. `/?demo=both#sandy` (chain them with commas).

Layout: `sandy/src/math/` (engine, lines, config), `sandy/src/art/sandy.ts` (Sandy, coins, bowls), `sandy/src/ui/grid.ts` (the cascading reel window), `sandy/src/game.ts` (game flow). It reuses Jerry's art, sounds, RNG and UI helpers from `src/`.

# Chef Oliver 🌶️👨‍🍳 (under construction)

A 5-reel, 3-row, **243 ways** slot starring Chef Oliver, a 5-year-old chef with big energy who cooks everything spicy. Code in `oliver/`. Locked behind the dev password `spice` (see the lobby above).

**Look:** a teal-tiled kitchen with copper pans. Oliver stands at the stove stirring his pot, and the reels are the window of the red oven below. Big wins (15x+) fill the screen with fire. In all three games, shared styling (lettering, controls, gold frames, the full-screen win) is in `src/theme.css` and `src/ui/showcase.ts`.

- **Symbols:** Chef Oliver, Hot Sauce, Red Chili, Jalapeño (premium); Taco, Tomato, Onion, Garlic. The **Wild Spoon** (his wooden spoon) lands on reels 2–4.
- **Spice Bonus:** 3, 4 or 5 spice pots anywhere (about 1 spin in 40). More pots, more free spins. The player then **picks the spice level**; all three pay the same on average (about 33x bet), with very different volatility:

| Spice | Free spins (3/4/5 pots) | Wild spoons | Median bonus | 1 in 100 bonuses pays | Bonuses paying 100x+ |
|---|---|---|---|---|---|
| Mild 🌶️ | 12 / 18 / 24 | x1, lots of them | 29x | 99x+ | 1% |
| Spicy 🌶️🌶️ | 8 / 12 / 16 | x2 or x3 | 18x | 222x+ | 7% |
| Fire 🌶️🌶️🌶️ | 4 / 6 / 8 | x2 / x3 / x5 / x10 | 6x | 446x+ | 7% |

  A wild's multiplier counts as that many ways, so wilds on different reels multiply together.
- **Luck has arrived** (about 1 spin in 100): Oliver stirs the bubbling pot, peppers flying out, while the reels keep spinning; then the bonus pots land. Presentation only: it plays on 40% of the regular spins that start the bonus.
- **Spice Master:** any bonus paying 100x or more. Oliver strikes his pose in his chef coat and hat: wooden spoon raised, one foot out with the toe pointed up like a dancer.
- **Buy the bonus:** BUY starts the Spice Bonus for 34.5x the bet: one real spin that lands 3+ pots, then the player picks the spice level. Priced to return about 96%. Bought bonuses never play the pot-stirring.
- **Out of credits:** the kitchen is restocked with 1,000.
- Separate balance (`cof-` storage keys), autoplay, 3-step speed, tap to slam-stop, paytable.

### The math (10M simulated spins)

RTP **96.3%** (±0.8%), hit rate 40%. Ways pays are **14.9%** of the return and the Spice Bonus 85.1%. Bonus 1 in 40.4. Max win 5,000x. Tune in `oliver/src/math/config.ts` (`PAY_SCALE` for the ways pays, `SCATTER_CHANCE` for the bonus rate, each spice level's `wild` weight for its average); `npx tsx oliver/scripts/tune.ts 32.9` re-finds the wild weights. Re-measure with `npm run sim:oliver`.

**Demo mode:** `?demo=bonus`, `?demo=luck` (bonus with the pot-stirring), `?demo=master` (a bonus that reaches the Spice Master) or `?demo=big`, e.g. `/?demo=luck#oliver`.
