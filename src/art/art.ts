/**
 * All game art, drawn in code as SVG. Nothing is loaded from image files, so it stays
 * sharp on every screen. Shared gradients and patterns live in one hidden <svg> (DEFS),
 * injected once into the page; every symbol references them by id.
 */
import { S } from '../math/symbols';
import * as P from './pixar';

const FAWN = '#c99158';
const FAWN_LIGHT = '#e2b27c';
const FAWN_DARK = '#9b6534';
const EAR = '#3b2a20';
const MUZZLE = '#2d2421';
const RED = '#d92b33';

export const OLD_DEFS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="gFawn" cx="50%" cy="38%" r="65%">
      <stop offset="0" stop-color="#ecc28e"/><stop offset=".55" stop-color="${FAWN}"/><stop offset="1" stop-color="#a86f3c"/>
    </radialGradient>
    <radialGradient id="gGold" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#fff2a8"/><stop offset=".5" stop-color="#ffcf3f"/><stop offset="1" stop-color="#d98f0b"/>
    </radialGradient>
    <linearGradient id="gPink" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd3df"/><stop offset="1" stop-color="#f29bb6"/>
    </linearGradient>
    <linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff5a5f"/><stop offset="1" stop-color="#b3141d"/>
    </linearGradient>
    <linearGradient id="gLens" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7a4a2a"/><stop offset="1" stop-color="#d9a066"/>
    </linearGradient>
    <linearGradient id="gSkin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f9d7bd"/><stop offset="1" stop-color="#efbd9c"/>
    </linearGradient>
    <linearGradient id="gHair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5a3626"/><stop offset="1" stop-color="#3a2116"/>
    </linearGradient>
    <linearGradient id="gShirt" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9db7d6"/><stop offset="1" stop-color="#6f8fb6"/>
    </linearGradient>
    <radialGradient id="gPlate" cx="50%" cy="45%" r="60%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".75" stop-color="#f1f1f4"/><stop offset="1" stop-color="#c9ccd6"/>
    </radialGradient>
    <radialGradient id="gBall" cx="38%" cy="32%" r="70%">
      <stop offset="0" stop-color="#f4ff8a"/><stop offset="1" stop-color="#9fbf1f"/>
    </radialGradient>
    <linearGradient id="gVest" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6634a"/><stop offset="1" stop-color="#d93a24"/>
    </linearGradient>
    <filter id="vblur" x="-5%" y="-25%" width="110%" height="150%"><feGaussianBlur stdDeviation="0 3.2"/></filter>
    <pattern id="pSequin" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="url(#gVest)"/>
      <circle cx="2" cy="2" r="1.6" fill="#ff8f78" opacity=".55"/>
      <circle cx="6" cy="6" r="1.6" fill="#c32f1b" opacity=".45"/>
      <circle cx="6" cy="2" r=".9" fill="#fff" opacity=".35"/>
    </pattern>
  </defs>
</svg>`;

/** All shared gradients and filters (original + Pixar-style). */
export const DEFS = OLD_DEFS + P.PX_DEFS;

const svg = (inner: string, viewBox = '0 0 200 200', cls = '') =>
  `<svg viewBox="${viewBox}" class="${cls}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

/* ---------------------------------------------------------------- */
/* Jerry                                                             */
/* ---------------------------------------------------------------- */

