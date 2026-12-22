/**
 * Chef Oliver's art, all hand-drawn SVG: Oliver (a 5-year-old chef with big energy), his
 * wooden spoon, the copper spice pot and the reel symbols. Everything is lit from the upper left.
 * The gradients live in OLIVER_DEFS, which must be on the page once.
 */
import { ACROSS, linear, radial, times } from '../../../src/art/kit';
import { S } from '../math/symbols';

const SLANT = 'x1="0" y1="0" x2="1" y2=".6"';
const TILE = 'cx=".5" cy=".4" r=".7"';

export const OLIVER_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  ${radial('coSkin', [[0, '#ffe3c8'], [.55, '#f8c39b'], [1, '#d98f66']])}
  ${radial('coHat', [[0, '#ffffff'], [.6, '#f3efe9'], [1, '#c3b7b4']])}
  ${linear('coBand', [[0, '#d8cdc8'], [.25, '#ffffff'], [.7, '#f4efea'], [1, '#b9acaa']], ACROSS)}
  ${radial('coHair', [[0, '#a9683a'], [.6, '#6f3d1c'], [1, '#43210d']])}
  ${radial('coIris', [[0, '#b8742f'], [.6, '#6b3a14'], [1, '#33190a']], 'cx=".5" cy=".7" r=".6"')}
  ${radial('coCoat', [[0, '#ffffff'], [.6, '#f1ece8'], [1, '#b9aeb4']], 'cx=".35" cy=".2" r=".95"')}
  ${radial('coRed', [[0, '#ff8468'], [.45, '#e2311f'], [1, '#8c100c']])}
  ${radial('coTomato', [[0, '#ff9a76'], [.35, '#f0402a'], [.8, '#c01a14'], [1, '#7e0d0d']])}
  ${linear('coChili', [[0, '#ff7a55'], [.45, '#e02416'], [1, '#8a0d0c']], SLANT)}
  ${linear('coJalapeno', [[0, '#a5e04e'], [.45, '#3f9d2c'], [1, '#17561d']], SLANT)}
  ${linear('coStem', [[0, '#8fd04a'], [1, '#2c6d1f']])}
  ${radial('coOnion', [[0, '#f3c3ee'], [.4, '#b252b4'], [.85, '#74257f'], [1, '#481252']])}
  ${radial('coGarlic', [[0, '#ffffff'], [.55, '#f7ebdc'], [1, '#c4a68c']])}
  ${radial('coShell', [[0, '#ffdf8e'], [.5, '#f0ae3e'], [1, '#b26a16']], 'cx=".4" cy=".2" r=".9"')}
  ${linear('coWood', [[0, '#f6c98a'], [.5, '#d1924d'], [1, '#8c5423']], ACROSS)}
  ${linear('coCopper', [[0, '#7a3216'], [.16, '#e58a55'], [.3, '#ffd2ab'], [.5, '#d2703a'], [.82, '#8b3a1a'], [1, '#59210d']], ACROSS)}
  ${linear('coGold', [[0, '#fff3b8'], [.45, '#f7bf3a'], [1, '#a9660d']])}
  ${linear('coFlame', [[0, '#ffd64a'], [.5, '#ff8a1e'], [1, '#e8240c']])}
  ${linear('coGloss', [[0, '#ffffff', .75], [1, '#ffffff', 0]])}
  ${radial('coShade', [[0, '#5a2c0c', .4], [1, '#5a2c0c', 0]], 'cx=".5" cy=".5" r=".5"')}
  ${radial('coTileOrange', [[0, '#ffe9ae'], [1, '#f58a2c']], TILE)}
  ${radial('coTileGold', [[0, '#fff0c4'], [1, '#f3b23c']], TILE)}
  ${radial('coTileRed', [[0, '#ffdcd0'], [1, '#f0785c']], TILE)}
  ${radial('coTileFire', [[0, '#ffd64a'], [.5, '#f2641c'], [1, '#a3150b']], 'cx=".5" cy=".6" r=".7"')}
  <clipPath id="coClip"><rect x="16" y="16" width="168" height="168" rx="34"/></clipPath>
