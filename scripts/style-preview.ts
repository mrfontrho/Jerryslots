/**
 * Builds the five-theme style preview page (Pixar-style Jerry, Mama and key symbols).
 * Run: npx tsx scripts/style-preview.ts docs/style-options.html
 */
import { writeFileSync } from 'node:fs';
import * as P from '../src/art/pixar';

interface Theme {
  id: string; name: string; tag: string; font: string; fontCss: string;
  rim: string; scene: string; sceneSvg: string;
  frame: string; frameEdge: string; window: string; cellLine: string;
  tiles: [string, string, string, string]; // jerry, mama, vest, ooh tile backgrounds
  logoMain: string; logoShadow: string; bill: string; billShadow: string;
  spin: string; spinShadow: string; pill: string; pillText: string;
  chips: string[]; notes: string;
}

const T: Theme[] = [
  {
    id: 'backyard', name: 'Golden Hour Backyard', tag: 'Warm sunset glow over the yard, a painted wood cabinet and soft golden light on Jerry.',
    font: 'Baloo 2', fontCss: "'Baloo 2', sans-serif", rim: '#ffe2a6',
    scene: 'linear-gradient(180deg, #ffd27a 0%, #ff9b6a 42%, #ff6f8e 78%, #c85aa8 100%)',
    sceneSvg: `<circle cx="300" cy="120" r="70" fill="#fff3b8" opacity=".85"/><circle cx="300" cy="120" r="110" fill="#fff3b8" opacity=".25"/>
      <path d="M0 470 Q100 440 200 470 T400 460 V640 H0Z" fill="#6fb24a"/><path d="M0 500 Q120 480 240 500 T400 495 V640 H0Z" fill="#4f9636"/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 36 + 6} 470 v-70 l12 -14 l12 14 v70Z" fill="#fff6ea" stroke="#e7cdb0" stroke-width="2"/>`).join('')}
      <rect x="0" y="430" width="400" height="10" fill="#fff6ea"/>`,
    frame: 'linear-gradient(160deg, #c47a3a, #8a4d1f 60%, #6a3814)', frameEdge: '#ffd36b', window: '#fff7ea', cellLine: '#f0dcc0',
    tiles: ['radial-gradient(circle at 40% 30%, #fff1c9, #ffc96a)', 'radial-gradient(circle at 40% 30%, #fff0f5, #ffb3c9)', 'radial-gradient(circle at 40% 30%, #ffe8de, #ff9c84)', 'radial-gradient(circle at 40% 30%, #f6edff, #d5b3ff)'],
    logoMain: '#fff4c2', logoShadow: '#c2560f', bill: '#4cc86b', billShadow: '#1f7a3c',
    spin: 'radial-gradient(circle at 38% 30%, #b9ff9a, #4cc86b 55%, #22853f)', spinShadow: '#16602c', pill: 'rgba(90,40,10,.55)', pillText: '#fff4dc',
    chips: ['#ffd27a', '#ff6f8e', '#8a4d1f', '#4cc86b', '#fff7ea'], notes: 'Font: Baloo 2 · Feels: warm, friendly, family movie',
  },
  {
    id: 'park', name: 'Dog Park Daydream', tag: 'Bright blue sky, puffy clouds and rolling green hills, framed by a candy-red playground cabinet.',
    font: 'Fredoka', fontCss: "'Fredoka', sans-serif", rim: '#ffffff',
    scene: 'linear-gradient(180deg, #5cc2ff 0%, #9edcff 55%, #d6f3ff 100%)',
    sceneSvg: `<g fill="#fff" opacity=".95"><ellipse cx="80" cy="110" rx="50" ry="24"/><ellipse cx="115" cy="98" rx="36" ry="26"/><ellipse cx="300" cy="70" rx="44" ry="20"/><ellipse cx="330" cy="62" rx="30" ry="22"/></g>
      <path d="M0 450 Q100 400 210 440 T400 420 V640 H0Z" fill="#8fe06a"/><path d="M0 490 Q140 450 260 485 T400 470 V640 H0Z" fill="#5cc23f"/>
      <g><rect x="40" y="380" width="10" height="70" fill="#8a5a2b"/><circle cx="45" cy="370" r="34" fill="#3fa63a"/><circle cx="30" cy="388" r="22" fill="#4fbf47"/>
      <rect x="352" y="372" width="10" height="70" fill="#8a5a2b"/><circle cx="357" cy="360" r="30" fill="#3fa63a"/></g>`,
    frame: 'linear-gradient(160deg, #ff6b6b, #e8343f 60%, #b81e2a)', frameEdge: '#ffd23a', window: '#ffffff', cellLine: '#e6eef7',
    tiles: ['radial-gradient(circle at 40% 30%, #fff6c8, #ffd25a)', 'radial-gradient(circle at 40% 30%, #ffeef6, #ff9fc4)', 'radial-gradient(circle at 40% 30%, #ffe9e3, #ff8e7a)', 'radial-gradient(circle at 40% 30%, #eef3ff, #a9c1ff)'],
    logoMain: '#ffd23a', logoShadow: '#c8560a', bill: '#3fc06a', billShadow: '#1b7a3c',
    spin: 'radial-gradient(circle at 38% 30%, #9ae4ff, #2f9bf0 55%, #155fb0)', spinShadow: '#0e4482', pill: 'rgba(10,60,120,.45)', pillText: '#ffffff',
    chips: ['#5cc2ff', '#8fe06a', '#e8343f', '#ffd23a', '#ffffff'], notes: 'Font: Fredoka · Feels: sunny, playful, outdoors',
  },
  {
    id: 'livingroom', name: 'Cozy Living Room', tag: 'Jerry at home: lamp light, the leather couch and window blinds from your photos, in a studded leather cabinet.',
    font: 'Lilita One', fontCss: "'Lilita One', sans-serif", rim: '#ffd18a',
    scene: 'linear-gradient(180deg, #f2d4a4 0%, #e3b77f 60%, #a86b3c 100%)',
    sceneSvg: `<rect x="230" y="40" width="150" height="190" rx="6" fill="#fffaf0" stroke="#fff" stroke-width="8"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="236" y="${48 + i * 15}" width="138" height="8" rx="3" fill="#f3e6cf"/>`).join('')}
      <circle cx="70" cy="140" r="120" fill="#fff1b8" opacity=".35"/><path d="M45 120 L95 120 L82 70 L58 70Z" fill="#fff4cf"/><rect x="66" y="120" width="8" height="120" fill="#6b4a2a"/>
      <path d="M-10 420 Q-10 360 40 360 L360 360 Q410 360 410 420 L410 520 L-10 520Z" fill="#4a2c22"/><rect x="20" y="330" width="360" height="60" rx="30" fill="#5a352a"/>
      <rect x="0" y="520" width="400" height="120" fill="#8a5530"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 50}" y="520" width="2" height="120" fill="#6a3d20"/>`).join('')}`,
    frame: 'linear-gradient(160deg, #8a4e2e, #5e3220 60%, #3e1f12)', frameEdge: '#e8b860', window: '#fff3e2', cellLine: '#efdcc2',
    tiles: ['radial-gradient(circle at 40% 30%, #fff0d0, #f5c27a)', 'radial-gradient(circle at 40% 30%, #ffeef3, #f4a9c0)', 'radial-gradient(circle at 40% 30%, #ffe6dc, #f08f78)', 'radial-gradient(circle at 40% 30%, #f3ebff, #c9b0ef)'],
    logoMain: '#ffe9b8', logoShadow: '#7a3d14', bill: '#5ab86e', billShadow: '#2a6b3a',
    spin: 'radial-gradient(circle at 38% 30%, #ffe08a, #e8a43a 55%, #a8661a)', spinShadow: '#6b3d0c', pill: 'rgba(60,25,10,.6)', pillText: '#ffe9c8',
    chips: ['#f2d4a4', '#5e3220', '#e8b860', '#ff8fa6', '#fff3e2'], notes: 'Font: Lilita One · Feels: homey, personal, warm',
  },
  {
    id: 'candy', name: 'Sweetheart Candy Shop', tag: 'Pastel pink and mint, sprinkles everywhere and a candy-cane cabinet. The Ooh La La heart’s world.',
    font: 'Chewy', fontCss: "'Chewy', sans-serif", rim: '#fff0f7',
    scene: 'linear-gradient(180deg, #ffc6dd 0%, #ffe0ee 50%, #c9f6e6 100%)',
    sceneSvg: `${Array.from({ length: 70 }, (_, i) => { const x = (i * 97) % 400, y = (i * 53) % 620, c = ['#ff6fa5', '#7fd8ff', '#ffd23a', '#8ce99a', '#b98cff'][i % 5]; return `<rect x="${x}" y="${y}" width="12" height="4" rx="2" fill="${c}" transform="rotate(${(i * 37) % 180} ${x} ${y})" opacity=".8"/>`; }).join('')}
      <g opacity=".9"><circle cx="60" cy="560" r="44" fill="#fff" stroke="#ff8fbf" stroke-width="8"/><path d="M60 516 v88 M16 560 h88" stroke="#ff8fbf" stroke-width="8"/>
      <rect x="320" y="470" width="14" height="140" fill="#fff"/><circle cx="327" cy="460" r="40" fill="#ff7fb5"/><path d="M297 445 q30 30 60 0" stroke="#fff" stroke-width="6" fill="none"/></g>`,
    frame: 'repeating-linear-gradient(135deg, #ff6fa5 0 14px, #fff 14px 28px)', frameEdge: '#ff3d8a', window: '#fff6fb', cellLine: '#ffe0ee',
    tiles: ['radial-gradient(circle at 40% 30%, #fff6d6, #ffd98a)', 'radial-gradient(circle at 40% 30%, #fff0f6, #ffaed0)', 'radial-gradient(circle at 40% 30%, #ffece6, #ff9e90)', 'radial-gradient(circle at 40% 30%, #eefcff, #9fe6f5)'],
    logoMain: '#ff3d8a', logoShadow: '#8a1a4a', bill: '#3ccf8e', billShadow: '#178a58',
    spin: 'radial-gradient(circle at 38% 30%, #ffd1e6, #ff5fa0 55%, #c42a6a)', spinShadow: '#8a1a4a', pill: 'rgba(255,255,255,.75)', pillText: '#c42a6a',
    chips: ['#ffc6dd', '#c9f6e6', '#ff3d8a', '#7fd8ff', '#ffd23a'], notes: 'Font: Chewy · Feels: sweet, bubbly, lighthearted',
  },
  {
    id: 'neon', name: 'Neon Diner Night', tag: 'A retro diner after dark: glowing neon, chrome trim and a checkerboard floor. The foodie bonus feels at home here.',
    font: 'Righteous', fontCss: "'Righteous', sans-serif", rim: '#7ff5ff',
    scene: 'linear-gradient(180deg, #2c1a6b 0%, #3f1d6e 50%, #1a1240 100%)',
    sceneSvg: `<g fill="#fff" opacity=".8">${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 131) % 400}" cy="${(i * 71) % 260}" r="${i % 3 ? 1.2 : 2}"/>`).join('')}</g>
      <rect x="12" y="186" width="96" height="40" rx="20" fill="none" stroke="#ff4fd8" stroke-width="5" opacity=".95"/><text x="60" y="214" text-anchor="middle" font-size="22" fill="#ffd1f6" font-family="Righteous" stroke="#ff4fd8" stroke-width="1">EATS</text>
      <rect x="290" y="420" width="100" height="40" rx="10" fill="none" stroke="#3ff5ff" stroke-width="4"/><text x="340" y="447" text-anchor="middle" font-size="17" fill="#c8fdff" font-family="Righteous">OPEN 24/7</text>
      ${Array.from({ length: 40 }, (_, i) => `<rect x="${(i % 8) * 50}" y="${500 + Math.floor(i / 8) * 28}" width="50" height="28" fill="${(i + Math.floor(i / 8)) % 2 ? '#f2f2f2' : '#1b1b2e'}"/>`).join('')}`,
    frame: 'linear-gradient(160deg, #f4f6fb, #9aa3b8 45%, #e8ecf4 60%, #6b7388)', frameEdge: '#ff4fd8', window: '#191540', cellLine: '#2c2760',
    tiles: ['radial-gradient(circle at 40% 30%, #4a3a10, #2a1e06)', 'radial-gradient(circle at 40% 30%, #4a1838, #2a0a20)', 'radial-gradient(circle at 40% 30%, #4a1a16, #2a0808)', 'radial-gradient(circle at 40% 30%, #2a2050, #150f30)'],
    logoMain: '#ffe14f', logoShadow: '#ff4fd8', bill: '#3ff5a8', billShadow: '#0f8a5a',
    spin: 'radial-gradient(circle at 38% 30%, #b6fbff, #2fd6f0 55%, #0f7f9a)', spinShadow: '#08485a', pill: '#1b1640', pillText: '#c8fdff',
    chips: ['#2c1a6b', '#ff4fd8', '#3ff5ff', '#ffe14f', '#f4f6fb'], notes: 'Font: Righteous · Feels: retro, glowing, a little flashy',
  },
];

const cells = (t: Theme) => {
  const tile = (bg: string, art: string, extra = '') => `<div class="c" style="background:${bg}">${art}${extra}</div>`;
  const plain = (art: string, extra = '') => `<div class="c">${art}${extra}</div>`;
  const val = (v: string) => `<span class="val">${v}</span>`;
  return [
    plain(P.wildJerry()), tile(t.tiles[0], P.jerryBust('worried')), tile(t.tiles[1], P.mama3D()), tile(t.tiles[2], P.vest3D()), tile(t.tiles[3], P.ooh3D()),
    plain(P.paw3D()), plain(P.plate3D(), val('3.00')), plain(P.bone3D()), plain(P.ball3D()), plain(P.bowl3D()),
  ].join('');
};

const card = (t: Theme, i: number) => `
<section class="opt" id="${t.id}" style="--rim:${t.rim};--font-display:${t.fontCss};--frame:${t.frame};--edge:${t.frameEdge};--win:${t.window};--line:${t.cellLine};--logo:${t.logoMain};--logo-sh:${t.logoShadow};--bill:${t.bill};--bill-sh:${t.billShadow};--spin:${t.spin};--spin-sh:${t.spinShadow};--pill:${t.pill};--pill-text:${t.pillText}">
  <header><span class="num">${i + 1}</span><div><h2>${t.name}</h2><p>${t.tag}</p></div></header>
  <div class="phone" style="background:${t.scene}">
    <svg class="scene" viewBox="0 0 400 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${t.sceneSvg}</svg>
    <div class="logo"><span class="l1">JERRY</span><span class="l2">HAS <b>BILLS</b></span></div>
    <div class="heroes"><div class="hero-jerry">${P.jerrySitting('happy')}</div><div class="hero-mama">${P.mama3D()}</div></div>
    <div class="frame"><div class="win">${cells(t)}</div></div>
    <div class="ctrl"><div class="pill"><small>BALANCE</small>1,000.00</div><div class="spin">SPIN</div><div class="pill"><small>BET</small>1.00</div></div>
  </div>
  <footer><div class="chips">${t.chips.map((c) => `<i style="background:${c}"></i>`).join('')}</div><p>${t.notes}</p></footer>