/** Jerry's face, front view. `mood` changes the mouth; `wink` closes one eye. */
export function jerryFace(mood: 'worried' | 'happy' | 'munch' = 'worried'): string {
  const mouth =
    mood === 'happy'
      ? `<path d="M84 133 Q100 150 116 133 Q112 156 100 158 Q88 156 84 133Z" fill="#7a1f2b"/>
         <path d="M90 145 Q100 166 110 145 Q106 140 100 141 Q94 140 90 145Z" fill="#ef6f86"/>`
      : mood === 'munch'
        ? `<ellipse cx="100" cy="140" rx="11" ry="8" fill="#7a1f2b"/><path d="M93 138 h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M100 124 V132 M87 134 Q100 141 113 134" stroke="#140d0b" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  return `
  <g class="jerry-face">
    <path d="M100 36 C143 36 170 62 171 101 C172 139 148 172 100 175 C52 172 28 139 29 101 C30 62 57 36 100 36Z" fill="url(#gFawn)"/>
    <path class="ear-l" d="M60 46 C40 38 20 46 14 66 C22 76 36 84 50 88 C47 72 52 57 60 46Z" fill="${EAR}"/>
    <path class="ear-r" d="M140 46 C160 38 180 46 186 66 C178 76 164 84 150 88 C153 72 148 57 140 46Z" fill="${EAR}"/>
    <path d="M60 46 C54 54 50 64 50 74" stroke="#5b4334" stroke-width="3" fill="none"/>
    <path d="M140 46 C146 54 150 64 150 74" stroke="#5b4334" stroke-width="3" fill="none"/>
    <ellipse cx="62" cy="128" rx="20" ry="16" fill="${FAWN_LIGHT}" opacity=".55"/>
    <ellipse cx="138" cy="128" rx="20" ry="16" fill="${FAWN_LIGHT}" opacity=".55"/>
    <path d="M86 66 Q100 74 114 66 M92 74 Q100 79 108 74" stroke="${FAWN_DARK}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M100 70 V86" stroke="${FAWN_DARK}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
    <ellipse cx="71" cy="98" rx="24" ry="21" fill="#8a5a33" opacity=".55"/>
    <ellipse cx="129" cy="98" rx="24" ry="21" fill="#8a5a33" opacity=".55"/>
    <g class="eyes">
      <circle cx="71" cy="98" r="17" fill="#1c100a"/>
      <circle cx="129" cy="98" r="17" fill="#1c100a"/>
      <circle cx="71" cy="99" r="12" fill="#3d2414"/>
      <circle cx="129" cy="99" r="12" fill="#3d2414"/>
      <circle cx="65" cy="92" r="5.5" fill="#fff"/><circle cx="123" cy="92" r="5.5" fill="#fff"/>
      <circle cx="76" cy="105" r="2.2" fill="#fff" opacity=".8"/><circle cx="134" cy="105" r="2.2" fill="#fff" opacity=".8"/>
    </g>
    <path d="M56 76 Q66 70 80 75 M144 76 Q134 70 120 75" stroke="#4a2c18" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M66 120 C66 104 134 104 134 120 C137 146 122 163 100 163 C78 163 63 146 66 120Z" fill="${MUZZLE}"/>
    <path d="M80 156 Q100 170 120 156 Q112 166 100 167 Q88 166 80 156Z" fill="#9c958f" opacity=".85"/>
    <path d="M86 113 C86 104 114 104 114 113 C114 121 106 126 100 126 C94 126 86 121 86 113Z" fill="#6b4743"/>
    <ellipse cx="96" cy="109" rx="5" ry="3" fill="#b08480" opacity=".8"/>
    <circle cx="94" cy="116" r="2.4" fill="#1a1110"/><circle cx="106" cy="116" r="2.4" fill="#1a1110"/>
    ${mouth}
    <path d="M74 128 l-10 2 M74 134 l-10 5 M126 128 l10 2 M126 134 l10 5" stroke="#d7d0c8" stroke-width="1.3" opacity=".7"/>
  </g>`;
}

/** Jerry symbol: his face on its own. */
export const jerrySymbol = () => svg(jerryFace('worried'));

/** Red sequin vest as seen on Jerry's chest (used by the wild). */
const vestOnChest = `
  <path d="M40 166 C46 132 70 120 100 120 C130 120 154 132 160 166Z" fill="url(#pSequin)" stroke="#c9341f" stroke-width="6" stroke-linejoin="round"/>
  <path d="M68 124 C82 136 118 136 132 124" stroke="#2b56b3" stroke-width="7" fill="none" stroke-linecap="round"/>
  <circle cx="68" cy="148" r="9" fill="#f4f4f6" stroke="#d9d9de" stroke-width="2"/>
  <circle cx="100" cy="137" r="5" fill="none" stroke="#cfd4dc" stroke-width="3"/>
  <circle cx="101" cy="150" r="9" fill="#f2e04a" stroke="#c9b21e" stroke-width="2"/>`;

/** Wild: Jerry wearing his red sequin vest, with a WILD banner. */
export function wildSymbol(mult?: number): string {
  const badge = mult && mult > 1
    ? `<g class="mult-badge"><circle cx="164" cy="38" r="26" fill="#2a8c46" stroke="#fff" stroke-width="4"/>
       <text x="164" y="47" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">x${mult}</text></g>`
    : '';
  return svg(`
    ${vestOnChest}
    <g transform="translate(30 -10) scale(.7)">${jerryFace('happy')}</g>
    <g transform="translate(0 4)">
      <path d="M18 158 L182 158 L172 178 L182 198 L18 198 L28 178Z" fill="url(#gGold)" stroke="#9a5b00" stroke-width="3"/>
      <text x="100" y="188" text-anchor="middle" font-size="34" font-weight="900" fill="#7a2a00" letter-spacing="4">WILD</text>
    </g>
    ${badge}`);
}

/** Jerry galloping, side view facing right. Leg/ear/tail classes are animated in CSS. */
export function jerryRunning(): string {
  return svg(`
    <g class="run-body">
      <g class="tail"><path d="M62 76 C40 70 34 46 52 38 C68 32 78 50 66 58 C60 62 53 56 57 50" stroke="${FAWN}" stroke-width="13" fill="none" stroke-linecap="round"/></g>
      <g class="leg leg-bf"><rect x="72" y="96" width="17" height="52" rx="8.5" fill="${FAWN_DARK}"/><ellipse cx="80" cy="148" rx="11" ry="6" fill="#7d4d26"/></g>
      <g class="leg leg-ff"><rect x="150" y="96" width="17" height="52" rx="8.5" fill="${FAWN_DARK}"/><ellipse cx="158" cy="148" rx="11" ry="6" fill="#7d4d26"/></g>
      <ellipse cx="118" cy="92" rx="64" ry="33" fill="url(#pxHead)"/>
      <ellipse cx="124" cy="108" rx="44" ry="14" fill="${FAWN_LIGHT}" opacity=".7"/>
      <path d="M86 63 C110 56 150 56 170 68 L172 114 C152 124 112 124 90 118 C84 100 82 80 86 63Z" fill="url(#pxMesh)" stroke="#c9341f" stroke-width="6" stroke-linejoin="round"/>
      <path d="M164 66 C170 74 172 82 172 90" stroke="#2b56b3" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="146" cy="96" r="9" fill="#f4f4f6" stroke="#d9d9de" stroke-width="2"/>
      <circle cx="170" cy="96" r="4.5" fill="none" stroke="#cfd4dc" stroke-width="2.5"/>
      <circle cx="171" cy="107" r="7.5" fill="#f2e04a" stroke="#c9b21e" stroke-width="2"/>
      <g class="leg leg-bn"><rect x="86" y="98" width="18" height="54" rx="9" fill="${FAWN}"/><ellipse cx="95" cy="152" rx="12" ry="6.5" fill="${FAWN_LIGHT}"/></g>
      <g class="leg leg-fn"><rect x="164" y="98" width="18" height="54" rx="9" fill="${FAWN}"/><ellipse cx="173" cy="152" rx="12" ry="6.5" fill="${FAWN_LIGHT}"/></g>
      <g class="run-head">
        <circle cx="196" cy="60" r="35" fill="url(#pxHead)"/>
        <g class="run-ear"><path d="M178 30 C162 22 150 30 150 48 C158 56 168 60 178 60 C176 48 176 38 178 30Z" fill="${EAR}"/></g>
        <path d="M206 64 C206 52 236 50 240 62 C244 78 232 92 214 92 C204 90 204 76 206 64Z" fill="url(#pxMuzzle)"/>
        <ellipse cx="238" cy="62" rx="8" ry="6.5" fill="url(#pxNose)"/><ellipse cx="236" cy="59" rx="3" ry="2" fill="#fff" opacity=".6"/>
        <circle cx="205" cy="50" r="11" fill="#120804"/><circle cx="206" cy="51" r="8" fill="url(#pxIris)"/><circle cx="206" cy="52" r="4" fill="#070302"/><circle cx="202" cy="46" r="3.8" fill="#fff"/><circle cx="209" cy="55" r="1.6" fill="#fff" opacity=".8"/>
        <path d="M192 38 Q202 34 212 40" stroke="#4a2c18" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path class="run-tongue" d="M216 88 C214 102 220 112 228 110 C234 108 234 98 230 88Z" fill="#ef6f86"/>
      </g>
    </g>`, '0 0 260 170', 'jerry-run');
}