</defs></svg>`;

/* ---------------- peppers, flames, spoon ---------------- */

/** A chili pepper, about 140 across inside a 200 x 200 box. `body` is any SVG fill. */
const chili = (body: string) => `
  <path d="M124 44Q174 56 166 104Q154 164 40 178Q28 178 36 168Q94 146 102 96Q104 60 124 44Z" fill="${body}"/>
  <path d="M158 76Q168 140 66 170Q150 150 158 76Z" fill="#3a0505" opacity=".28"/>
  <path d="M122 62Q116 112 84 142" stroke="#fff" stroke-width="9" opacity=".6" fill="none" stroke-linecap="round"/>
  <path d="M142 44Q138 22 156 10" stroke="#2c6d1f" stroke-width="13" fill="none" stroke-linecap="round"/>
  <path d="M106 54Q120 34 146 40Q172 46 170 70Q156 58 146 68Q136 54 126 66Q118 54 106 54Z" fill="url(#coStem)"/>
  <path d="M140 38Q138 24 150 14" stroke="#a5dc62" stroke-width="4" fill="none" stroke-linecap="round"/>`;

/** A chili pepper icon (spice level markers and pepper rain). */
export function pepperIcon(color = 'url(#coChili)'): string {
  return `<svg viewBox="20 0 160 188" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${chili(color)}</svg>`;
}

/** One flame standing on (0, 0), 62 tall at scale 1. */
const FLAME = `<path d="M0 0Q-24-6-18-30Q-14-26-10-28Q-14-48 6-62Q2-44 14-34Q18-38 17-44Q30-18 0 0Z" fill="url(#coFlame)"/><path d="M0-1Q-11-6-7-18Q-3-14 0-28Q12-16 0-1Z" fill="#fff0a0"/>`;

/** A row of flames, centered on x=0, base at y=0. */
export function flames(w = 60, cls = 'flames'): string {
  const n = Math.max(5, Math.round(w / 24)), step = w / (n - 1), tall = cls.includes('big') ? 2.4 : 1;
  // The outer group places a flame; the inner one is free for the CSS flicker.
  return `<g class="${cls}">${times(n, (i) =>
    `<g transform="translate(${-w / 2 + i * step} 0) scale(${((i % 2 ? 26 : 34) * tall / 62).toFixed(2)})"><g class="flame f${i}">${FLAME}</g></g>`)}</g>`;
}

/** The wooden spoon, from the hand end (x1, y1) to the bowl end (x2, y2). */
function spoon(x1: number, y1: number, x2: number, y2: number, s = 1): string {
  const turn = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI + 90, len = Math.hypot(x2 - x1, y2 - y1) / s;
  return `<g class="spoon" transform="translate(${x1} ${y1}) rotate(${turn.toFixed(1)}) scale(${s})">
    <rect x="-5" y="${(-len).toFixed(1)}" width="10" height="${len.toFixed(1)}" rx="5" fill="url(#coWood)"/>
    <g transform="translate(0 ${(-len - 14).toFixed(1)})"><ellipse rx="17" ry="23" fill="url(#coWood)"/><ellipse rx="11" ry="16" fill="#9c6230" opacity=".7"/><ellipse cx="-2" cy="-3" rx="8" ry="12" fill="#e4ab6a"/></g>
  </g>`;
}

/* ---------------- Oliver ---------------- */

export type Mood = 'grin' | 'wow' | 'fierce';

/** His head on a 200-wide canvas: chin near y=188, hat top near y=-42. */
function headArt(mood: Mood): string {
  const brows = mood === 'fierce'
    ? '<path d="M50 92Q64 88 82 101"/><path d="M150 92Q136 88 118 101"/>'
    : mood === 'wow' ? '<path d="M50 92Q62 78 82 86"/><path d="M118 86Q138 78 150 92"/>' : '<path d="M50 98Q62 84 82 92"/><path d="M118 92Q138 84 150 98"/>';
  const eyeH = mood === 'fierce' ? 15 : mood === 'wow' ? 21 : 19;
  const eye = (x: number, look: number) => `
    <ellipse cx="${x}" cy="118" rx="17" ry="${eyeH}" fill="#fff"/><ellipse cx="${x}" cy="107" rx="16" ry="8" fill="#a9684a" opacity=".22"/>
    <circle cx="${x + look}" cy="119" r="12.5" fill="url(#coIris)"/><circle cx="${x + look}" cy="119" r="6" fill="#160903"/>
    <circle cx="${x + look - 4}" cy="113" r="4.4" fill="#fff"/><circle cx="${x + look + 5}" cy="125" r="2" fill="#fff" opacity=".85"/>`;
  const mouth = mood === 'wow'
    ? '<ellipse cx="100" cy="160" rx="19" ry="18" fill="#6d1216"/><path d="M85 166Q100 156 115 166Q111 178 100 178Q89 178 85 166Z" fill="#ff7d76"/><path d="M86 149Q100 140 114 149L112 153Q100 148 88 153Z" fill="#fff"/>'
    : `<path d="M66 146Q100 158 134 146Q130 176 100 177Q70 176 66 146Z" fill="#6d1216"/><path d="M80 168Q100 156 120 168Q112 176 100 176.5Q88 176 80 168Z" fill="#ff7d76"/>
       <path d="M70 148Q100 158 130 148L128 155Q100 165 72 155Z" fill="#fff"/><path d="M103 154h10v9h-10z" fill="#6d1216"/>`; // one tooth is missing
  return `<g class="oliver-head">
    <path d="M28 104q-16-4-14 14t18 16zM172 104q16-4 14 14t-18 16z" fill="url(#coSkin)"/>
    <path d="M30 92Q28 58 60 52H142Q172 58 170 94Q172 150 136 170Q100 188 64 170Q28 150 30 92Z" fill="url(#coSkin)"/>
    <path d="M36 128Q52 172 100 178Q148 172 164 128Q168 160 134 174Q100 188 66 174Q32 160 36 128Z" fill="#c0704c" opacity=".28"/>
    <path d="M26 104Q18 58 50 50H152Q184 60 173 106Q168 84 158 78Q152 92 140 74Q132 92 116 74Q104 94 90 74Q78 92 66 76Q56 94 46 80Q34 88 26 104Z" fill="url(#coHair)"/>
    <g stroke="#4a2510" stroke-width="7.5" fill="none" stroke-linecap="round">${brows}</g>
    ${eye(68, 2)}${eye(132, -2)}
    <ellipse cx="46" cy="143" rx="14" ry="9" fill="#ff6b57" opacity=".34"/><ellipse cx="154" cy="143" rx="14" ry="9" fill="#ff6b57" opacity=".34"/>
    <g fill="#b9683f" opacity=".7">${[[42, 134], [50, 138], [56, 132], [144, 132], [150, 138], [158, 134]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join('')}</g>
    <path d="M88 132Q90 122 100 122Q112 122 112 132Q110 141 100 141Q90 141 88 132Z" fill="#eda37b"/><ellipse cx="97" cy="128" rx="5" ry="3.4" fill="#fff" opacity=".6"/>
    ${mouth}
    <g class="toque">
      <path d="M40 62Q36 20 62 14Q66-14 100-16Q136-14 140 14Q166 20 160 62Z" fill="url(#coHat)"/>
      <circle cx="54" cy="14" r="30" fill="url(#coHat)"/><circle cx="146" cy="14" r="30" fill="url(#coHat)"/><circle cx="100" cy="-4" r="38" fill="url(#coHat)"/>
      <path d="M70 40Q62 22 74 8M100 42V10M130 40Q138 22 126 8" stroke="#b3a5a5" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>
      <path d="M38 42Q100 58 162 42L158 74Q100 88 42 74Z" fill="url(#coBand)"/><path d="M42 74Q100 88 158 74" stroke="#8b6257" stroke-width="4" fill="none" opacity=".35"/>
      <g transform="translate(86 44) scale(.15)">${chili('url(#coChili)')}</g>
    </g>
  </g>`;
}

/** Oliver's head in his chef hat, centered on (0, 0), about 100 wide and 130 tall. */
export const oliverHead = (mood: Mood = 'grin') => `<g transform="scale(.56) translate(-100 -112)">${headArt(mood)}</g>`;

/** A rounded limb along a path: dark edge, body, and a lit streak. */
const limb = (d: string, w: number, body: string, edge: string, light: string) => `
  <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${edge}" stroke-width="${w}"/>
  <path d="${d}" stroke="${body}" stroke-width="${w - 5}" transform="translate(-1.5 -1.5)"/>
  <path d="${d}" stroke="${light}" stroke-width="${w * .22}" transform="translate(${-w * .2} ${-w * .18})" opacity=".85"/></g>`;
const sleeve = (d: string) => limb(d, 30, '#f3eeea', '#b5a9af', '#ffffff');
const jeans = (d: string, w = 36) => limb(d, w, '#3d4966', '#1f2740', '#7384ab');
const hand = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="14.5" fill="url(#coSkin)"/><path d="M${x - 9} ${y + 3}q9 6 18 0" stroke="#c98058" stroke-width="2.5" fill="none"/>`;
const shoe = (x: number, y: number, a = 0, flip = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${flip} 1)">
  <path d="M-18-12Q-22 12-14 14H34Q46 10 36-2Q22-6 14-16Z" fill="url(#coRed)"/><path d="M-18 14H40" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <path d="M8-12l8 7M14-10l7 7" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;

const COAT = `<g class="coat">
  <path d="M108 196Q150 178 192 196Q210 250 204 302Q150 318 96 302Q90 250 108 196Z" fill="url(#coCoat)"/>
  <path d="M196 214Q206 260 202 301Q180 309 166 310Q196 270 196 214Z" fill="#6c5668" opacity=".2"/><path d="M150 206V310" stroke="#b9aeb4" stroke-width="2.5"/>
  ${[228, 252, 276].map((y) => `<circle cx="132" cy="${y}" r="6" fill="url(#coRed)"/><circle cx="168" cy="${y}" r="6" fill="url(#coRed)"/>`).join('')}
  <path d="M112 196Q150 222 188 196L182 186Q150 200 118 186Z" fill="url(#coRed)"/><path d="M138 206L126 240L150 222L172 242L164 206Z" fill="url(#coRed)"/></g>`;

export type Pose = 'stand' | 'master' | 'cheer' | 'stir';

/** Oliver head to toe. The CSS poses pivot on these points: shoulders (116, 214) and (186, 214), hip (168, 294). */
export function oliverFull(pose: Pose = 'stand', mood: Mood = 'grin'): string {
  const head = (turn = 0) => `<g transform="rotate(${turn} 150 190) translate(62 32) scale(.88)">${headArt(mood)}</g>`;
  const legs = jeans('M130 292V376', 40) + jeans('M172 292V376', 40) + shoe(122, 390, 0, -1) + shoe(180, 390);
  let body = '';
  switch (pose) {
    case 'master':
      // The Spice Master: spoon raised high, other hand on his hip, one foot out with the toe pointed up.
      body = `${jeans('M136 296L128 372')}${shoe(130, 390)}
        <g class="kick-leg">${jeans('M168 294L240 352')}${shoe(252, 362, -52)}</g>
        <g class="spoon-arm">${sleeve('M184 214Q230 214 240 168')}${spoon(244, 160, 262, 64)}${hand(244, 150)}</g>
        ${COAT}${sleeve('M114 214Q62 236 72 254L98 272')}${hand(108, 276)}${head(-5)}`;
      break;
    case 'cheer':
      body = `${legs}<g class="cheer-l">${sleeve('M116 214Q66 214 58 170')}${hand(56, 154)}</g>
        <g class="cheer-r">${sleeve('M184 214Q234 214 242 170')}${spoon(246, 160, 258, 66)}${hand(245, 154)}</g>${COAT}${head()}`;
      break;
    default: {
      // Cooking: stirring with his left hand. Just standing around, he waves a chili in the other.
      const free = pose === 'stir'
        ? sleeve('M114 214Q62 236 72 254L98 272') + hand(108, 276)
        : `${sleeve('M116 214Q84 246 66 232L58 206')}${hand(56, 190)}<g transform="translate(14 124) rotate(-14) scale(.4)">${chili('url(#coChili)')}</g>`;
      body = `${legs}${COAT}${head()}${free}<g class="stir-arm">${spoon(250, 192, 254, 322)}${sleeve('M186 214Q220 250 238 238')}${hand(250, 230)}</g>`;
    }
  }
  return `<svg viewBox="0 -14 320 424" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="oliver-full pose-${pose}">${body}</svg>`;
}

/* ---------------- the spice pot ---------------- */

/** The copper pot itself, rim at y=74, base at y=176. */
const POT = `
  <path d="M18 88Q-6 90 4 112Q10 120 24 116M182 88Q206 90 196 112Q190 120 176 116" stroke="#8c5423" stroke-width="11" fill="none" stroke-linecap="round"/>
  <path d="M22 74Q22 166 52 176H148Q178 166 178 74Z" fill="url(#coCopper)"/>
  <path d="M30 150Q60 172 100 172Q140 172 170 150Q164 172 148 176H52Q36 172 30 150Z" fill="#3a1206" opacity=".45"/>
  <path d="M38 92Q40 146 58 164" stroke="#fff" stroke-width="7" opacity=".55" stroke-linecap="round" fill="none"/>
  <ellipse cx="100" cy="74" rx="82" ry="20" fill="#ffc79a"/><ellipse cx="100" cy="75" rx="75" ry="16" fill="#6a1408"/>
  <ellipse cx="100" cy="78" rx="70" ry="12.5" fill="url(#coTomato)"/><ellipse cx="78" cy="75" rx="20" ry="4" fill="#ffb08a" opacity=".7"/>`;
const BUBBLES = `<g class="bubbles">${[[66, 80, 7], [118, 74, 9], [138, 80, 6], [96, 83, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff6a48"/>`).join('')}</g>`;

/** The big spice pot (viewBox 0 0 200 170): steam, a bubbling red chili stew and flames below. */
export function spicePot(withSpoon = false): string {
  return `<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="spice-pot">
    <g class="steam" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6">
      <path class="st1" d="M70 40 Q60 26 70 14 Q80 2 70 -10"/><path class="st2" d="M100 36 Q90 20 100 8 Q110 -4 100 -16"/><path class="st3" d="M130 40 Q120 26 130 14 Q140 2 130 -10"/>
    </g>
    <g transform="translate(100 166)">${flames(118)}</g>
    ${withSpoon ? `<g class="pot-spoon">${spoon(118, 10, 100, 70)}</g>` : ''}
    <g transform="translate(10 -6) scale(.9 .86)">${POT}${BUBBLES}</g>
  </svg>`;
}

/* ---------------- reel symbols (viewBox 0 0 200 200) ---------------- */

/** A premium symbol: its picture set in a beveled gold frame. */
const framed = (tile: string, art: string) => `
  <rect x="8" y="12" width="184" height="184" rx="44" fill="#5b2a06" opacity=".35"/><rect x="7" y="6" width="186" height="184" rx="44" fill="url(#coGold)"/><rect x="13" y="12" width="174" height="172" rx="38" fill="#8a4b08"/>
  <g clip-path="url(#coClip)"><rect x="16" y="16" width="168" height="168" fill="url(#${tile})"/>${art}<path d="M16 16H184V60Q100 84 16 74Z" fill="url(#coGloss)" opacity=".34"/></g>
  <rect x="17" y="16" width="166" height="166" rx="34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`;
