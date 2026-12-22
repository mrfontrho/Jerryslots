/** Chef Oliver's kitchen: teal tile, copper pans, a spice shelf, warm light, and the stove's hob. */
import { ACROSS, CENTER, WIDE, linear, radial, rays, scatter, scene, times } from '../../../src/art/kit';

const pan = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y})"><path d="M0-${r + 34}V-${r - 4}" stroke="#6a2a12" stroke-width="7" stroke-linecap="round"/>
  <circle r="${r}" fill="url(#kPan)"/><circle r="${r - 5}" fill="none" stroke="#ffd2ab" stroke-width="1.5" opacity=".7"/>
  <path d="M${-r * .6}-${r * .3}Q${-r * .3}-${r * .75} ${r * .2}-${r * .7}" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/></g>`;
const jar = (x: number, fill: string) => `<rect x="${x - 9}" y="236" width="20" height="32" rx="5" fill="${fill}"/><rect x="${x - 7}" y="230" width="16" height="8" rx="2" fill="#6b3a1c"/><rect x="${x - 6}" y="240" width="4" height="22" rx="2" fill="#fff" opacity=".55"/>`;
const shelf = (x: number, w: number, y: number) => `<path d="M${x} ${y}h${w}v10h-${w}z" fill="#a9632f"/><path d="M${x} ${y + 10}h${w}v6h-${w}z" fill="#5e2e12"/>`;
const tile = (x: number, y: number, fill: string) => `<rect x="${x + 1.5}" y="${y + 1.5}" width="53" height="25" rx="4" fill="${fill}"/><path d="M${x + 5} ${y + 5}h45" stroke="#8fe0d2" stroke-width="2" opacity=".4" stroke-linecap="round"/>`;

export const KITCHEN_SCENE = scene(`<defs>
  ${linear('kWall', [[0, '#0f5f63'], [.5, '#1a8580'], [1, '#0c4a50']])}${radial('kGlow', [[0, '#ffdf95', .85], [1, '#ff9a3a', 0]], CENTER)}${linear('kFloor', [[0, '#8a4622'], [1, '#3c1a0c']])}
  ${linear('kPan', [[0, '#7a3216'], [.16, '#e58a55'], [.3, '#ffd2ab'], [.5, '#d2703a'], [.82, '#8b3a1a'], [1, '#59210d']], ACROSS)}
  <pattern id="kTiles" width="112" height="56" patternUnits="userSpaceOnUse">${tile(0, 0, '#1f918a')}${tile(56, 0, '#23a096')}${tile(-28, 28, '#23a096')}${tile(28, 28, '#1a827e')}${tile(84, 28, '#23a096')}</pattern>
  <pattern id="kBoards" width="390" height="42" patternUnits="userSpaceOnUse" y="660"><path d="M0 1H390" stroke="#2a1006" stroke-width="3" opacity=".6"/><path d="M0 4H390" stroke="#c27a44" stroke-width="1.5" opacity=".5"/></pattern></defs>
  <rect ${WIDE} height="844" fill="url(#kWall)"/><rect ${WIDE} y="70" height="580" fill="url(#kTiles)"/>
  <ellipse cx="195" cy="300" rx="290" ry="250" fill="url(#kGlow)"/>
  <rect ${WIDE} y="94" height="9" fill="#5a2411"/><rect ${WIDE} y="94" height="3" fill="#d2703a"/>
  ${pan(36, 176, 28)}${pan(94, 160, 20)}${pan(354, 178, 28)}${pan(300, 160, 20)}${pan(-60, 176, 28)}${pan(-130, 160, 20)}${pan(450, 176, 28)}${pan(520, 160, 20)}
  ${shelf(-60, 146, 268)}${jar(14, '#e2311f')}${jar(38, '#f0a92e')}${jar(62, '#4a9c34')}${jar(-14, '#f0a92e')}${jar(-38, '#e2311f')}
  ${shelf(308, 120, 284)}<g transform="translate(352 262)"><path d="M-20 22H22L18 0H-16Z" fill="#b0522a"/>
  ${times(9, (i) => `<path d="M0 2Q${-24 + i * 6}-16 ${-30 + i * 7.5}-${26 + (i % 3) * 8}" stroke="#3f9d2c" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="${-30 + i * 7.5}" cy="-${26 + (i % 3) * 8}" rx="6" ry="8" fill="${i % 2 ? '#7ccf4a' : '#4aa836'}"/>`)}</g>
  <rect ${WIDE} y="640" height="204" fill="url(#kFloor)"/><rect ${WIDE} y="660" height="184" fill="url(#kBoards)"/>`);

/** The stove top the pot stands on (stretched to the width of the cabinet). */
export const HOB = `<svg viewBox="0 0 390 24" preserveAspectRatio="none" aria-hidden="true"><path d="M8 4H382L390 24H0Z" fill="#23272d"/><path d="M8 4H382L383 8H7Z" fill="#7b8590"/><rect x="196" y="0" width="150" height="6" rx="3" fill="#15181c"/><rect x="34" y="0" width="100" height="6" rx="3" fill="#15181c"/></svg>`;

/** The wall of fire behind Oliver's biggest wins. */
const s = scatter(11);
export const FIRE_SCENE = scene(`<defs>${radial('kFire', [[0, '#fff0a0'], [.3, '#ffb02e'], [.65, '#e8380f'], [1, '#6a0a0c']], 'cx=".5" cy=".5" r=".5"')}</defs>
  <rect ${WIDE} height="844" fill="#6a0a0c"/><circle cx="195" cy="480" r="680" fill="url(#kFire)"/>${rays(195, 500, '#ffe27a', .2)}
  ${times(40, () => `<circle cx="${s.range(-200, 590).toFixed(0)}" cy="${s.range(160, 700).toFixed(0)}" r="${s.range(1, 3).toFixed(1)}" fill="#fff3a0"/>`)}`);