/* ---------------------------------------------------------------- */
/* The dog-park pack that chases Jerry in the Lucky Run               */
/* ---------------------------------------------------------------- */

export interface Breed {
  name: string;
  body: string; // coat
  dark: string; // far legs / shading
  belly: string;
  ear: string;
  earUp?: boolean;
  muzzle: string;
  tail: 'curl' | 'straight' | 'fluffy' | 'stub';
  spots?: string;
  legs?: number; // leg length scale (corgi = short)
  fluff?: boolean; // poodle pom-poms
  collar: string;
}

export const BREEDS: Breed[] = [
  { name: 'Golden Retriever', body: '#e0a54a', dark: '#b97e2c', belly: '#f2c77a', ear: '#c88a33', muzzle: '#e9b766', tail: 'fluffy', collar: '#2f7fd1' },
  { name: 'Dalmatian', body: '#f7f5f0', dark: '#d9d4ca', belly: '#ffffff', ear: '#2a2a2a', muzzle: '#f7f5f0', tail: 'straight', spots: '#222', collar: '#d92b33' },
  { name: 'Black Lab', body: '#2c2724', dark: '#1a1614', belly: '#3b3430', ear: '#1f1a18', muzzle: '#3b3430', tail: 'straight', collar: '#ffcf3f' },
  { name: 'Corgi', body: '#e08a3c', dark: '#b8692a', belly: '#fff3e6', ear: '#e08a3c', earUp: true, muzzle: '#fff3e6', tail: 'stub', legs: 0.55, collar: '#3fbf6a' },
  { name: 'Husky', body: '#8d96a3', dark: '#646c78', belly: '#f2f4f7', ear: '#5d6570', earUp: true, muzzle: '#f2f4f7', tail: 'curl', collar: '#ff8fb1' },
  { name: 'Poodle', body: '#f3e3cf', dark: '#d8c3a8', belly: '#fbf1e4', ear: '#e8d2b6', muzzle: '#f3e3cf', tail: 'fluffy', fluff: true, collar: '#a777d6' },
  { name: 'Beagle', body: '#c47a3a', dark: '#94582a', belly: '#fbf6ee', ear: '#7a4520', muzzle: '#fbf6ee', tail: 'straight', spots: '#3a2a20', collar: '#2f7fd1' },
];

