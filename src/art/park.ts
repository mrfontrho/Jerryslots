/**
 * Dog Park Daydream, late afternoon: low sun, layered hills, a picket fence and a wildflower lawn.
 * Also Jerry's doghouse roof and mailbox (they sit on the reel cabinet) and his big-win backdrop.
 */
import { CENTER, WIDE, linear, radial, rays, scatter, scene, times } from './kit';

const s = scatter(7);

const tree = (x: number, y: number, size: number, far = false) => {
  const [a, b, c] = far ? ['#4c9560', '#74b765', '#b7dc74'] : ['#2f7a3e', '#54a548', '#b5dc5e'];
  return `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-7 0Q-4-40-8-70H8Q4-40 9 0Z" fill="#6b3b22"/>
    <g fill="${a}"><circle cy="-92" r="44"/><circle cx="-34" cy="-72" r="30"/><circle cx="34" cy="-72" r="32"/></g><g fill="${b}"><circle cx="8" cy="-100" r="36"/><circle cx="36" cy="-80" r="22"/></g><circle cx="18" cy="-112" r="20" fill="${c}"/></g>`;
};
const cloud = (x: number, y: number, size: number, opacity: number, cls: string) => `<g class="cloud ${cls}"><g transform="translate(${x} ${y}) scale(${size})" opacity="${opacity}">
  <path d="M0 30Q-4 6 22 8Q32-18 60-8Q82-24 98 2Q126 0 124 30Z" fill="#fff1e4"/><path d="M6 30Q20 18 46 24Q74 12 124 30Z" fill="#f7a98c" opacity=".5"/></g></g>`;
const grass = (x: number, y: number, i: number) => {
  const k = (y - 560) / 200;
  return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k.toFixed(2)})"><path d="M0 0q-3-12-6-16M0 0q0-14 2-20M0 0q3-10 8-14" stroke="${i % 3 ? '#7cc04a' : '#c3e26a'}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
};
const flower = (x: number, y: number, fill: string) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})" fill="${fill}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-4.5" rx="2.8" ry="4.5" transform="rotate(${a})"/>`).join('')}<circle r="2.6" fill="#ffc23a"/></g>`;

export const PARK_SCENE = scene(`<defs>
  ${linear('parkSky', [[0, '#2f8fd6'], [.38, '#8fd0ee'], [.62, '#ffe0a6'], [.8, '#ffb56b']])}${linear('parkLawn', [[0, '#a8cf4a'], [.3, '#5fa836'], [1, '#17522f']])}
  ${radial('parkSun', [[0, '#fffbe0'], [.25, '#ffe48a', .9], [1, '#ffcf60', 0]], CENTER)}</defs>
  <rect ${WIDE} height="620" fill="url(#parkSky)"/><circle cx="316" cy="262" r="210" fill="url(#parkSun)"/>
  ${times(9, (i) => { const a = 2.2 + i * .3, b = a + .09; return `<path d="M316 262L${(316 + 2400 * Math.cos(a)).toFixed(0)} ${(262 + 2400 * Math.sin(a)).toFixed(0)}L${(316 + 2400 * Math.cos(b)).toFixed(0)} ${(262 + 2400 * Math.sin(b)).toFixed(0)}Z" fill="#fff6c8" opacity=".12"/>`; })}
  <path d="M-1200 330Q-400 250 0 338Q70 276 160 320T390 290Q900 250 1590 340V500H-1200Z" fill="#8cc6a4"/>
  <path d="M-1200 360Q-300 330 0 372Q110 312 220 358T390 336Q900 310 1590 380V520H-1200Z" fill="#69ad6c"/>
  ${tree(330, 380, .6, true)}${tree(30, 404, 1.15)}${tree(364, 398, 1.25)}${[-460, -250, -120, 520, 680, 860].map((x, i) => tree(x, 404, 1 + (i % 3) * .2)).join('')}
  <pattern id="parkFence" width="28" height="60" patternUnits="userSpaceOnUse" y="376"><path d="M2 60V10L12 0L22 10V60Z" fill="#fff7ea"/><path d="M14 2L22 10V60H15Z" fill="#dcb99a"/><path d="M0 18h28v8H0z" fill="#f1dcc4"/><path d="M0 40h28v8H0z" fill="#e2c3a4"/></pattern>
  <rect ${WIDE} y="376" height="60" fill="url(#parkFence)"/>
  <path d="M-1200 440Q-400 420 0 432Q200 404 390 432Q900 420 1590 440V844H-1200Z" fill="url(#parkLawn)"/><path d="M-1200 660Q-300 600 0 640Q180 600 390 660Q900 620 1590 660V844H-1200Z" fill="#1d5c33" opacity=".55"/>
  ${times(110, (i) => grass(s.range(-160, 550), s.range(612, 844), i))}${times(22, (i) => flower((i % 2 ? s.range(-190, 34) : s.range(356, 580)), s.range(622, 740), i % 2 ? '#fff' : '#ffd7e4'))}`)
  + scene(`${cloud(-30, 96, 1.05, .95, 'c1')}${cloud(252, 64, .9, .8, 'c2')}${cloud(120, 170, .6, .6, 'c3')}${cloud(-420, 120, 1.1, .8, 'c2')}${cloud(620, 110, 1.2, .8, 'c1')}`, 'clouds');

/* ---------------- on the cabinet ---------------- */

