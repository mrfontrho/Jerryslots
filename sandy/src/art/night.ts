/**
 * Date night: a full moon over the city, string lights, a brick terrace and cobblestones.
 * Also the candlelit table Jerry and Sandy share, and the moonlit hill for their big wins.
 */
import { CENTER, WIDE, linear, radial, scatter, scene, times } from '../../../src/art/kit';

const s = scatter(19);

const star = (yMax: number) => `<circle cx="${s.range(-500, 890).toFixed(0)}" cy="${s.range(0, yMax).toFixed(0)}" r="${s.range(.5, 1.7).toFixed(1)}" opacity="${s.range(.4, 1).toFixed(2)}"/>`;
const building = (x: number, y: number, wide: number) => `<rect x="${x}" y="${y}" width="${wide}" height="260" fill="url(#nCity)"/>${times(12, (i) =>
  s.next() > .45 && 8 + (i % 3) * 14 + 7 < wide ? `<rect x="${x + 8 + (i % 3) * 14}" y="${y + 14 + Math.floor(i / 3) * 24}" width="7" height="11" fill="#ffd27a" opacity="${s.range(.5, .95).toFixed(2)}"/>` : '')}`;
const brick = (x: number, y: number, fill: string) => `<rect x="${x}" y="${y}" width="45" height="16" rx="2" fill="${fill}" opacity=".55"/>`;
/** One swag of string lights, 410 wide from x0. */
const lights = (x0: number) => `<path d="M${x0} 112Q${x0 + 205} 156 ${x0 + 410} 112" stroke="#1a0c1c" stroke-width="2.5" fill="none"/>${times(11, (i) => {
  const t = (i + .5) / 11, x = x0 + 410 * t, y = 112 + 88 * t * (1 - t);
  return `<circle cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" r="18" fill="url(#nBulb)"/><rect x="${(x - 2.5).toFixed(1)}" y="${y.toFixed(1)}" width="5" height="5" fill="#33203a"/><circle cx="${x.toFixed(1)}" cy="${(y + 9).toFixed(1)}" r="5.5" fill="#fff0b0"/>`;
})}`;

export const NIGHT_SCENE = scene(`<defs>
  ${linear('nSky', [[0, '#0d1140'], [.4, '#3a1f63'], [.62, '#8a3a6e'], [.75, '#d9705c']])}${radial('nMoon', [[0, '#fffdf0'], [.7, '#ffeec2'], [1, '#f3cf97']])}${radial('nHalo', [[.4, '#ffd9a0', .5], [1, '#ffd9a0', 0]], CENTER)}
  ${linear('nCity', [[0, '#33204f'], [1, '#1c1036']])}${linear('nWall', [[0, '#7a3040'], [1, '#3d1528']])}${linear('nStreet', [[0, '#4a2748'], [1, '#160a20']])}${radial('nBulb', [[0, '#ffc24a', .6], [1, '#ffc24a', 0]], CENTER)}
  <pattern id="nBricks" width="96" height="38" patternUnits="userSpaceOnUse" y="374">${brick(0, 0, '#8c3a48')}${brick(48, 0, '#6a2636')}${brick(-24, 19, '#6a2636')}${brick(24, 19, '#8c3a48')}${brick(72, 19, '#6a2636')}</pattern>
  <pattern id="nCobbles" width="112" height="48" patternUnits="userSpaceOnUse" y="624"><g opacity=".5"><ellipse cx="26" cy="12" rx="24" ry="9" fill="#6d3f66"/><ellipse cx="82" cy="12" rx="24" ry="9" fill="#54305a"/><ellipse cx="54" cy="36" rx="24" ry="9" fill="#6d3f66"/><ellipse cx="-2" cy="36" rx="24" ry="9" fill="#54305a"/><ellipse cx="110" cy="36" rx="24" ry="9" fill="#54305a"/></g></pattern></defs>
  <rect ${WIDE} height="844" fill="url(#nSky)"/><g fill="#fff">${times(130, () => star(250))}</g>
  <circle cx="195" cy="228" r="200" fill="url(#nHalo)"/><circle cx="195" cy="228" r="92" fill="url(#nMoon)"/><g fill="#efcf9c" opacity=".5"><circle cx="164" cy="200" r="14"/><circle cx="224" cy="250" r="19"/><circle cx="220" cy="190" r="8"/></g>
  ${([[0, 270, 52], [46, 236, 40], [300, 246, 46], [342, 216, 60], [-70, 226, 74], [-150, 262, 84], [-240, 210, 92], [-420, 240, 184], [398, 262, 70], [464, 224, 90], [550, 250, 180], [726, 214, 180]] as const).map(([x, y, wide]) => building(x, y, wide)).join('')}
  ${lights(-10)}${lights(-420)}${lights(400)}
  <rect ${WIDE} y="372" height="268" fill="url(#nWall)"/><rect ${WIDE} y="374" height="250" fill="url(#nBricks)"/>
  <rect ${WIDE} y="620" height="224" fill="url(#nStreet)"/><rect ${WIDE} y="624" height="220" fill="url(#nCobbles)"/>`);

/** The table (stretched to fit), its candle, and a rose in a vase. */
export const TABLE = `<svg class="t-cloth" viewBox="0 0 390 72" preserveAspectRatio="none" aria-hidden="true"><defs>${linear('tCloth', [[0, '#fffaf0'], [1, '#e8c9b8']])}</defs>
    <path d="M26 24Q195-2 364 24L376 48H14Z" fill="url(#tCloth)"/><ellipse cx="195" cy="26" rx="150" ry="12" fill="#ffdf9a" opacity=".5"/>
    <path d="M14 48H376V72H14Z" fill="#c22b4a"/><path d="M14 48H376V56Q364 68 352 56${times(14, (i) => `Q${340 - i * 24} 68 ${328 - i * 24} 56`)}L14 56Z" fill="#f0567a"/></svg>
  <svg class="t-candle" viewBox="0 0 110 96" aria-hidden="true"><defs>${radial('tGlow', [[0, '#ffc65a', .8], [1, '#ffbf5a', 0]], CENTER)}${linear('tFlame', [[0, '#ffd64a'], [.5, '#ff8a1e'], [1, '#e8240c']])}</defs>
    <circle cx="55" cy="26" r="55" fill="url(#tGlow)"/>
    <ellipse cx="55" cy="88" rx="22" ry="6" fill="#b07a2a"/><rect x="49" y="40" width="12" height="48" rx="3" fill="#fff3e2"/><path d="M57 40h4v46h-4z" fill="#dcb9a4"/><path d="M50 42v13q3 5 5 0v-6q2 4 4 0v-7z" fill="#fff"/>
    <g transform="translate(55 41) scale(.56)"><g class="candle-flame"><path d="M0 0Q-24-6-18-30Q-14-26-10-28Q-14-48 6-62Q2-44 14-34Q18-38 17-44Q30-18 0 0Z" fill="url(#tFlame)"/><path d="M0-1Q-11-6-7-18Q-3-14 0-28Q12-16 0-1Z" fill="#fff0a0"/></g></g>
    <path d="M14 78Q18 62 8 48" stroke="#2c6d1f" stroke-width="3" fill="none"/><path d="M8 54Q-4 48 2 36Q9 28 16 36Q22 48 8 54Z" fill="#d42a2a"/><path d="M4 41q6-6 10 0t-5 8" stroke="#8c100c" stroke-width="2" fill="none"/><path d="M8 88l3-16h8l3 16z" fill="#bfe3f0" opacity=".85"/></svg>`;

/* ---------------- the big win ---------------- */

const HEART = 'M0-20C-24-66-92-46-86 8C-80 52-30 78 0 108C30 78 80 52 86 8C92-46 24-66 0-20Z';

/** The moon, turned into a heart. */
export const MOON_HEART = `<svg viewBox="-104 -66 208 190" aria-hidden="true"><defs>${radial('nHeart', [[0, '#fffdf0'], [.7, '#ffeec2'], [1, '#f6d39c']])}</defs>
  <path d="${HEART}" fill="none" stroke="#ff5c9c" stroke-width="16" opacity=".35"/><path d="${HEART}" fill="url(#nHeart)" stroke="#fff" stroke-width="5"/><circle cx="-40" cy="-6" r="10" fill="#efcf9c" opacity=".55"/><circle cx="38" cy="16" r="13" fill="#efcf9c" opacity=".45"/></svg>`;

const smallHeart = () => `<g transform="translate(${s.range(-200, 590).toFixed(0)} ${s.range(240, 820).toFixed(0)}) rotate(${s.range(-30, 30).toFixed(0)}) scale(${s.range(.07, .16).toFixed(2)})"><path d="${HEART}" fill="${s.next() > .5 ? '#ff6fa8' : '#ffc0d8'}"/></g>`;
const firework = (x: number, y: number, r: number, color: string) => times(16, (i) => {
  const c = Math.cos(i * .3927), q = Math.sin(i * .3927);
  return `<path d="M${(x + c * r * .35).toFixed(0)} ${(y + q * r * .35).toFixed(0)}L${(x + c * r).toFixed(0)} ${(y + q * r).toFixed(0)}" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/><circle cx="${(x + c * r * 1.15).toFixed(0)}" cy="${(y + q * r * 1.15).toFixed(0)}" r="2.6" fill="#fff"/>`;
});

export const LOVE_SCENE = scene(`<defs>${linear('loveSky', [[0, '#0d1140'], [.45, '#5a2378'], [.75, '#d04a86'], [1, '#ff9a7a']])}</defs>
  <rect ${WIDE} height="844" fill="url(#loveSky)"/><g fill="#fff">${times(150, () => star(520))}</g>
  ${firework(48, 52, 32, '#ffd23a')}${firework(342, 50, 30, '#7fe0ff')}${firework(356, 330, 42, '#ff8ad0')}${firework(32, 336, 44, '#a9f07a')}
  <path d="M-1200 760Q-300 640 0 640Q195 590 390 640Q700 640 1590 760V844H-1200Z" fill="#2a1048"/><path d="M-1200 772Q-300 652 0 652Q195 604 390 652Q700 652 1590 772" stroke="#ff9ac2" stroke-width="3" fill="none" opacity=".7"/>${times(38, smallHeart)}`);
