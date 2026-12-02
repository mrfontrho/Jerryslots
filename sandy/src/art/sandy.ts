/**
 * Sandy: a white pit bull / hound mix with a tan patch over one eye and the top of her head,
 * a tan spot by her tail, long soft hound ears, a black nose with freckles on her muzzle and
 * big dark eyes lined in black. Drawn in the same soft "Pixar" SVG style as Jerry, plus the
 * coins, the two dog bowls and the symbols new to When Jerry Met Sandy.
 */
import { jerryHead34 } from '../../../src/art/pixar';

const RIM = 'var(--rim, #fff4dc)';

export const SANDY_DEFS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="sdFur" cx="42%" cy="28%" r="78%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f6f0ea"/><stop offset=".85" stop-color="#e2d6cc"/><stop offset="1" stop-color="#c9b9ac"/>
    </radialGradient>
    <radialGradient id="sdFurU" gradientUnits="userSpaceOnUse" cx="100" cy="70" r="120">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f6f0ea"/><stop offset=".85" stop-color="#e2d6cc"/><stop offset="1" stop-color="#c9b9ac"/>
    </radialGradient>
    <radialGradient id="sdTan" cx="40%" cy="30%" r="80%">
      <stop offset="0" stop-color="#f1cf9e"/><stop offset=".6" stop-color="#d9a86d"/><stop offset="1" stop-color="#b9824a"/>
    </radialGradient>
    <linearGradient id="sdEar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f4ece4"/><stop offset=".7" stop-color="#e3d4c6"/><stop offset="1" stop-color="#cdb8a6"/>
    </linearGradient>
    <radialGradient id="sdIris" cx="50%" cy="62%" r="60%">
      <stop offset="0" stop-color="#7a4a26"/><stop offset=".55" stop-color="#3e220e"/><stop offset="1" stop-color="#140904"/>
    </radialGradient>
    <radialGradient id="sdNose" cx="38%" cy="28%" r="75%">
      <stop offset="0" stop-color="#6b6466"/><stop offset=".45" stop-color="#2c2729"/><stop offset="1" stop-color="#0e0b0c"/>
    </radialGradient>
    <radialGradient id="sdSilver" cx="38%" cy="30%" r="75%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#e4ecf6"/><stop offset=".85" stop-color="#9fb1c8"/><stop offset="1" stop-color="#6e83a0"/>
    </radialGradient>
    <radialGradient id="sdRose" cx="38%" cy="30%" r="75%">
      <stop offset="0" stop-color="#fff2f6"/><stop offset=".4" stop-color="#ffc4d6"/><stop offset=".85" stop-color="#e86a95"/><stop offset="1" stop-color="#b8406c"/>
    </radialGradient>
    <radialGradient id="sdTeal" cx="40%" cy="20%" r="85%">
      <stop offset="0" stop-color="#8ff0e6"/><stop offset=".5" stop-color="#1fb3a6"/><stop offset="1" stop-color="#0b6f68"/>
    </radialGradient>
    <radialGradient id="sdRedBowl" cx="40%" cy="20%" r="85%">
      <stop offset="0" stop-color="#ff8a8a"/><stop offset=".5" stop-color="#e2343b"/><stop offset="1" stop-color="#9a1018"/>
    </radialGradient>
    <radialGradient id="sdCoinGold" cx="36%" cy="30%" r="78%">
      <stop offset="0" stop-color="#fff9d0"/><stop offset=".35" stop-color="#ffd84a"/><stop offset=".8" stop-color="#e59a0c"/><stop offset="1" stop-color="#a86200"/>
    </radialGradient>
    <linearGradient id="sdBlanket" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#d8cbbd"/><stop offset="1" stop-color="#a99482"/>
    </linearGradient>
  </defs>
</svg>`;

const svg = (inner: string, viewBox = '0 0 200 200', cls = '') =>
  `<svg viewBox="${viewBox}" class="${cls}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

export type SandyMood = 'soft' | 'happy' | 'sleepy';

