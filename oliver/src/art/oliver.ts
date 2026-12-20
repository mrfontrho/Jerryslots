/**
 * Chef Oliver's art, all hand-drawn SVG: Oliver (a 5-year-old chef with big energy), his
 * wooden spoon, the spice pot and the reel symbols.
 */
import { S } from '../math/symbols';

const SKIN = '#f6c9a4', SKIN_D = '#e2a57d', HAIR = '#6b3f1f', HAIR_D = '#4a2a12';
const COAT = '#ffffff', COAT_D = '#d9dee8', RED = '#e8342a', RED_D = '#a81f17';
const WOOD = '#d79a55', WOOD_D = '#9c6330';

export type Mood = 'grin' | 'wow' | 'fierce';

/** Oliver's head in his chef hat, centered on (0, 0), about 100 wide and 130 tall. */
export function oliverHead(mood: Mood = 'grin'): string {
  const mouth = mood === 'wow'
    ? `<ellipse cx="0" cy="22" rx="9" ry="11" fill="#7a1f1f"/><ellipse cx="0" cy="27" rx="6" ry="4" fill="#ff7a7a"/>`
    : mood === 'fierce'
      ? `<path d="M-16 14 Q0 34 16 14 Z" fill="#7a1f1f"/><path d="M-13 15 L13 15 L11 19 L-11 19Z" fill="#fff"/><path d="M-7 27 Q0 31 7 27" stroke="#ff7a7a" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<path d="M-19 12 Q0 38 19 12 Z" fill="#7a1f1f"/><path d="M-16 13 L16 13 L14 18 L-14 18Z" fill="#fff"/><path d="M-9 28 Q0 33 9 28" stroke="#ff7a7a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const brows = mood === 'fierce'
    ? `<path d="M-25 -16 L-9 -10" /><path d="M25 -16 L9 -10" />`
    : `<path d="M-25 -14 Q-17 -21 -9 -15" /><path d="M25 -14 Q17 -21 9 -15" />`;
  return `<g class="oliver-head">
    <ellipse cx="-38" cy="4" rx="8" ry="10" fill="${SKIN_D}"/><ellipse cx="38" cy="4" rx="8" ry="10" fill="${SKIN_D}"/>
    <circle cx="0" cy="2" r="38" fill="${SKIN}"/>
    <path d="M-36 -10 Q-38 -34 -6 -36 Q30 -38 37 -12 Q26 -24 14 -20 Q16 -28 6 -24 Q-6 -30 -14 -22 Q-22 -26 -36 -10Z" fill="${HAIR}"/>
    <path d="M-36 -10 Q-34 -2 -31 2 Q-33 -8 -28 -14Z M36 -12 Q35 -2 31 2 Q33 -8 28 -15Z" fill="${HAIR_D}"/>
    <g fill="none" stroke="${HAIR_D}" stroke-width="4" stroke-linecap="round">${brows}</g>
    <ellipse cx="-15" cy="-2" rx="7" ry="${mood === 'wow' ? 9 : 8}" fill="#fff"/><ellipse cx="15" cy="-2" rx="7" ry="${mood === 'wow' ? 9 : 8}" fill="#fff"/>
    <circle cx="-14" cy="-1" r="5" fill="#3b2412"/><circle cx="16" cy="-1" r="5" fill="#3b2412"/>
    <circle cx="-12" cy="-3" r="1.8" fill="#fff"/><circle cx="18" cy="-3" r="1.8" fill="#fff"/>
    <ellipse cx="-24" cy="12" rx="7" ry="4.5" fill="#ff8a8a" opacity=".6"/><ellipse cx="24" cy="12" rx="7" ry="4.5" fill="#ff8a8a" opacity=".6"/>
    <g fill="#c98a5f"><circle cx="-26" cy="5" r="1.2"/><circle cx="-22" cy="7" r="1.2"/><circle cx="22" cy="7" r="1.2"/><circle cx="26" cy="5" r="1.2"/></g>
    <path d="M-3 6 Q0 10 3 6" stroke="${SKIN_D}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${mouth}
    <g class="toque">
      <path d="M-30 -30 L-28 -50 L28 -50 L30 -30 Q0 -24 -30 -30Z" fill="${COAT}" stroke="${COAT_D}" stroke-width="2"/>
      <circle cx="-22" cy="-62" r="17" fill="${COAT}" stroke="${COAT_D}" stroke-width="2"/>
      <circle cx="22" cy="-62" r="17" fill="${COAT}" stroke="${COAT_D}" stroke-width="2"/>
      <circle cx="0" cy="-72" r="21" fill="${COAT}" stroke="${COAT_D}" stroke-width="2"/>
      <rect x="-28" y="-56" width="56" height="10" fill="${COAT}"/>
      <path d="M-29 -42 Q0 -36 29 -42" stroke="${COAT_D}" stroke-width="2" fill="none"/>
      <path d="M-8 -58 Q-6 -70 0 -76 M10 -56 Q12 -66 16 -70" stroke="${COAT_D}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <g transform="translate(14 -46) rotate(-20)"><path d="M0 0 Q4 -9 0 -14 Q6 -10 6 -2 Q5 3 0 0Z" fill="${RED}"/></g>
    </g>
  </g>`;
}

/** The wooden spoon, bowl at (0, 0) pointing up, handle down to (0, 70). */
export function spoon(): string {
  return `<g class="spoon"><rect x="-3.5" y="10" width="7" height="62" rx="3.5" fill="${WOOD}" stroke="${WOOD_D}" stroke-width="1.5"/>
    <ellipse cx="0" cy="0" rx="10" ry="14" fill="${WOOD}" stroke="${WOOD_D}" stroke-width="1.5"/><ellipse cx="0" cy="-1" rx="6" ry="9" fill="#e9b678"/></g>`;
}

/** One arm: upper arm from the shoulder at `a1` degrees (0 = straight down), forearm at `a2`. */
function arm(x: number, y: number, a1: number, a2: number, withSpoon = false, spoonTurn = 0): string {
  return `<g transform="translate(${x} ${y}) rotate(${a1})">
    <rect x="-9" y="-6" width="18" height="34" rx="9" fill="${COAT}" stroke="${COAT_D}" stroke-width="2"/>
    <g transform="translate(0 26) rotate(${a2 - a1})">
      <rect x="-8" y="-4" width="16" height="30" rx="8" fill="${COAT}" stroke="${COAT_D}" stroke-width="2"/>
      <rect x="-9" y="18" width="18" height="7" rx="3" fill="${RED}"/>
      ${withSpoon ? `<g transform="translate(0 30) rotate(${180 + spoonTurn}) translate(0 -58)">${spoon()}</g>` : ''}
      <circle cx="0" cy="31" r="8.5" fill="${SKIN}" stroke="${SKIN_D}" stroke-width="1.5"/>
    </g>
  </g>`;
}

/** One leg from the hip at `a` degrees (0 = straight down); `toe` tips the shoe (negative = toe up). */
function leg(x: number, y: number, a: number, toe = 0): string {
  return `<g transform="translate(${x} ${y}) rotate(${a})">
    <rect x="-11" y="-4" width="22" height="58" rx="9" fill="#2f3a4f"/>
    <path d="M-11 10 h22 M-11 26 h22 M-11 42 h22 M-3 -4 v58 M5 -4 v58" stroke="#46546e" stroke-width="2"/>
    <g transform="translate(0 56) rotate(${toe})">
      <path d="M-13 -6 Q-14 6 -8 8 L22 8 Q26 2 18 -4 Q8 -10 -13 -6Z" fill="${RED}" stroke="${RED_D}" stroke-width="2"/>
      <path d="M-14 6 L24 6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <circle cx="6" cy="-3" r="2" fill="#fff"/>
    </g>
  </g>`;
}

function coat(): string {
  return `<g class="coat">
    <path d="M86 140 Q120 128 154 140 L160 222 Q120 232 80 222Z" fill="${COAT}" stroke="${COAT_D}" stroke-width="2.5"/>
    <path d="M120 136 L120 224" stroke="${COAT_D}" stroke-width="2"/>
    <g fill="${RED}">${[156, 176, 196].map((y) => `<circle cx="110" cy="${y}" r="3.6"/><circle cx="130" cy="${y}" r="3.6"/>`).join('')}</g>
    <path d="M102 134 L120 156 L138 134 Q120 142 102 134Z" fill="${RED}" stroke="${RED_D}" stroke-width="1.5"/>
    <path d="M96 202 h20 v14 h-20z" fill="none" stroke="${COAT_D}" stroke-width="2"/>
    <text x="141" y="212" font-family="Fredoka, sans-serif" font-weight="700" font-size="11" fill="${RED}" text-anchor="middle">OLI</text>
  </g>`;
}

export type Pose = 'stand' | 'master' | 'cheer' | 'stir';

/** Oliver head to toe (viewBox 0 0 240 320). */
export function oliverFull(pose: Pose = 'stand', mood: Mood = 'grin'): string {
  let arms = '', legs = '', tilt = 0, head = `<g transform="translate(120 96)">${oliverHead(mood)}</g>`;
  switch (pose) {
    case 'master':
      // The Spice Master: spoon raised high, other hand on his hip, one foot out with the toe pointed up.
      tilt = -4;
      legs = leg(106, 216, 6) + `<g class="kick-leg">${leg(136, 214, -26, -30)}</g>`;
      arms = arm(90, 146, 52, -40) + `<g class="spoon-arm">${arm(150, 146, -150, -170, true, 10)}</g>`;
      head = `<g transform="translate(118 96) rotate(-6)">${oliverHead(mood)}</g>`;
      break;
    case 'cheer':
      legs = leg(108, 216, 6) + leg(132, 216, -6);
      arms = `<g class="cheer-l">${arm(90, 146, 140, 170)}</g><g class="cheer-r">${arm(150, 146, -140, -170, true, 0)}</g>`;
      break;
    case 'stir':
      legs = leg(108, 216, 4) + leg(132, 216, -4);
      arms = arm(90, 146, 30, -10) + `<g class="stir-arm">${arm(150, 146, -20, 30, true, 30)}</g>`;
      break;
    default:
      legs = leg(108, 216, 5) + leg(132, 216, -5);
      arms = arm(90, 146, 18, 8) + arm(150, 146, -28, -150, true, -15);
  }
  return `<svg viewBox="0 0 240 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="oliver-full pose-${pose}">
    <ellipse cx="120" cy="300" rx="62" ry="9" fill="#000" opacity=".18"/>
    <g transform="rotate(${tilt} 120 220)">${legs}${coat()}${arms}${head}</g>
  </svg>`;
}

/** Flames (for the pot and the bonus symbol), centered on x=0, base at y=0. */
export function flames(w = 60, cls = 'flames'): string {
  const n = Math.max(5, Math.round(w / 24)), step = w / (n - 1), tall = cls.includes('big') ? 2.4 : 1;
  return `<g class="${cls}">${Array.from({ length: n }, (_, i) => {
    const x = -w / 2 + i * step, h = (i % 2 ? 26 : 34) * tall;
    return `<g transform="translate(${x} 0)"><g class="flame f${i}"><path d="M0 0 Q-11 -${h * 0.4} -2 -${h} Q2 -${h * 0.6} 8 -${h * 0.55} Q12 -${h * 0.2} 0 0Z" fill="#ff6a00"/><path d="M0 0 Q-6 -${h * 0.3} 0 -${h * 0.6} Q6 -${h * 0.3} 0 0Z" fill="#ffd23a"/></g></g>`;
  }).join('')}</g>`;
}

/** The big spice pot (viewBox 0 0 200 170): steam, a bubbling red chili stew and flames below. */
export function spicePot(withSpoon = false): string {
  return `<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="spice-pot">
    <g class="steam" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75">
      <path class="st1" d="M70 40 Q60 26 70 14 Q80 2 70 -10"/><path class="st2" d="M100 36 Q90 20 100 8 Q110 -4 100 -16"/><path class="st3" d="M130 40 Q120 26 130 14 Q140 2 130 -10"/>
    </g>
    ${withSpoon ? `<g class="pot-spoon"><g transform="translate(112 40) rotate(20)">${spoon()}</g></g>` : ''}
    <ellipse cx="100" cy="58" rx="80" ry="16" fill="#7a1b12"/>
    <ellipse cx="100" cy="60" rx="72" ry="12" fill="#e8342a"/>
    <g class="bubbles" fill="#ff7a5c"><circle cx="70" cy="60" r="5"/><circle cx="118" cy="57" r="4"/><circle cx="140" cy="62" r="3"/><circle cx="92" cy="63" r="3"/></g>
    <g transform="translate(78 56) rotate(-30)"><path d="M0 0 Q14 -6 26 2 Q14 2 0 6Z" fill="#3fbf3f"/></g>
    <g transform="translate(124 54) rotate(25)"><path d="M0 0 Q12 -8 24 0 Q12 3 0 5Z" fill="#c4140a"/></g>
    <path d="M20 58 Q22 130 60 140 L140 140 Q178 130 180 58 Q100 78 20 58Z" fill="#4a5568"/>
    <path d="M30 70 Q34 122 64 130" stroke="#718096" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect x="4" y="66" width="22" height="10" rx="5" fill="#2d3748"/><rect x="174" y="66" width="22" height="10" rx="5" fill="#2d3748"/>
    <path d="M18 58 Q100 78 182 58" stroke="#2d3748" stroke-width="6" fill="none"/>
    <g transform="translate(100 168)">${flames(110)}</g>
  </svg>`;
}

/** A chili pepper icon (spice level markers), viewBox 0 0 40 40. */
export function pepperIcon(color = RED): string {
  return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M26 10 Q34 14 30 24 Q24 36 6 36 Q20 30 22 20 Q23 13 26 10Z" fill="${color}"/><path d="M26 10 Q27 4 32 3" stroke="#2f8f2f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M23 10 Q27 7 31 11" stroke="#3fbf3f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M25 16 Q26 22 22 26" stroke="#fff" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/></svg>`;
}