/** An ingredient sitting on the reel with its shadow. */
const loose = (art: string) => `<ellipse cx="100" cy="178" rx="72" ry="14" fill="url(#coShade)"/>${art}`;
const label = (text: string, y: number, size: number, fill: string) =>
  `<text x="100" y="${y}" text-anchor="middle" font-family="'Lilita One', Fredoka, sans-serif" font-size="${size}" fill="${fill}" stroke="#6d0c08" stroke-width="8" paint-order="stroke" letter-spacing="2">${text}</text>`;

const ART: Record<number, string> = {
  [S.WILD]: `${framed('coTileGold', spoon(66, 172, 128, 56, 1.25))}
    <path d="M4 128Q100 146 196 128V174Q100 192 4 174Z" fill="url(#coRed)"/><path d="M4 128Q100 146 196 128V134Q100 152 4 134Z" fill="#fff" opacity=".4"/>${label('WILD', 174, 42, '#fff')}`,
  [S.OLIVER]: framed('coTileOrange', `<g transform="translate(16 40) scale(.84)">${headArt('grin')}</g>`),
  [S.SAUCE]: framed('coTileRed', `<g transform="translate(20 14) scale(.8)"><rect x="80" y="4" width="40" height="36" rx="7" fill="url(#coGold)"/>
    <path d="M82 38H118V62Q146 76 146 104V180Q146 196 130 196H70Q54 196 54 180V104Q54 76 82 62Z" fill="url(#coTomato)"/><rect x="58" y="106" width="84" height="66" rx="8" fill="#fff3d2"/>
    <g transform="translate(100 166) scale(.86)">${FLAME}</g><path d="M66 98Q66 82 86 72" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".7"/></g>`),
  [S.CHILI]: loose(`<g transform="translate(-4 4)">${chili('url(#coChili)')}</g>`),
  [S.JALAPENO]: loose(`<g transform="translate(204 4) scale(-1 1)">${chili('url(#coJalapeno)')}</g>`),
  [S.TACO]: loose(`<path d="M30 146Q30 56 112 44Q184 50 182 140Z" fill="#b26a16"/>
    ${[[46, 86], [68, 62], [96, 48], [126, 48], [152, 64], [170, 90]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="19" fill="${i % 2 ? '#6cc23c' : '#3f9d2c'}"/><circle cx="${x - 5}" cy="${y - 6}" r="7" fill="#b8ec7a" opacity=".7"/>`).join('')}
    ${[[58, 76], [86, 56], [112, 52], [142, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="url(#coTomato)"/>`).join('')}<path d="M74 62l20-10 6 12-20 10zM118 54l22 6-4 12-22-6z" fill="#ffe06a"/>
    <path d="M14 154Q12 74 96 66Q174 72 174 154Q94 174 14 154Z" fill="url(#coShell)"/><path d="M14 154Q94 174 174 154Q170 164 96 168Q20 166 14 154Z" fill="#7d450c" opacity=".5"/>
    <path d="M34 118Q44 86 84 80" stroke="#fff" stroke-width="8" opacity=".6" stroke-linecap="round" fill="none"/>
    <g fill="#c17c1e" opacity=".7"><circle cx="70" cy="124" r="3.5"/><circle cx="104" cy="108" r="3.5"/><circle cx="134" cy="130" r="3.5"/><circle cx="96" cy="144" r="3.5"/><circle cx="148" cy="106" r="3.5"/></g>`),
  [S.TOMATO]: loose(`<path d="M100 50Q176 34 178 104Q174 174 100 176Q26 174 22 104Q24 34 100 50Z" fill="url(#coTomato)"/>
    <path d="M174 90Q180 168 104 175Q50 176 32 146Q90 172 130 150Q166 130 174 90Z" fill="#4d0505" opacity=".25"/><ellipse cx="62" cy="82" rx="22" ry="13" fill="#fff" opacity=".6" transform="rotate(-32 62 82)"/>
    <path d="M100 56Q98 34 110 24" stroke="#2c6d1f" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M100 56Q78 38 56 54Q74 58 78 76Q90 66 100 82Q110 64 124 76Q126 58 146 54Q122 38 100 56Z" fill="url(#coStem)"/>`),
  [S.ONION]: loose(`<path d="M100 40Q92 22 82 16M100 40Q102 20 108 12M100 40Q114 26 122 24" stroke="#6aa63a" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M100 28Q108 54 140 70Q182 94 168 138Q152 174 100 176Q48 174 32 138Q18 94 60 70Q92 54 100 28Z" fill="url(#coOnion)"/>
    <path d="M100 48Q64 92 72 172M100 48Q100 110 100 174M100 48Q138 92 128 172" stroke="#f3c8ef" stroke-width="3.5" fill="none" opacity=".55"/>
    <path d="M168 108Q176 168 104 175Q152 160 168 108Z" fill="#250530" opacity=".35"/><ellipse cx="60" cy="100" rx="11" ry="22" fill="#fff" opacity=".55" transform="rotate(28 60 100)"/>`),
  [S.GARLIC]: loose(`<path d="M94 22H108Q108 56 140 74Q184 100 166 144Q150 176 100 176Q50 176 34 144Q16 100 60 74Q94 56 94 22Z" fill="url(#coGarlic)"/>
    <path d="M100 44Q58 94 66 174M100 44Q142 94 134 174" stroke="#c9ab93" stroke-width="4" fill="none"/><path d="M100 44Q80 100 88 174Q100 178 112 174Q120 100 100 44Z" fill="#fff" opacity=".7"/>
    <path d="M166 116Q170 172 106 176Q148 160 166 116Z" fill="#7d5136" opacity=".25"/><path d="M52 112q-6 18 0 34" stroke="#e4b9d0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`),
  [S.BONUS]: `${framed('coTileFire', `${times(5, (i) => `<g transform="translate(${30 + i * 35} 188) scale(${i % 2 ? 1.15 : 1.45})">${FLAME}</g>`)}<g transform="translate(30 16) scale(.7)">${POT}</g>`)}${label('BONUS', 186, 42, '#ffe27a')}`,
};

const cache = new Map<number, string>();
export function symbolArt(sym: number): string {
  let s = cache.get(sym);
  if (!s) { s = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${ART[sym] ?? ''}</svg>`; cache.set(sym, s); }
  return s;
}