</section>`;

const html = `<title>Jerry Style Options</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Chewy&family=Fredoka:wght@500;600;700&family=Lilita+One&family=Righteous&display=swap" rel="stylesheet">
<style>
/* Layout: a gallery of five phone-sized mock-ups, each fully styled in its own theme. */
:root { --bg: #14121c; --surface: #1f1b2b; --edge-ui: #34304a; --fg: #f6f1ff; --muted: #b8b0cc; --accent: #ffcf3f; color-scheme: dark; }
body { background: var(--bg); color: var(--fg); font-family: 'Fredoka', system-ui, sans-serif; margin: 0; }
.wrap { max-width: 1240px; margin: 0 auto; padding-block: 28px 48px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
.intro h1 { font-size: clamp(28px, 5vw, 42px); margin: 0 0 6px; color: var(--accent); text-wrap: balance; }
.intro p { color: var(--muted); max-width: 64ch; margin: 0 0 22px; line-height: 1.45; font-size: 16px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 22px; }
.opt { background: var(--surface); border: 2px solid var(--edge-ui); border-radius: 22px; padding: 14px; display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.opt header { display: flex; gap: 12px; align-items: flex-start; }
.num { flex: none; width: 40px; height: 40px; border-radius: 50%; background: var(--accent); color: #2a1a00; font-weight: 700; font-size: 22px; display: grid; place-items: center; }
.opt h2 { margin: 0; font-size: 21px; font-family: var(--font-display); letter-spacing: .3px; }
.opt header p { margin: 4px 0 0; color: var(--muted); font-size: 14px; line-height: 1.35; }
.phone { position: relative; aspect-ratio: 400 / 640; max-width: 100%; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column; align-items: center; padding: 4% 4% 5%; gap: 2.5%; font-family: var(--font-display); }
.scene { position: absolute; inset: 0; width: 100%; height: 100%; }
.logo { position: relative; text-align: center; line-height: .9; }
.logo .l1 { display: block; margin-bottom: 3px; font-size: clamp(12px, 3.2vw, 16px); letter-spacing: 4px; color: var(--logo); opacity: .9; text-shadow: 0 2px 0 var(--logo-sh); }
.logo .l2 { font-size: clamp(26px, 7vw, 36px); color: var(--logo); text-shadow: 0 3px 0 var(--logo-sh), 0 6px 14px rgba(0,0,0,.35); }
.logo b { display: inline-block; background: var(--bill); color: #fff; padding: 0 8px; border-radius: 8px; transform: rotate(-4deg); box-shadow: 0 4px 0 var(--bill-sh); text-shadow: 0 2px 0 var(--bill-sh); font-weight: inherit; }
.heroes { position: relative; display: flex; align-items: flex-end; justify-content: center; gap: 2%; width: 100%; height: 27%; }
.heroes svg { width: 100%; height: 100%; overflow: visible; }
.hero-jerry { width: 40%; height: 118%; margin-bottom: -4%; filter: drop-shadow(0 8px 10px rgba(0,0,0,.3)); }
.hero-mama { width: 28%; height: 72%; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 40% 30%, #fff0f6, #ffb8cf); border: 4px solid #fff; box-shadow: 0 6px 12px rgba(0,0,0,.3); }
.frame { position: relative; width: 100%; padding: 2.4%; border-radius: 18px; background: var(--frame); box-shadow: inset 0 0 0 3px var(--edge), 0 8px 0 rgba(0,0,0,.25), 0 12px 22px rgba(0,0,0,.35); }
.win { display: grid; grid-template-columns: repeat(5, 1fr); background: var(--win); border-radius: 12px; overflow: hidden; position: relative; }
.win::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(rgba(0,0,0,.22), rgba(0,0,0,0) 18%, rgba(255,255,255,.06) 50%, rgba(0,0,0,0) 82%, rgba(0,0,0,.22)); }
.c { position: relative; aspect-ratio: 1; padding: 6%; border-right: 1px solid var(--line); border-bottom: 1px solid var(--line); border-radius: 0; }
.c svg { width: 100%; height: 100%; display: block; }
.c[style] { border-radius: 12px; margin: 3%; padding: 4%; box-shadow: inset 0 -4px 0 rgba(0,0,0,.12), 0 2px 4px rgba(0,0,0,.15); }
.val { position: absolute; left: 50%; bottom: 6%; transform: translateX(-50%); background: #3ec06a; color: #fff; font-size: clamp(9px, 2.4vw, 12px); padding: 1px 5px; border-radius: 6px; box-shadow: 0 2px 0 #1f7a3c; font-family: 'Fredoka', sans-serif; font-weight: 700; }
.ctrl { position: relative; display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: auto; }
.pill { background: var(--pill); color: var(--pill-text); border-radius: 14px; padding: 5px 12px; font-size: clamp(13px, 3.4vw, 16px); text-align: center; min-width: 30%; }
.pill small { display: block; font-size: 10px; letter-spacing: 2px; opacity: .8; }
.spin { width: 23%; aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; color: #fff; font-size: clamp(14px, 3.6vw, 18px); background: var(--spin); box-shadow: 0 6px 0 var(--spin-sh), inset 0 0 0 4px rgba(255,255,255,.5); text-shadow: 0 2px 0 var(--spin-sh); }
footer { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.chips { display: flex; gap: 4px; }
.chips i { width: 22px; height: 22px; border-radius: 6px; border: 2px solid rgba(255,255,255,.25); display: block; }
footer p { margin: 0; color: var(--muted); font-size: 13px; }
#neon .c:not([style]) { filter: drop-shadow(0 0 4px rgba(127,245,255,.25)); }
#neon .c[style] { box-shadow: inset 0 0 0 2px #ff4fd8, 0 0 10px rgba(255,79,216,.5); }
#neon .frame { box-shadow: inset 0 0 0 3px var(--edge), 0 0 18px rgba(255,79,216,.7), 0 12px 22px rgba(0,0,0,.45); }
#candy .frame { box-shadow: inset 0 0 0 4px var(--edge), 0 8px 0 #c42a6a, 0 12px 22px rgba(0,0,0,.25); }
@media (prefers-reduced-motion: no-preference) { .hero-jerry { animation: bob 2.8s ease-in-out infinite; } }
@keyframes bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-5px) } }
</style>
${P.PX_DEFS}
<div class="wrap">
  <div class="intro">
    <h1>Pick Jerry’s look</h1>
    <p>Jerry is redrawn from scratch as a whole dog: a three-quarter view with his domed head, folded rose ears, black-masked snout, vest and curly tail. All five themes share the new Pixar-style art (soft shading, big glossy eyes, rim lighting in each theme’s colour). Each mock-up shows Jerry, Mama, the wild, the vest, the Ooh La La heart, the paw scatter, a food plate and the everyday symbols. Tell me the number you like, or mix and match (for example, “the park’s cabinet with the diner’s font”).</p>
  </div>
  <div class="grid">${T.map(card).join('')}</div>
</div>`;

writeFileSync(process.argv[2], html);