/** The doghouse roof (stretched across the top of the reels). */
export const DOGHOUSE_ROOF = `<svg viewBox="0 0 390 104" preserveAspectRatio="none" aria-hidden="true"><defs>${linear('roofRed', [[0, '#ff7b5c'], [1, '#b01d1c']])}</defs>
  <path d="M195 12L388 90V104H2V90Z" fill="#5d1210"/><path d="M195 2L390 80V98H0V80Z" fill="url(#roofRed)"/>
  <g stroke="#7e1212" stroke-width="2.5" fill="none" opacity=".5">${times(4, (k) => {
    const y = 26 + k * 19, half = (y - 2) * 2.43;
    return times(Math.ceil(half / 14), (i) => { const x = 195 - half + i * 28 + (k % 2 ? 14 : 0); return x < 181 + half ? `<path d="M${x.toFixed(0)} ${y}q14 13 28 0"/>` : ''; });
  })}</g><path d="M195 2L0 80" stroke="#ffb59b" stroke-width="5"/><path d="M195 2L390 80" stroke="#ff9a7e" stroke-width="4"/></svg>`;

const envelope = (paper = '#fff8ea') => `<rect x="-26" y="-17" width="52" height="34" rx="3" fill="${paper}"/><path d="M-26-16L0 5L26-16" fill="none" stroke="#c9ab86" stroke-width="2"/><path d="M-26 17L-5 1M26 17L5 1" stroke="#dcc4a4" stroke-width="1.5"/><rect x="9" y="5" width="13" height="8" fill="#e2311f"/>`;

/** Jerry's mailbox, stuffed with bills. */
export const MAILBOX = `<svg viewBox="-14 -34 108 170" aria-hidden="true"><defs>${linear('mbBlue', [[0, '#7fc4f2'], [.5, '#2f7fc8'], [1, '#174a86']])}</defs>
  <rect x="34" y="44" width="11" height="92" fill="#8d4c21"/><rect x="34" y="44" width="4" height="92" fill="#b9713a"/>
  <g transform="translate(14 -4) rotate(-20)">${envelope()}</g><g transform="translate(48 -8) rotate(14)">${envelope('#ffe9e2')}</g>
  <path d="M8 10H62Q78 10 78 30V54H8Z" fill="url(#mbBlue)"/><path d="M8 54V28Q8 8 26 8T44 28V54Z" fill="#123a68"/><path d="M12 54V30Q12 12 26 12T40 30V54Z" fill="#0a2442"/>
  <g transform="translate(26 42) rotate(-8) scale(.62)">${envelope()}</g><path d="M52 14H64Q74 16 74 28" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
  <path d="M66-10h5v34h-5z" fill="#b01d1c"/><path d="M66-10h20v14H66z" fill="#e2311f"/></svg>`;

/* ---------------- the big win ---------------- */

const w = scatter(23);
const bill = (x: number, y: number) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${w.range(-60, 60).toFixed(0)}) scale(${w.range(.6, 1.2).toFixed(2)})"><rect x="-34" y="-17" width="68" height="34" rx="4" fill="#4fb56a"/><rect x="-30" y="-13" width="60" height="26" rx="2" fill="none" stroke="#d9f7d6" stroke-width="2"/><circle r="10" fill="#d9f7d6"/><text y="6" text-anchor="middle" font-family="'Lilita One', Fredoka, sans-serif" font-size="17" fill="#237a3f">$</text></g>`;

export const PAID_SCENE = scene(`<defs>${radial('paidGlow', [[0, '#fff6bf'], [.35, '#ffc845'], [.8, '#e8641f'], [1, '#a32a14']], CENTER)}</defs>
  <rect ${WIDE} height="844" fill="#a32a14"/><circle cx="195" cy="464" r="760" fill="url(#paidGlow)"/>${rays(195, 470, '#fff4c0', .28)}
  ${times(26, (i) => bill(w.range(-160, 550), i % 3 ? w.range(20, 360) : w.range(560, 820)))}`);

/** A heap of gold coins with two bills stamped PAID on top (viewBox 0 0 390 332). */
export const COIN_PILE = (() => {
  const coins: [number, string][] = [];
  for (let i = 0; i < 230; i++) {
    const t = w.next(), top = 96 + Math.pow(Math.abs(t - .5) * 2, 2) * 80, y = top + w.next() * (336 - top);
    coins.push([y, `<g transform="translate(${(t * 400 - 5).toFixed(0)} ${y.toFixed(0)})"><ellipse cy="5" rx="19" ry="10" fill="#8f5208"/><ellipse rx="19" ry="10" fill="url(#pileGold)"/><ellipse rx="12" ry="6" fill="none" stroke="#a9660d" stroke-width="1.5"/></g>`]);
  }
  coins.sort((a, b) => a[0] - b[0]);
  const paid = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(1.7)">${envelope()}<g transform="rotate(-10)"><rect x="-19" y="-9" width="38" height="18" rx="3" fill="#fff8ea" stroke="#1f8a45" stroke-width="2.5"/><text y="5.5" text-anchor="middle" font-family="'Lilita One', Fredoka, sans-serif" font-size="15" fill="#1f8a45">PAID</text></g></g>`;
  return `<svg viewBox="0 70 390 262" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>${linear('pileGold', [[0, '#fff3b8'], [.45, '#f7bf3a'], [1, '#a9660d']])}</defs>
    <path d="M-10 340Q20 130 110 114T290 110Q380 120 400 340Z" fill="#a9660d"/>${coins.map((c) => c[1]).join('')}${paid(70, 130, -14)}${paid(318, 136, 16)}</svg>`;
})();
