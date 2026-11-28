/**
 * Builds the symbol options page: every symbol in the game (numbered) plus lettered
 * design options for the main symbols, so a look can be picked per symbol.
 * Run: npx tsx scripts/symbol-options.ts docs/symbol-options.html
 */
import { writeFileSync } from 'node:fs';
import * as A from '../src/art/art';
import * as P from '../src/art/pixar';

const strip = (s: string) => s.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const box = (inner: string, vb = '0 0 200 200') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

interface Item { n: number; name: string; art: string; status: 'new' | 'old'; note: string; tile?: string }
const val = (v: string) => `<span class="val">${v}</span>`;

const catalog: { group: string; items: Item[] }[] = [
  {
    group: 'Base game reels',
    items: [
      { n: 1, name: 'Wild Jerry', art: P.wildOptA(), status: 'new', note: 'Only in features (Lucky Run, Doggy Park, Heart Link), never on regular spins; substitutes for everything except paws and plates' },
      { n: 2, name: 'Jerry', art: P.jerryOptA(), status: 'new', note: 'Top-paying symbol', tile: 'jerry' },
      { n: 3, name: 'Mama', art: P.mamaOptA(), status: 'new', note: 'Second-highest symbol', tile: 'mama' },
      { n: 4, name: 'Red Vest', art: P.vest3D(), status: 'new', note: 'Premium symbol', tile: 'vest' },
      { n: 5, name: 'Ooh La La heart', art: P.ooh3D(), status: 'new', note: 'Premium symbol', tile: 'ooh' },
      { n: 6, name: 'Bone', art: P.bone3D(), status: 'new', note: 'Low symbol' },
      { n: 7, name: 'Tennis Ball', art: P.ball3D(), status: 'new', note: 'Low symbol' },
      { n: 8, name: 'Food Bowl', art: P.bowl3D(), status: 'new', note: 'Low symbol' },
      { n: 9, name: 'Leash', art: A.leashSymbol(), status: 'old', note: 'Low symbol' },
      { n: 10, name: 'Hippo Toy', art: P.hippo3D(), status: 'new', note: 'Low symbol: Jerry\u2019s stuffed hippo (replaces the fire hydrant)' },
      { n: 11, name: 'Paw scatter', art: P.paw3D(), status: 'new', note: '3+ trigger the Doggy Park' },
      { n: 12, name: 'Food plate', art: P.plate3D() + val('3.00'), status: 'new', note: 'Reels 2–4 only. Shows a value; the dish changes with it (burrito, pizza, ice cream, Alfredo pasta, filet mignon). Becomes a heart when Heart Link starts' },
      { n: 23, name: 'Jerry Bonus', art: P.jerryBonus3D(), status: 'new', note: 'Reel 1 only. With a Mama Bonus, starts Heart Link' },
      { n: 24, name: 'Mama Bonus', art: P.mamaBonus3D(), status: 'new', note: 'Reel 5 only. With a Jerry Bonus, starts Heart Link and counts as Mama\u2019s first visit' },
    ],
  },
  {
    group: 'Doggy Park bonus',
    items: [
      { n: 13, name: 'Roaming Jerry', art: P.wildOptA(), status: 'new', note: 'The wild who roams the dog park reels; every Jerry that lands there is wild too' },
      { n: 14, name: 'Park wild', art: box(strip(P.wildOptA()) + strip(P.pawPrintsOverlay())), status: 'new', note: 'Sticky wild with paw prints, left on every square Jerry roams from' },
      { n: 15, name: 'Park scenery', art: box(`<g transform="scale(.5)">${strip(P.parkDecor3D(0))}</g><g transform="translate(100 0) scale(.5)">${strip(P.parkDecor3D(1))}</g><g transform="translate(0 100) scale(.5)">${strip(P.parkDecor3D(2))}</g><g transform="translate(100 100) scale(.5)">${strip(P.parkDecor3D(3))}</g>`), status: 'new', note: 'Bush, tulips, daisies, tree: scenery on the park reels, pays nothing' },
    ],
  },
  {
    group: 'Heart Link',
    items: [
      { n: 16, name: 'Tall Jerry wild', art: `<div class="tall">${A.jerryTall()}</div>`, status: 'old', note: 'Fills all of reel 1 for the whole bonus' },
      { n: 17, name: 'Heart with value', art: P.ooh3D(true) + val('2.00'), status: 'new', note: 'Lands on reels 2–4; joined hearts pay their value' },
      { n: 18, name: 'Mama multiplier', art: `<div class="tall">${P.mamaTallPx(5)}</div>`, status: 'new', note: 'Lands on reel 5 (first with the Mama Bonus), expands and multiplies every heart by x2, x3, x5 or x10' },
    ],
  },
  {
    group: 'Characters and animations (not reel symbols)',
    items: [
      { n: 19, name: 'Running Jerry', art: A.jerryRunning(), status: 'old', note: 'Lucky Run dash and victory laps' },
      { n: 20, name: 'Dog-park pack', art: A.dogRunning(A.BREEDS[0]), status: 'old', note: 'Seven breeds that chase Jerry in the Lucky Run' },
      { n: 21, name: '"Jers!" peek', art: A.jerryPeek(), status: 'old', note: 'Jerry pops up and tilts his head when Mama calls' },
      { n: 22, name: 'Mascot and app icon', art: P.jerrySitting('joy'), status: 'new', note: 'Jerry above the reels, in pop-ups and on your home screen' },
    ],
  },
];