/** A generic dog galloping right, side view (same moving parts and classes as running Jerry). */
export function dogRunning(b: Breed): string {
  const L = b.legs ?? 1;
  const legH = 50 * L;
  const legY = 96;
  const footY = legY + legH;
  const tail =
    b.tail === 'curl' ? `<path d="M60 74 C40 70 36 46 54 40 C70 36 76 54 64 60" stroke="${b.body}" stroke-width="14" fill="none" stroke-linecap="round"/>`
    : b.tail === 'fluffy' ? `<path d="M62 80 C40 76 24 66 14 50" stroke="${b.body}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M40 72 C30 66 22 60 16 52" stroke="${b.belly}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`
    : b.tail === 'stub' ? `<ellipse cx="58" cy="78" rx="10" ry="8" fill="${b.body}"/>`
    : `<path d="M62 80 C44 76 30 68 20 56" stroke="${b.body}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  const leg = (cls: string, x: number, fill: string, foot: string) =>
    `<g class="leg ${cls}"><rect x="${x}" y="${legY}" width="17" height="${legH}" rx="8.5" fill="${fill}"/><ellipse cx="${x + 8.5}" cy="${footY}" rx="11" ry="6" fill="${foot}"/>${b.fluff ? `<circle cx="${x + 8.5}" cy="${footY - 6}" r="11" fill="${b.belly}"/>` : ''}</g>`;
  const spots = b.spots
    ? `<g fill="${b.spots}" opacity=".9"><circle cx="96" cy="78" r="7"/><circle cx="124" cy="96" r="5"/><circle cx="146" cy="76" r="8"/><circle cx="110" cy="104" r="4"/><circle cx="160" cy="98" r="5"/></g>` : '';
  const ear = b.earUp
    ? `<g class="run-ear"><path d="M182 34 L176 2 L200 26Z" fill="${b.ear}"/><path d="M184 28 L180 10 L194 24Z" fill="#f6c6c0" opacity=".8"/></g>`
    : `<g class="run-ear"><path d="M184 30 C168 24 158 34 160 56 C168 64 178 66 186 62 C182 50 182 40 184 30Z" fill="${b.ear}"/></g>`;
  return svg(`
    <g class="run-body">
      <g class="tail">${tail}</g>
      ${leg('leg-bf', 72, b.dark, b.dark)}
      ${leg('leg-ff', 150, b.dark, b.dark)}
      <ellipse cx="118" cy="${92 - (1 - L) * 10}" rx="64" ry="31" fill="${b.body}"/>
      ${b.fluff ? `<circle cx="78" cy="80" r="22" fill="${b.belly}"/><circle cx="160" cy="76" r="26" fill="${b.belly}"/>` : ''}
      <ellipse cx="124" cy="${106 - (1 - L) * 10}" rx="44" ry="12" fill="${b.belly}" opacity=".85"/>
      ${spots}
      ${leg('leg-bn', 86, b.body, b.belly)}
      ${leg('leg-fn', 164, b.body, b.belly)}
      <path d="M160 66 C168 72 172 80 172 90" stroke="${b.collar}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <g class="run-head">
        <circle cx="194" cy="58" r="30" fill="${b.body}"/>
        ${b.fluff ? `<circle cx="190" cy="32" r="18" fill="${b.belly}"/>` : ''}
        ${ear}
        <path d="M204 56 C210 46 238 48 244 60 C248 74 236 84 216 84 C206 82 202 68 204 56Z" fill="${b.muzzle}"/>
        <ellipse cx="243" cy="58" rx="7.5" ry="6" fill="#1d1715"/>
        <circle cx="204" cy="48" r="7" fill="#1c100a"/><circle cx="202" cy="45" r="2.6" fill="#fff"/>
        ${b.spots ? `<circle cx="214" cy="40" r="4" fill="${b.spots}"/>` : ''}
        <path class="run-tongue" d="M220 82 C218 96 224 104 231 102 C236 100 236 92 233 82Z" fill="#ef6f86"/>
      </g>
    </g>`, '-10 -10 270 180', 'jerry-run dog-run');
}

/** Jerry sitting up tall in his vest: the wild that fills all of reel 1 in Heart Link. */
export function jerryTall(): string {
  return svg(`
    <rect x="6" y="6" width="188" height="788" rx="26" fill="url(#gGold)" stroke="#a65f00" stroke-width="8"/>
    <rect x="22" y="22" width="156" height="756" rx="18" fill="#fff6e0" opacity=".55"/>
    <path d="M150 520 C196 500 196 440 168 430 C150 424 142 444 156 452" stroke="${FAWN}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M52 330 C40 420 44 560 60 640 L140 640 C156 560 160 420 148 330Z" fill="url(#gFawn)"/>
    <ellipse cx="100" cy="560" rx="38" ry="70" fill="${FAWN_LIGHT}" opacity=".55"/>
    <path d="M46 300 C60 270 140 270 154 300 C164 340 160 400 150 440 C120 456 80 456 50 440 C40 400 36 340 46 300Z" fill="url(#pSequin)" stroke="#c9341f" stroke-width="7" stroke-linejoin="round"/>
    <path d="M62 292 C80 312 120 312 138 292" stroke="#2b56b3" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="72" cy="360" r="13" fill="#f4f4f6" stroke="#d9d9de" stroke-width="3"/>
    <circle cx="100" cy="322" r="7" fill="none" stroke="#cfd4dc" stroke-width="4"/>
    <circle cx="101" cy="342" r="13" fill="#f2e04a" stroke="#c9b21e" stroke-width="3"/>
    <rect x="62" y="470" width="26" height="200" rx="13" fill="url(#gFawn)"/>
    <rect x="112" y="470" width="26" height="200" rx="13" fill="url(#gFawn)"/>
    <ellipse cx="74" cy="672" rx="20" ry="12" fill="${FAWN_LIGHT}"/><ellipse cx="126" cy="672" rx="20" ry="12" fill="${FAWN_LIGHT}"/>
    <path d="M66 676 v-8 M74 678 v-9 M82 676 v-8 M118 676 v-8 M126 678 v-9 M134 676 v-8" stroke="#9b6534" stroke-width="2.5" stroke-linecap="round"/>
    <g transform="translate(0 60)">${jerryFace('happy')}</g>
    <path d="M14 708 L186 708 L176 734 L186 760 L14 760 L24 734Z" fill="url(#gGold)" stroke="#9a5b00" stroke-width="4"/>
    <text x="100" y="747" text-anchor="middle" font-size="36" font-weight="900" fill="#7a2a00" letter-spacing="4" font-family="Fredoka, sans-serif">WILD</text>`, '0 0 200 800', 'jerry-tall');
}

/** Mama waiting on reel 5 with her multiplier. */
export function mamaTile(mult: number): string {
  return svg(`
    <circle cx="100" cy="96" r="88" fill="#ffe3ec" stroke="#e0336e" stroke-width="7"/>
    <g transform="translate(14 8) scale(.86)">${mamaFace()}</g>
    <g><rect x="52" y="150" width="96" height="44" rx="22" fill="#e0336e" stroke="#fff" stroke-width="4"/>
    <text x="100" y="183" text-anchor="middle" font-size="32" font-weight="800" fill="#fff" font-family="Fredoka, sans-serif">x${mult}</text></g>`);
}

/** Jerry's head on its own, for the "Jers!" peek (ears are animated separately). */
export function jerryPeek(): string {
  return svg(jerryFace('worried'), '0 20 200 165', 'jerry-peek');
}

/* ---------------------------------------------------------------- */
/* Mama                                                              */
/* ---------------------------------------------------------------- */

export function mamaFace(): string {
  return `
  <g class="mama">
    <path d="M36 196 C26 128 34 50 100 38 C166 50 174 128 164 196Z" fill="url(#gHair)"/>
    <path d="M28 200 C36 166 66 152 100 152 C134 152 164 166 172 200Z" fill="url(#gShirt)"/>
    <path d="M78 154 L100 186 L122 154 L112 150 L100 164 L88 150Z" fill="#f5f2ea"/>
    <path d="M70 156 L100 186 L86 196 L62 166Z M130 156 L100 186 L114 196 L138 166Z" fill="#b4c8e0" stroke="#5f7ea6" stroke-width="2"/>
    <rect x="88" y="132" width="24" height="26" rx="8" fill="#ebb594"/>
    <ellipse cx="100" cy="100" rx="43" ry="50" fill="url(#gSkin)"/>
    <ellipse cx="57" cy="104" rx="6" ry="10" fill="#ebb594"/><ellipse cx="143" cy="104" rx="6" ry="10" fill="#ebb594"/>
    <circle cx="57" cy="114" r="2.6" fill="#ffd34d"/><circle cx="143" cy="114" r="2.6" fill="#ffd34d"/>
    <path d="M56 98 C52 62 74 44 104 44 C134 44 150 62 146 96 C138 74 120 64 94 66 C78 68 64 78 56 98Z" fill="url(#gHair)"/>
    <path d="M58 92 C50 122 52 154 60 182 L44 186 C36 146 40 112 58 92Z" fill="url(#gHair)"/>
    <path d="M144 92 C152 122 150 154 142 182 L158 186 C166 146 162 112 144 92Z" fill="url(#gHair)"/>
    <g class="aviators">
      <path d="M64 54 C64 46 92 44 94 54 C96 66 82 72 74 70 C66 68 64 62 64 54Z" fill="url(#gLens)" stroke="#e0b44c" stroke-width="3"/>
      <path d="M136 54 C136 46 108 44 106 54 C104 66 118 72 126 70 C134 68 136 62 136 54Z" fill="url(#gLens)" stroke="#e0b44c" stroke-width="3"/>
      <path d="M94 52 Q100 48 106 52" stroke="#e0b44c" stroke-width="3" fill="none"/>
      <path d="M70 52 l8 -3" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>
    </g>
    <path d="M70 88 Q80 82 90 87 M110 87 Q120 82 130 88" stroke="#4a2c1f" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M70 100 Q80 92 90 100 Q80 106 70 100Z" fill="#fff"/>
    <path d="M110 100 Q120 92 130 100 Q120 106 110 100Z" fill="#fff"/>
    <circle cx="80" cy="99.5" r="4.6" fill="#5e9a52"/><circle cx="120" cy="99.5" r="4.6" fill="#5e9a52"/>
    <circle cx="80" cy="99.5" r="2.2" fill="#1d2630"/><circle cx="120" cy="99.5" r="2.2" fill="#1d2630"/>
    <circle cx="81.5" cy="98" r="1.2" fill="#fff"/><circle cx="121.5" cy="98" r="1.2" fill="#fff"/>
    <path d="M68 99 Q80 89 92 99 M108 99 Q120 89 132 99" stroke="#2e1d14" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M71 106 Q80 110 89 106 M111 106 Q120 110 129 106" stroke="#d99a86" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M98 104 Q95 116 99 120 Q103 121 105 118" stroke="#d1977c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="72" cy="120" rx="10" ry="6" fill="#f08e8e" opacity=".45"/><ellipse cx="128" cy="120" rx="10" ry="6" fill="#f08e8e" opacity=".45"/>
    <path d="M78 126 Q100 152 122 126 Q100 134 78 126Z" fill="#fff" stroke="#c9566a" stroke-width="3" stroke-linejoin="round"/>
    <path d="M80 127 Q100 133 120 127" stroke="#e8e2dc" stroke-width="1.5" fill="none"/>
  </g>`;
}

export const mamaSymbol = () => svg(mamaFace());

/* ---------------------------------------------------------------- */
/* Other premiums                                                    */
/* ---------------------------------------------------------------- */

/** Jerry's coral harness vest: soft textured mesh, padded edges, white patch, ring and yellow tag. */
export function vestSymbol(): string {
  return svg(`
    <path d="M52 44 C74 28 126 28 148 44 C164 62 172 92 166 124 C158 156 132 176 100 178 C68 176 42 156 34 124 C28 92 36 62 52 44Z" fill="url(#pSequin)" stroke="#c9341f" stroke-width="10" stroke-linejoin="round"/>
    <path d="M52 44 C74 28 126 28 148 44 C164 62 172 92 166 124 C158 156 132 176 100 178 C68 176 42 156 34 124 C28 92 36 62 52 44Z" fill="none" stroke="#ff8a72" stroke-width="3" opacity=".6"/>
    <path d="M66 44 C82 64 118 64 134 44" stroke="#2b56b3" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M70 48 C84 64 116 64 130 48" stroke="#5f8ae0" stroke-width="3" fill="none" stroke-dasharray="4 5" stroke-linecap="round"/>
    <path d="M40 92 C46 98 52 100 58 98 M160 92 C154 98 148 100 142 98" stroke="#b02a17" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
    <circle cx="66" cy="112" r="17" fill="#f4f4f6" stroke="#d9d9de" stroke-width="3"/>
    <circle cx="61" cy="107" r="5" fill="#fff"/>
    <circle cx="104" cy="70" r="9" fill="none" stroke="#cfd4dc" stroke-width="4.5"/>
    <circle cx="104" cy="70" r="9" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/>
    <rect x="110" y="96" width="12" height="22" rx="4" fill="#c9ced6" stroke="#8a919c" stroke-width="2" transform="rotate(14 116 107)"/>
    <circle cx="106" cy="98" r="19" fill="#f2e04a" stroke="#c9b21e" stroke-width="3"/>
    <ellipse cx="100" cy="92" rx="6" ry="4" fill="#fffbd0" opacity=".8"/>
    <path d="M104 79 L104 80" stroke="#cfd4dc" stroke-width="4" stroke-linecap="round"/>`);
}

export function oohLaLaHeart(small = false): string {
  return svg(`
    ${small ? '' : '<path d="M100 66 C94 34 118 18 122 36 C124 46 112 50 104 60" stroke="#f3ead8" stroke-width="6" fill="none" stroke-linecap="round"/>'}
    <path d="M100 176 C38 134 18 98 28 68 C38 38 80 34 100 64 C120 34 162 38 172 68 C182 98 162 134 100 176Z" fill="url(#gPink)" stroke="#f7c9d6" stroke-width="7" stroke-dasharray="3 4" stroke-linejoin="round"/>
    <path d="M52 64 C60 54 74 54 82 62" stroke="#fff" stroke-width="6" fill="none" opacity=".55" stroke-linecap="round"/>
    <g font-weight="800" fill="#e0336e" text-anchor="middle" font-family="Fredoka, 'Arial Rounded MT Bold', sans-serif">
      <text x="100" y="108" font-size="34" letter-spacing="2">OOH</text>
      <text x="100" y="144" font-size="32" letter-spacing="2">LA LA</text>
    </g>`);
}

/* ---------------------------------------------------------------- */
/* Low symbols: everyday dog things                                  */
/* ---------------------------------------------------------------- */

export const boneSymbol = () => svg(`
  <g transform="rotate(-28 100 100)">
    <rect x="52" y="86" width="96" height="28" rx="10" fill="#f6ecd8" stroke="#bfa57c" stroke-width="5"/>
    <circle cx="50" cy="82" r="20" fill="#f6ecd8" stroke="#bfa57c" stroke-width="5"/><circle cx="50" cy="118" r="20" fill="#f6ecd8" stroke="#bfa57c" stroke-width="5"/>
    <circle cx="150" cy="82" r="20" fill="#f6ecd8" stroke="#bfa57c" stroke-width="5"/><circle cx="150" cy="118" r="20" fill="#f6ecd8" stroke="#bfa57c" stroke-width="5"/>
    <rect x="50" y="89" width="100" height="22" fill="#f6ecd8"/>
    <path d="M60 94 h70" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  </g>`);

export const ballSymbol = () => svg(`
  <circle cx="100" cy="100" r="62" fill="url(#gBall)" stroke="#7f9a14" stroke-width="4"/>
  <path d="M48 66 C80 84 80 116 48 134" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M152 66 C120 84 120 116 152 134" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="80" cy="66" rx="14" ry="8" fill="#fff" opacity=".45"/>`);

export const bowlSymbol = () => svg(`
  <g fill="#8b5a2b"><circle cx="72" cy="86" r="11"/><circle cx="92" cy="80" r="11"/><circle cx="112" cy="82" r="11"/><circle cx="130" cy="88" r="11"/><circle cx="100" cy="92" r="11"/><circle cx="82" cy="94" r="10"/><circle cx="120" cy="96" r="10"/></g>
  <g fill="#a8723c"><circle cx="88" cy="76" r="5"/><circle cx="118" cy="80" r="5"/></g>
  <path d="M34 96 L166 96 L150 156 C146 166 54 166 50 156Z" fill="url(#gRed)" stroke="#8a0e15" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="100" cy="96" rx="66" ry="10" fill="#ff7b7f" stroke="#8a0e15" stroke-width="4"/>
  <text x="100" y="138" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" letter-spacing="2" font-family="Fredoka, sans-serif">JERRY</text>`);

export const leashSymbol = () => svg(`
  <path d="M60 44 C30 50 26 96 56 104 C84 112 120 96 132 120 C142 140 120 158 100 150" stroke="#2f7fd1" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M60 44 C30 50 26 96 56 104" stroke="#7fb8f0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M46 32 C70 20 94 30 92 50 C90 66 66 70 52 60" stroke="#1d5a9a" stroke-width="12" fill="none" stroke-linecap="round"/>
  <rect x="88" y="144" width="22" height="30" rx="6" fill="#c9ced6" stroke="#7c8490" stroke-width="3"/>
  <path d="M99 174 C86 176 86 192 99 192 C112 192 112 176 99 174Z" fill="none" stroke="#7c8490" stroke-width="5"/>`);

export const hydrantSymbol = () => svg(`
  <rect x="62" y="166" width="76" height="14" rx="4" fill="#8a0e15"/>
  <path d="M70 76 C70 44 130 44 130 76 L134 168 L66 168Z" fill="url(#gRed)" stroke="#8a0e15" stroke-width="4" stroke-linejoin="round"/>
  <rect x="62" y="70" width="76" height="14" rx="5" fill="#ff6f72" stroke="#8a0e15" stroke-width="4"/>
  <rect x="92" y="30" width="16" height="16" rx="4" fill="#ff6f72" stroke="#8a0e15" stroke-width="4"/>
  <rect x="44" y="104" width="24" height="24" rx="6" fill="#ff6f72" stroke="#8a0e15" stroke-width="4"/>
  <rect x="132" y="104" width="24" height="24" rx="6" fill="#ff6f72" stroke="#8a0e15" stroke-width="4"/>
  <circle cx="100" cy="116" r="15" fill="#c21a22" stroke="#8a0e15" stroke-width="4"/>
  <path d="M82 90 V156" stroke="#fff" stroke-width="5" opacity=".35" stroke-linecap="round"/>`);

/* ---------------------------------------------------------------- */
/* Specials                                                          */
/* ---------------------------------------------------------------- */

const pawPrint = (fill: string) => `
  <ellipse cx="100" cy="118" rx="30" ry="25" fill="${fill}"/>
  <ellipse cx="66" cy="88" rx="12" ry="15" fill="${fill}" transform="rotate(-20 66 88)"/>
  <ellipse cx="88" cy="70" rx="12" ry="16" fill="${fill}"/>
  <ellipse cx="112" cy="70" rx="12" ry="16" fill="${fill}"/>
  <ellipse cx="134" cy="88" rx="12" ry="15" fill="${fill}" transform="rotate(20 134 88)"/>`;

export const pawSymbol = () => svg(`
  <circle cx="100" cy="100" r="78" fill="url(#gGold)" stroke="#a65f00" stroke-width="6"/>
  <circle cx="100" cy="100" r="64" fill="none" stroke="#fff3b0" stroke-width="3" stroke-dasharray="4 7"/>
  ${pawPrint('#6b3b12')}
  <path d="M40 60 a70 70 0 0 1 50 -36" stroke="#fff" stroke-width="7" fill="none" opacity=".6" stroke-linecap="round"/>`);

export type Dish = P.PxDish;

const dishArt: Record<string, string> = {
  bacon: `<g transform="translate(0 -6)">
    <path d="M58 90 C70 80 80 100 92 90 C104 80 114 100 126 90 C134 84 140 88 144 92 L144 104 C138 100 134 98 126 104 C114 114 104 94 92 104 C80 114 70 94 58 104Z" fill="#b8432c"/>
    <path d="M58 94 C70 84 80 104 92 94 C104 84 114 104 126 94" stroke="#f3c2a0" stroke-width="4" fill="none"/>
    <path d="M56 112 C68 102 78 122 90 112 C102 102 112 122 124 112 C132 106 138 110 142 114 L142 126 C136 122 132 120 124 126 C112 136 102 116 90 126 C78 136 68 116 56 126Z" fill="#c8513a"/>
    <path d="M56 117 C68 107 78 127 90 117 C102 107 112 127 124 117" stroke="#f3c2a0" stroke-width="4" fill="none"/></g>`,
  hotdog: `<g transform="rotate(-12 100 100)">
    <rect x="46" y="94" width="108" height="30" rx="15" fill="#e6b067"/>
    <rect x="40" y="88" width="120" height="22" rx="11" fill="#b8432c"/>
    <path d="M52 99 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#ffd23a" stroke-width="4" fill="none"/>
    <rect x="46" y="104" width="108" height="20" rx="10" fill="#f0c27f"/></g>`,
  burger: `<g>
    <path d="M52 92 C52 60 148 60 148 92Z" fill="#e9a14a"/>
    <g fill="#fff6d8"><ellipse cx="80" cy="76" rx="3" ry="2"/><ellipse cx="100" cy="70" rx="3" ry="2"/><ellipse cx="120" cy="76" rx="3" ry="2"/></g>
    <path d="M48 94 L152 94 L146 102 L54 102Z" fill="#6cc04a"/>
    <path d="M50 100 L150 100 L136 110 L120 102 L104 112 L90 102 L74 110Z" fill="#ffd23a"/>
    <rect x="50" y="104" width="100" height="14" rx="7" fill="#7a3e1e"/>
    <path d="M52 120 L148 120 C148 136 52 136 52 120Z" fill="#e9a14a"/></g>`,
  steak: `<g>
    <path d="M58 82 C64 60 120 56 140 72 C160 88 150 126 120 132 C90 138 50 120 58 82Z" fill="#9a3a26" stroke="#5e1f12" stroke-width="4"/>
    <path d="M70 86 C76 72 116 68 130 80 C142 92 134 116 114 120 C92 124 64 110 70 86Z" fill="#c9533a"/>
    <path d="M78 92 l40 18 M84 82 l40 18 M76 104 l30 14" stroke="#7a2614" stroke-width="3" opacity=".7"/>
    <path d="M128 104 C140 102 146 112 140 118 C150 122 146 134 136 130 C130 138 120 132 124 124 C116 120 120 106 128 104Z" fill="#f6ecd8" stroke="#bfa57c" stroke-width="3"/></g>`,
  cake: `<g>
    <path d="M56 100 L144 100 L144 136 L56 136Z" fill="#fff0d6"/>
    <path d="M56 110 h88 M56 124 h88" stroke="#f29bb6" stroke-width="6"/>
    <path d="M52 100 C52 80 148 80 148 100 C140 108 130 98 122 106 C114 112 106 100 98 106 C90 112 80 100 72 106 C64 110 58 104 52 100Z" fill="#ff8fb1"/>
    <circle cx="100" cy="74" r="10" fill="#e8243c"/><path d="M100 64 C102 54 110 50 114 48" stroke="#3f8a2e" stroke-width="3" fill="none"/>
    <path d="M68 92 l2 -6 M88 88 l1 -6 M112 88 l1 -6 M132 92 l2 -6" stroke="#ffd23a" stroke-width="4" stroke-linecap="round"/></g>`,
};

/** A food plate: the dish shows how valuable it is (value text is added in HTML). */
export function plateSymbol(dish: string): string {
  return svg(`
    <ellipse cx="100" cy="108" rx="84" ry="60" fill="url(#gPlate)" stroke="#a9adbb" stroke-width="4"/>
    <ellipse cx="100" cy="106" rx="60" ry="40" fill="none" stroke="#dfe2ea" stroke-width="4"/>
    <g transform="translate(0 4)">${dishArt[dish]}</g>`);
}

/** Treats Jerry eats in the Hungry Jerry Walk. `variant` picks one of a few looks. */
export function treatSymbol(variant: number): string {
  const v = ((variant % 4) + 4) % 4;
  const art = [
    // chicken drumstick
    `<path d="M70 70 C96 40 146 60 140 100 C136 126 108 132 92 122 L76 138 C80 152 64 160 58 150 C46 154 40 138 52 134 C46 124 60 116 66 124 L80 108 C66 96 60 82 70 70Z" fill="#c8722e" stroke="#7a3e14" stroke-width="4"/>
     <path d="M84 72 C100 60 126 70 124 88" stroke="#f0b06a" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    // cheese wedge
    `<path d="M40 130 L160 130 L160 94 L60 64Z" fill="#ffcf3f" stroke="#c28a00" stroke-width="4" stroke-linejoin="round"/>
     <path d="M40 130 L60 64 L160 94" fill="#ffe27a" stroke="#c28a00" stroke-width="4" stroke-linejoin="round"/>
     <g fill="#e0a800"><circle cx="90" cy="110" r="9"/><circle cx="128" cy="116" r="6"/><circle cx="140" cy="104" r="4"/></g>`,
    // sausage links
    `<g transform="rotate(-18 100 100)"><rect x="34" y="84" width="60" height="32" rx="16" fill="#b8432c"/><rect x="106" y="84" width="60" height="32" rx="16" fill="#b8432c"/>
     <path d="M90 100 h20" stroke="#f3c2a0" stroke-width="5"/><path d="M46 92 h30 M118 92 h30" stroke="#e98a73" stroke-width="5" stroke-linecap="round"/></g>`,
    // dog biscuit
    `<g transform="rotate(20 100 100)"><path d="M58 78 a20 20 0 1 1 22 -22 h40 a20 20 0 1 1 22 22 v44 a20 20 0 1 1 -22 22 h-40 a20 20 0 1 1 -22 -22Z" fill="#d79a52" stroke="#8a5420" stroke-width="5"/>
     <g fill="#8a5420"><circle cx="86" cy="90" r="4"/><circle cx="114" cy="90" r="4"/><circle cx="100" cy="110" r="4"/></g></g>`,
  ][v];
  return svg(`<circle cx="100" cy="100" r="80" fill="#fff6e0" stroke="#ffcf3f" stroke-width="5" stroke-dasharray="10 8"/>${art}`);
}

/** Crumbs Jerry leaves on a square he walked through (overlay). */
export const crumbsOverlay = () => svg(`
  <g fill="#c88a45" stroke="#8a5420" stroke-width="2">
    <circle cx="60" cy="140" r="7"/><circle cx="90" cy="156" r="5"/><circle cx="130" cy="146" r="8"/><circle cx="150" cy="166" r="5"/><circle cx="70" cy="170" r="4"/>
  </g>`);

/** Small paw icon for buttons and badges. */
export const pawIcon = (fill = 'currentColor') => svg(pawPrint(fill), '30 40 140 110');

/** Symbol art by id. Plates need a dish; treats a variant. */
export function symbolArt(id: number, opts: { dish?: Dish; variant?: number } = {}): string {
  switch (id) {
    case S.WILD: return P.wildOptA();
    case S.JERRY: return P.jerryOptA();
    case S.MAMA: return P.mama3D();
    case S.VEST: return P.vest3D();
    case S.OOH: return P.ooh3D();
    case S.BONE: return P.bone3D();
    case S.BALL: return P.ball3D();
    case S.BOWL: return P.bowl3D();
    case S.LEASH: return P.leash3D();
    case S.HYDRANT: return P.hippo3D(); // the hydrant slot now holds Jerry's stuffed hippo
    case S.PAW: return P.paw3D();
    case S.PLATE: return P.plateDish3D(opts.dish ?? 'pizza');
    case S.FOOD: return P.parkDecor3D(opts.variant ?? 0);
    case S.BUSH: return P.parkDecor3D(0);
    case S.TULIPS: return P.parkDecor3D(1);
    case S.DAISIES: return P.parkDecor3D(2);
    case S.TREE: return P.parkDecor3D(3);
    case S.JBONUS: return P.jerryBonus3D();
    case S.MBONUS: return P.mamaBonus3D();
    default: return '';
  }
}

/** Cached art strings (most symbols are drawn the same every time). */
const cache = new Map<string, string>();
export function cachedArt(id: number, opts: { dish?: Dish; variant?: number } = {}): string {
  const key = `${id}:${opts.dish ?? ''}:${opts.variant ?? ''}`;
  let s = cache.get(key);
  if (!s) { s = symbolArt(id, opts); cache.set(key, s); }
  return s;
}

export { RED };