/* ---------------- reel symbols (viewBox 0 0 100 100) ---------------- */

const chili = (body: string, dark: string) => `
  <path d="M64 22 Q82 30 76 52 Q66 82 22 86 Q50 70 54 46 Q56 30 64 22Z" fill="${body}" stroke="${dark}" stroke-width="3"/>
  <path d="M60 36 Q62 50 52 64" stroke="#fff" stroke-width="4" opacity=".45" fill="none" stroke-linecap="round"/>
  <path d="M58 24 Q66 16 76 24 Q70 28 58 24Z" fill="#3fbf3f" stroke="#2f8f2f" stroke-width="2"/>
  <path d="M67 20 Q68 10 76 8" stroke="#2f8f2f" stroke-width="5" fill="none" stroke-linecap="round"/>`;

const ART: Record<number, string> = {
  [S.WILD]: `<rect x="6" y="6" width="88" height="88" rx="18" fill="url(#cofGold)" stroke="#a8630c" stroke-width="4"/>
    <g transform="translate(50 30) rotate(35)">${spoon()}</g>
    <text x="50" y="86" font-family="Fredoka, sans-serif" font-weight="700" font-size="22" text-anchor="middle" fill="#fff" stroke="#a8630c" stroke-width="5" paint-order="stroke">WILD</text>`,
  [S.OLIVER]: `<rect x="6" y="6" width="88" height="88" rx="18" fill="url(#cofOrange)" stroke="#c2410c" stroke-width="3"/>
    <g transform="translate(50 62) scale(.6)">${oliverHead('grin')}</g>`,
  [S.SAUCE]: `<rect x="40" y="8" width="20" height="16" rx="4" fill="#2d3748"/><rect x="43" y="22" width="14" height="14" fill="#c4140a"/>
    <path d="M38 36 Q26 46 26 60 L26 88 Q26 94 32 94 L68 94 Q74 94 74 88 L74 60 Q74 46 62 36Z" fill="#e8342a" stroke="#8f1a12" stroke-width="3"/>
    <rect x="30" y="56" width="40" height="28" rx="5" fill="#fff4d6"/>
    <g transform="translate(50 80)">${flames(22)}</g>
    <path d="M34 44 Q30 54 31 66" stroke="#fff" stroke-width="4" opacity=".5" fill="none" stroke-linecap="round"/>`,
  [S.CHILI]: chili('#e8342a', '#8f1a12'),
  [S.JALAPENO]: `<g transform="translate(4 2)">${chili('#2f9e44', '#1d6b2c')}</g>`,
  [S.TACO]: `<path d="M12 74 Q14 30 50 26 Q86 30 88 74Z" fill="#f2b84b" stroke="#b9791f" stroke-width="3"/>
    <path d="M18 70 Q24 44 50 40 Q76 44 82 70" fill="none" stroke="#e09a2d" stroke-width="2"/>
    <g fill="#3fbf3f"><circle cx="26" cy="40" r="7"/><circle cx="40" cy="31" r="7"/><circle cx="58" cy="30" r="7"/><circle cx="74" cy="39" r="7"/></g>
    <g fill="#e8342a"><circle cx="33" cy="36" r="5"/><circle cx="66" cy="34" r="5"/></g><g fill="#ffd23a"><rect x="46" y="27" width="8" height="5" rx="2"/></g>
    <path d="M12 74 Q50 82 88 74" stroke="#b9791f" stroke-width="3" fill="none"/>`,
  [S.TOMATO]: `<circle cx="50" cy="56" r="34" fill="#f03e3e" stroke="#a61e1e" stroke-width="3"/>
    <path d="M50 26 L56 16 M50 26 L40 18 M50 26 L62 26 M50 26 L36 28" stroke="#2f9e44" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="36" cy="46" rx="8" ry="5" fill="#fff" opacity=".45" transform="rotate(-30 36 46)"/>`,
  [S.ONION]: `<path d="M50 18 Q86 48 74 76 Q64 92 50 92 Q36 92 26 76 Q14 48 50 18Z" fill="#a855f7" stroke="#6b21a8" stroke-width="3"/>
    <path d="M50 22 Q60 52 56 90 M50 22 Q40 52 44 90" stroke="#d8b4fe" stroke-width="3" fill="none"/>
    <path d="M48 18 Q50 8 56 6" stroke="#2f9e44" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  [S.GARLIC]: `<path d="M50 14 Q56 30 72 40 Q90 54 80 74 Q70 92 50 90 Q30 92 20 74 Q10 54 28 40 Q44 30 50 14Z" fill="#fbf7ee" stroke="#b8ab8c" stroke-width="3"/>
    <path d="M50 30 Q42 56 46 88 M50 30 Q60 56 56 88 M34 46 Q28 66 34 84 M66 46 Q72 66 66 84" stroke="#ddd2b8" stroke-width="2.5" fill="none"/>`,
  [S.BONUS]: `<rect x="4" y="4" width="92" height="92" rx="18" fill="url(#cofFire)" stroke="#7a1b12" stroke-width="3"/>
    <g transform="translate(9 12) scale(.41)"><ellipse cx="100" cy="58" rx="80" ry="16" fill="#7a1b12"/><ellipse cx="100" cy="60" rx="72" ry="12" fill="#ff5a3a"/>
    <path d="M20 58 Q22 130 60 140 L140 140 Q178 130 180 58 Q100 78 20 58Z" fill="#4a5568"/><rect x="4" y="66" width="22" height="10" rx="5" fill="#2d3748"/><rect x="174" y="66" width="22" height="10" rx="5" fill="#2d3748"/>
    <g transform="translate(100 168)">${flames(110)}</g></g>
    <text x="50" y="90" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" text-anchor="middle" fill="#ffd23a" stroke="#7a1b12" stroke-width="5" paint-order="stroke">BONUS</text>`,
};

export const OLIVER_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="cofGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f5a623"/></linearGradient>
  <linearGradient id="cofOrange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a8"/><stop offset="1" stop-color="#ff9a3d"/></linearGradient>
  <radialGradient id="cofFire" cx=".5" cy=".7" r=".8"><stop offset="0" stop-color="#ffd23a"/><stop offset=".55" stop-color="#ff6a00"/><stop offset="1" stop-color="#c4140a"/></radialGradient>
</defs></svg>`;

const cache = new Map<number, string>();
export function symbolArt(sym: number): string {
  let s = cache.get(sym);
  if (!s) { s = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${ART[sym] ?? ''}</svg>`; cache.set(sym, s); }
  return s;
}