const options: { n: number; name: string; opts: [string, string, string][] }[] = [
  { n: 2, name: 'Jerry', opts: [['A', 'Big grin', P.jerryOptA()], ['B', 'Head tilt', P.jerryOptB()], ['C', 'Has bills (dollar in mouth)', P.jerryOptC()], ['D', 'Cool Jerry (gold aviators)', P.jerryOptD()]] },
  { n: 1, name: 'Wild Jerry', opts: [['A', 'Grin + WILD banner', P.wildOptA()], ['B', 'Shades on a gold burst', P.wildOptB()], ['C', 'Sitting in a starburst', P.wildOptC()]] },
  { n: 3, name: 'Mama', opts: [['A', 'Portrait', P.mamaOptA()], ['B', 'Cheek to cheek with Jerry', P.mamaOptB()], ['C', 'Aviators on', P.mamaOptC()]] },
  { n: 4, name: 'Red Vest', opts: [['A', 'Front view', P.vestOptA()], ['B', 'On a little hanger', P.vestOptB()], ['C', 'With a JERRY name tag', P.vestOptC()]] },
  { n: 5, name: 'Ooh La La heart', opts: [['A', 'Plush heart', P.oohOptA()], ['B', 'Cute face', P.oohOptB()], ['C', 'Sparkles and a bow', P.oohOptC()]] },
  { n: 11, name: 'Paw scatter', opts: [['A', 'Gold paw coin', P.pawOptA()], ['B', 'Paw on a dollar bill', P.pawOptB()], ['C', 'Paw starburst', P.pawOptC()]] },
  { n: 12, name: 'Food plate', opts: [['A', 'Burger plate', P.plateOptA() + val('3.00')], ['B', 'Silver cloche reveal', P.plateOptB() + val('3.00')]] },
];

const tileBg: Record<string, string> = {
  jerry: 'radial-gradient(circle at 40% 30%, #fff3d0, #ffcf6e)', mama: 'radial-gradient(circle at 40% 30%, #fff0f5, #ffb3c9)',
  vest: 'radial-gradient(circle at 40% 30%, #ffece4, #ff9f87)', ooh: 'radial-gradient(circle at 40% 30%, #f7f0ff, #d7b8ff)',
};