function sandyEye(cx: number, cy: number, r: number, mood: SandyMood): string {
  if (mood === 'sleepy') {
    return `<path d="M${cx - r - 2} ${cy + 2} Q${cx} ${cy + r * 0.7} ${cx + r + 2} ${cy + 2}" stroke="#1a0e08" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
  return `
    <ellipse cx="${cx}" cy="${cy + 2}" rx="${r + 6}" ry="${r + 4}" fill="#3a2a24" opacity=".55" filter="url(#pxB3)"/>
    <circle cx="${cx}" cy="${cy}" r="${r + 2.5}" fill="#120a08"/>
    <circle cx="${cx}" cy="${cy + 1}" r="${r}" fill="url(#sdIris)"/>
    <circle cx="${cx + 0.5}" cy="${cy + 2}" r="${r * 0.52}" fill="#060302"/>
    <path d="M${cx - r - 2} ${cy - 1} A${r + 2} ${r + 2} 0 0 1 ${cx + r + 2} ${cy - 1} L${cx + r + 2} ${cy - r * 0.15} Q${cx} ${cy - r * 0.55} ${cx - r - 2} ${cy - r * 0.15}Z" fill="#000" opacity=".35"/>
    <ellipse cx="${cx - r * 0.38}" cy="${cy - r * 0.38}" rx="${r * 0.36}" ry="${r * 0.3}" fill="#fff"/>
    <circle cx="${cx + r * 0.42}" cy="${cy + r * 0.45}" r="${r * 0.15}" fill="#fff" opacity=".85"/>
    ${mood === 'happy' ? '' : `<path d="M${cx - r - 3} ${cy - r * 0.55} Q${cx} ${cy - r * 1.05} ${cx + r + 3} ${cy - r * 0.55}" stroke="#2a1a14" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/>`}
    <path d="M${cx - r} ${cy + r * 0.9} Q${cx} ${cy + r * 1.35} ${cx + r} ${cy + r * 0.9}" stroke="#d8a0a0" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`;
}

/** Sandy's head, nearly front-on, a little tilted. viewBox 0 0 200 200. */
export function sandyHead(mood: SandyMood = 'soft'): string {
  const mouth = mood === 'happy'
    ? `<path d="M74 150 Q100 176 126 150 Q120 178 100 180 Q80 178 74 150Z" fill="#4e121c"/>
       <path d="M86 162 Q90 194 102 192 Q114 190 112 162 Q100 168 86 162Z" fill="url(#pxTongue)"/>
       <path d="M99 168 V184" stroke="#c63e5a" stroke-width="2" stroke-linecap="round" opacity=".6"/>`
    : `<path d="M100 146 V152 M82 154 Q100 164 118 154" stroke="#3a2a28" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  return `
  <g class="sandy-head">
    <ellipse cx="100" cy="190" rx="60" ry="8" fill="#2a1404" opacity=".22" filter="url(#pxB3)"/>
    <g class="ear-l"><path d="M54 52 C30 50 14 78 16 114 C18 140 30 156 44 158 C54 140 56 112 62 84 C64 70 62 58 54 52Z" fill="url(#sdEar)"/>
      <path d="M50 70 C36 78 30 100 32 124 C34 138 40 146 46 148" stroke="#f9d9d4" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>
      <path d="M22 96 C24 72 36 56 54 54" stroke="${RIM}" stroke-width="2.5" fill="none" opacity=".6" stroke-linecap="round"/></g>
    <g class="ear-r"><path d="M146 52 C170 50 186 78 184 114 C182 140 170 156 156 158 C146 140 144 112 138 84 C136 70 138 58 146 52Z" fill="url(#sdEar)"/>
      <path d="M146 54 C160 56 170 66 176 80 C166 74 154 70 146 72Z" fill="url(#sdTan)" opacity=".9"/>
      <path d="M150 70 C164 78 170 100 168 124 C166 138 160 146 154 148" stroke="#f9d9d4" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/></g>
    <path d="M100 30 C146 30 172 58 172 100 C172 128 162 150 144 164 C130 176 116 182 100 182 C84 182 70 176 56 164 C38 150 28 128 28 100 C28 58 54 30 100 30Z" fill="url(#sdFur)"/>
    <path d="M112 32 C140 34 164 52 168 84 C168 100 160 112 148 116 C136 118 124 110 118 98 C110 84 104 64 104 48 C104 40 106 34 112 32Z" fill="url(#sdTan)"/>
    <path d="M118 40 C138 44 154 58 158 78" stroke="#f8dfb8" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round" filter="url(#pxB1)"/>
    <ellipse cx="86" cy="52" rx="34" ry="14" fill="#fff" opacity=".7" filter="url(#pxB10)"/>
    <path d="M100 44 V74" stroke="#d8c8bc" stroke-width="3" opacity=".5" stroke-linecap="round" filter="url(#pxB1)"/>
    ${sandyEye(72, 100, 13, mood)}${sandyEye(128, 100, 13, mood)}
    ${mood === 'happy' ? `<path d="M56 108 Q72 98 88 108 L90 120 L54 120Z" fill="url(#sdFurU)"/><path d="M112 108 Q128 98 144 108 L146 120 L110 120Z" fill="url(#sdTan)" opacity=".95"/>` : ''}
    <path d="M56 80 Q70 72 86 80" stroke="#8a7064" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".55"/>
    <path d="M114 80 Q130 72 144 80" stroke="#7a4e2a" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".6"/>
    <path d="M66 128 C64 110 136 110 134 128 C138 156 122 172 100 172 C78 172 62 156 66 128Z" fill="#fbf7f3"/>
    <ellipse cx="100" cy="118" rx="26" ry="8" fill="#e8dcd2" opacity=".7" filter="url(#pxB3)"/>
    <g fill="#5a4a48" opacity=".55"><circle cx="78" cy="140" r="1.8"/><circle cx="74" cy="148" r="1.5"/><circle cx="83" cy="150" r="1.7"/><circle cx="86" cy="142" r="1.3"/>
      <circle cx="122" cy="140" r="1.8"/><circle cx="126" cy="148" r="1.5"/><circle cx="117" cy="150" r="1.7"/><circle cx="114" cy="142" r="1.3"/>
      <circle cx="94" cy="110" r="1.4"/><circle cx="106" cy="108" r="1.2"/><circle cx="100" cy="114" r="1.1"/></g>
    <path d="M82 124 C82 110 118 110 118 124 C118 136 108 142 100 142 C92 142 82 136 82 124Z" fill="url(#sdNose)"/>
    <ellipse cx="92" cy="118" rx="8" ry="4" fill="#fff" opacity=".45"/>
    <g fill="#e9a6a6" opacity=".55"><circle cx="104" cy="122" r="2.2"/><circle cx="96" cy="128" r="1.5"/></g>
    <ellipse cx="93" cy="130" rx="3" ry="2.3" fill="#050303"/><ellipse cx="107" cy="130" rx="3" ry="2.3" fill="#050303"/>
    ${mouth}
    <path d="M34 96 C34 60 60 34 100 32" stroke="${RIM}" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round" filter="url(#pxB1)"/>
  </g>`;
}

export const sandy3D = (mood: SandyMood = 'soft') => svg(sandyHead(mood));

/** Sandy sitting, full body, viewBox 0 0 240 320 (same frame as Jerry sitting). */
export function sandySittingArt(mood: SandyMood = 'soft'): string {
  return `
  <g class="sandy-sit">
    <ellipse cx="116" cy="306" rx="92" ry="11" fill="#2a1404" opacity=".26" filter="url(#pxB3)"/>
    <g class="tail"><path d="M64 270 C30 272 18 248 24 226" stroke="url(#sdFur)" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M58 262 C36 262 28 248 30 234" stroke="${RIM}" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/></g>
    <ellipse cx="74" cy="262" rx="46" ry="40" fill="url(#sdFur)"/>
    <path d="M44 236 C58 222 84 222 100 232 C96 250 76 258 56 254 C46 250 42 244 44 236Z" fill="url(#sdTan)"/>
    <ellipse cx="48" cy="300" rx="24" ry="10" fill="#efe6dd"/>
    <path d="M78 150 C58 196 58 252 72 294 L158 294 C172 252 170 196 150 150Z" fill="url(#sdFur)"/>
    <ellipse cx="114" cy="224" rx="32" ry="48" fill="#fff" opacity=".8" filter="url(#pxB6)"/>
    <path d="M78 226 C74 252 76 280 80 298 L106 298 C108 280 108 252 104 226Z" fill="url(#sdFur)"/>
    <path d="M124 228 C122 254 124 280 126 298 L152 298 C154 280 154 254 150 228Z" fill="url(#sdFur)"/>
    <ellipse cx="93" cy="300" rx="18" ry="9" fill="#f4ede6"/><ellipse cx="139" cy="300" rx="18" ry="9" fill="#f4ede6"/>
    <path d="M86 303 v-5 M93 304 v-6 M100 303 v-5 M132 303 v-5 M139 304 v-6 M146 303 v-5" stroke="#b9a89a" stroke-width="2" stroke-linecap="round"/>
    <path d="M84 176 Q116 196 150 176" stroke="#1fb3a6" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="117" cy="198" r="10" fill="url(#pxGold)" stroke="#c9a21e" stroke-width="2.5"/>
    <path d="M113 196 c0-4 4-4 4 0 c0-4 4-4 4 0 c0 4-4 6-4 8 c0-2-4-4-4-8Z" fill="#e0336e"/>
    <g transform="translate(14 -14)">${sandyHead(mood)}</g>
  </g>`;
}
export const sandySitting = (mood: SandyMood = 'soft') => svg(sandySittingArt(mood), '0 0 240 320', 'sandy-sitting');

/** Sandy flopped on her side on her fluffy blanket: covers a 2x2 square. viewBox 0 0 200 200. */
export function sandyFlop(): string {
  return svg(`
    <rect x="4" y="4" width="192" height="192" rx="22" fill="url(#sdBlanket)" stroke="#fff" stroke-width="5"/>
    <g fill="none" stroke="#efe5da" stroke-width="5" opacity=".55" stroke-linecap="round">
      <path d="M14 30 q14 -10 28 0 t28 0 t28 0 t28 0 t28 0 t28 0"/><path d="M14 66 q14 -10 28 0 t28 0 t28 0 t28 0 t28 0 t28 0"/>
      <path d="M14 170 q14 -10 28 0 t28 0 t28 0 t28 0 t28 0 t28 0"/></g>
    <ellipse cx="104" cy="160" rx="84" ry="14" fill="#5a4030" opacity=".3" filter="url(#pxB3)"/>
    <path d="M182 128 C196 112 196 92 186 84" stroke="url(#sdFur)" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M70 104 C70 78 110 70 150 78 C182 84 192 110 186 132 C180 154 150 164 112 162 C84 160 70 136 70 104Z" fill="url(#sdFur)"/>
    <path d="M150 84 C168 88 180 100 182 116 C170 122 154 118 146 106 C142 96 144 88 150 84Z" fill="url(#sdTan)"/>
    <path d="M92 150 C108 156 130 160 160 156 C150 168 116 172 96 166Z" fill="#fff" opacity=".7"/>
    <path d="M84 150 C64 160 46 166 30 164 C24 160 26 154 34 152 C50 150 66 146 80 140Z" fill="url(#sdFur)"/>
    <path d="M100 160 C86 172 66 182 48 182 C42 178 44 172 52 170 C68 166 82 160 94 152Z" fill="url(#sdFur)"/>
    <path d="M150 158 C156 170 170 178 184 178 C188 172 184 168 178 166 C168 162 160 156 156 148Z" fill="url(#sdFur)"/>
    <g transform="translate(-14 40) rotate(-12 80 80) scale(.62)">${sandyHead('sleepy')}</g>
    <text x="146" y="58" font-size="22" font-weight="800" fill="#fff" opacity=".9" font-family="var(--font-display, Fredoka), sans-serif">z</text>
    <text x="164" y="40" font-size="28" font-weight="800" fill="#fff" opacity=".8" font-family="var(--font-display, Fredoka), sans-serif">z</text>
    <g filter="url(#pxShadow)"><path d="M48 18 L152 18 L144 34 L152 50 L48 50 L56 34Z" fill="url(#pxGoldBar)" stroke="#9a5b00" stroke-width="3"/>
    <text x="100" y="42" text-anchor="middle" font-size="22" font-weight="900" fill="#7a2a00" letter-spacing="3" font-family="var(--font-display, Fredoka), sans-serif">WILD</text></g>`, '0 0 200 200', 'sandy-flop');
}

/** The Sandy reel symbol: her head on a soft rose medallion. */
export function sandySymbol(): string {
  return svg(`
    <circle cx="100" cy="98" r="88" fill="url(#sdRose)" opacity=".55"/>
    <g transform="translate(10 6) scale(.9)">${sandyHead('happy')}</g>`);
}

/** The Jerry reel symbol: his head on a gold medallion (matches Sandy's). */
export function jerrySymbol(): string {
  return svg(`
    <circle cx="100" cy="98" r="88" fill="url(#pxGold)" opacity=".5"/>
    <g transform="translate(-6 4) scale(.92)">${jerryHead34('joy')}</g>`);
}

/* ------------------------------------------------------------------ */
/* Coins                                                               */
/* ------------------------------------------------------------------ */

function coinRim(fill: string, edge: string): string {
  return `
    <ellipse cx="100" cy="190" rx="62" ry="7" fill="#2a1404" opacity=".25" filter="url(#pxB3)"/>
    <circle cx="100" cy="98" r="86" fill="${edge}"/>
    <circle cx="100" cy="94" r="84" fill="${fill}"/>
    <circle cx="100" cy="94" r="70" fill="none" stroke="#fff" stroke-width="3" opacity=".55" stroke-dasharray="4 7"/>`;
}
const coinShine = `<ellipse cx="62" cy="40" rx="30" ry="12" fill="#fff" opacity=".55" filter="url(#pxB3)" transform="rotate(-30 62 40)"/>`;

export function coinJerry(): string {
  return svg(`${coinRim('url(#sdCoinGold)', '#a05a00')}
    <g transform="translate(22 18) scale(.66)">${jerryHead34('joy')}</g>${coinShine}`, '0 0 200 200', 'coin coin-j');
}
export function coinSandy(): string {
  return svg(`${coinRim('url(#sdSilver)', '#5b6f8c')}
    <g transform="translate(34 24) scale(.66)">${sandyHead('happy')}</g>${coinShine}`, '0 0 200 200', 'coin coin-s');
}
export function coinBoth(): string {
  return svg(`${coinRim('url(#sdRose)', '#9a2a54')}
    <path d="M100 160 C40 120 30 70 64 56 C82 48 96 60 100 72 C104 60 118 48 136 56 C170 70 160 120 100 160Z" fill="#fff" opacity=".35"/>
    <g transform="translate(4 40) scale(.5)">${jerryHead34('joy')}</g>
    <g transform="translate(96 44) scale(.5)">${sandyHead('happy')}</g>${coinShine}`, '0 0 200 200', 'coin coin-js');
}

/* ------------------------------------------------------------------ */
/* Dog bowls (the "pots")                                              */
/* ------------------------------------------------------------------ */

/** A dog bowl with a name on it; `fill` 0..1 shows a pile of coins. viewBox 0 0 200 140. */
export function dogBowl(who: 'jerry' | 'sandy', fill = 0): string {
  const body = who === 'jerry' ? 'url(#sdRedBowl)' : 'url(#sdTeal)';
  const edge = who === 'jerry' ? '#7a0c12' : '#075550';
  const name = who === 'jerry' ? 'JERRY' : 'SANDY';
  const coin = who === 'jerry' ? 'url(#sdCoinGold)' : 'url(#sdSilver)';
  const pile = Math.max(0, Math.min(1, fill));
  const coins: string[] = [];
  const n = Math.round(pile * 9);
  const spots = [[70, 52], [100, 48], [130, 52], [84, 40], [116, 40], [100, 32], [60, 46], [140, 46], [100, 22]];
  for (let k = 0; k < n; k++) {
    const [x, y] = spots[k];
    coins.push(`<ellipse cx="${x}" cy="${y}" rx="16" ry="7" fill="${coin}" stroke="${who === 'jerry' ? '#a05a00' : '#5b6f8c'}" stroke-width="2"/>`);
  }
  return svg(`
    <ellipse cx="100" cy="128" rx="84" ry="10" fill="#1a0a04" opacity=".3" filter="url(#pxB3)"/>
    <ellipse cx="100" cy="56" rx="84" ry="22" fill="${edge}"/>
    <ellipse cx="100" cy="56" rx="72" ry="16" fill="#3a1a10" opacity=".75"/>
    <g class="bowl-coins">${coins.join('')}</g>
    <path d="M16 56 C20 96 40 122 100 122 C160 122 180 96 184 56 C172 72 140 80 100 80 C60 80 28 72 16 56Z" fill="${body}" stroke="${edge}" stroke-width="3"/>
    <path d="M28 72 C40 84 70 90 100 90" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>
    <text x="100" y="110" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" letter-spacing="2" font-family="var(--font-display, Fredoka), sans-serif" stroke="${edge}" stroke-width="1">${name}</text>`,
  '0 0 200 140', `bowl bowl-${who}`);
}

/** A big "WOOF!" burst for Jerry's bark. */
export function woofBurst(): string {
  return svg(`
    <path d="M100 6 L118 44 L160 22 L148 64 L194 70 L156 96 L190 130 L144 128 L150 176 L112 148 L92 194 L80 148 L36 172 L52 128 L6 120 L44 94 L10 60 L56 62 L50 18 L86 44Z" fill="#ffcf3f" stroke="#c4560a" stroke-width="6" stroke-linejoin="round"/>
    <text x="100" y="116" text-anchor="middle" font-size="44" font-weight="900" fill="#c62828" font-family="var(--font-display, Fredoka), sans-serif" transform="rotate(-8 100 100)">WOOF!</text>`, '0 0 200 200', 'woof');
}

/** The heart between Jerry and Sandy. */
export function loveHeart(): string {
  return svg(`
    <path d="M100 178 C30 128 10 74 46 46 C70 28 92 42 100 62 C108 42 130 28 154 46 C190 74 170 128 100 178Z" fill="url(#pxPink)" stroke="#e0336e" stroke-width="7"/>
    <ellipse cx="70" cy="66" rx="18" ry="10" fill="#fff" opacity=".7" transform="rotate(-30 70 66)"/>`, '0 0 200 200', 'love-heart');
}