const html = `<title>Jerry Symbol Options</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap" rel="stylesheet">
<style>
/* Layout: a numbered catalog of every symbol, then rows of lettered options per symbol. */
:root { --bg: #fff7ec; --surface: #ffffff; --edge: #f0dcc0; --fg: #3a2a1c; --muted: #8a6f58; --accent: #e8590c; --chip-new: #2f9e5a; --chip-old: #b07a2a; --tile: #fffaf2; color-scheme: light; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #1d1712; --surface: #2a221b; --edge: #463829; --fg: #f8efe4; --muted: #c9b39a; --accent: #ff9a52; --chip-new: #58c985; --chip-old: #e0aa58; --tile: #fffaf2; color-scheme: dark; } }
:root[data-theme="dark"] { --bg: #1d1712; --surface: #2a221b; --edge: #463829; --fg: #f8efe4; --muted: #c9b39a; --accent: #ff9a52; --chip-new: #58c985; --chip-old: #e0aa58; --tile: #fffaf2; color-scheme: dark; }
body { background: var(--bg); color: var(--fg); font-family: 'Fredoka', system-ui, sans-serif; margin: 0; }
.wrap { max-width: 1180px; margin: 0 auto; padding-block: 28px 56px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
h1 { font-size: clamp(28px, 5vw, 40px); margin: 0 0 6px; color: var(--accent); text-wrap: balance; }
h2 { font-size: 24px; margin: 36px 0 6px; text-wrap: balance; }
h3 { font-size: 15px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--muted); margin: 22px 0 10px; }
p.lede { color: var(--muted); max-width: 66ch; line-height: 1.45; margin: 0 0 8px; font-size: 16px; }
.hero { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-top: 18px; }
.cmp { background: var(--surface); border: 2px solid var(--edge); border-radius: 18px; padding: 12px; text-align: center; }
.cmp .art { height: 230px; display: grid; place-items: center; background: var(--tile); border-radius: 14px; }
.cmp svg { height: 100%; width: auto; max-width: 100%; }
.cmp b { display: block; margin-top: 8px; font-size: 17px; }
.cmp span { color: var(--muted); font-size: 13px; }
.cat { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 12px; }
.it { background: var(--surface); border: 2px solid var(--edge); border-radius: 16px; padding: 10px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.it .art { position: relative; aspect-ratio: 1; background: var(--tile); border-radius: 12px; padding: 8%; display: grid; place-items: center; }
.it .art svg { width: 100%; height: 100%; display: block; }
.it .art .tall { height: 100%; width: 34%; } .it .art .tall svg { height: 100%; }
.it .top { display: flex; align-items: center; gap: 8px; }
.n { flex: none; min-width: 30px; height: 30px; border-radius: 15px; background: var(--accent); color: #fff; font-weight: 700; display: grid; place-items: center; padding: 0 6px; font-variant-numeric: tabular-nums; }
.it b { font-size: 16px; line-height: 1.1; }
.it p { margin: 0; color: var(--muted); font-size: 12.5px; line-height: 1.3; }
.chip { align-self: flex-start; font-size: 11px; font-weight: 700; letter-spacing: .5px; padding: 2px 8px; border-radius: 10px; color: #fff; }
.chip.new { background: var(--chip-new); } .chip.old { background: var(--chip-old); }
.val { position: absolute; left: 50%; bottom: 7%; transform: translateX(-50%); background: #3ec06a; color: #fff; font-size: 12px; font-weight: 700; padding: 1px 6px; border-radius: 6px; box-shadow: 0 2px 0 #1f7a3c; }
.optrow { background: var(--surface); border: 2px solid var(--edge); border-radius: 18px; padding: 14px; margin-bottom: 14px; }
.optrow header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.optrow header b { font-size: 19px; }
.opts { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.opt { text-align: center; min-width: 0; }
.opt .art { position: relative; aspect-ratio: 1; background: var(--tile); border-radius: 14px; padding: 8%; display: grid; place-items: center; border: 2px solid transparent; }
.opt .art.t { padding: 6%; }
.opt svg { width: 100%; height: 100%; display: block; }
.letter { display: inline-grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--fg); color: var(--bg); font-weight: 700; margin-top: 8px; }
.opt small { display: block; color: var(--muted); font-size: 13px; margin-top: 2px; }
.how { background: var(--surface); border: 2px dashed var(--accent); border-radius: 16px; padding: 12px 16px; margin-top: 30px; line-height: 1.5; }
.how code { background: var(--tile); color: #3a2a1c; padding: 1px 6px; border-radius: 6px; }
</style>
${A.DEFS}${P.PX_DEFS}
<div class="wrap">
  <h1>Pick Jerry’s symbols</h1>
  <p class="lede">Jerry is happier now: cheeks pushed up into smiling eyes, eyebrows lifted and a big open grin with his tongue out. Below is every symbol in the game, numbered, then lettered options for the main ones. Green tags already have the new Pixar-style art; amber tags still use the old flat art and will be redrawn to match.</p>
  <div class="hero">
    <div class="cmp"><div class="art">${P.jerrySitting('happy')}</div><b>Before</b><span>Smiling</span></div>
    <div class="cmp"><div class="art">${P.jerrySitting('joy')}</div><b>Now: happier</b><span>Smiling eyes, lifted brows, big grin</span></div>
  </div>

  <h2>Every symbol in the game</h2>
  ${catalog.map((g) => `<h3>${g.group}</h3><div class="cat">${g.items.map((it) => `
    <div class="it"><div class="art" ${it.tile ? `style="background:${tileBg[it.tile]}"` : ''}>${it.art}</div>
      <div class="top"><span class="n">${it.n}</span><b>${it.name}</b></div>
      <span class="chip ${it.status}">${it.status === 'new' ? 'New art' : 'Old art'}</span>
      <p>${it.note}</p></div>`).join('')}</div>`).join('')}

  <h2>Options for the main symbols</h2>
  ${options.map((o) => `<div class="optrow"><header><span class="n">${o.n}</span><b>${o.name}</b></header><div class="opts">${o.opts.map(([l, label, art]) => `
    <div class="opt"><div class="art" ${o.n === 2 ? `style="background:${tileBg.jerry}"` : o.n === 4 ? `style="background:${tileBg.vest}"` : o.n === 5 ? `style="background:${tileBg.ooh}"` : ''}>${art}</div><span class="letter">${l}</span><small>${label}</small></div>`).join('')}</div></div>`).join('')}

  <div class="how"><b>How to answer:</b> give each symbol’s number and letter, like <code>2C, 1B, 3B, 4A, 5B, 11B, 12A</code>. For anything else in the list (numbers 6–22), tell me what to change, for example <code>9: make the leash pink</code> or <code>15: use bacon instead of cheese</code>.</div>
</div>`;

writeFileSync(process.argv[2] ?? 'docs/symbol-options.html', html);
