/**
 * "Pixar-style" character and symbol art: soft volumetric shading, big glossy eyes with
 * catchlights, rim lighting (theme colour via the CSS variable --rim) and gentle ambient
 * occlusion. Everything is SVG drawn in code; shared gradients/filters live in PX_DEFS.
 */

export const PX_DEFS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <filter id="pxB1" filterUnits="userSpaceOnUse" x="-100" y="-100" width="500" height="1000"><feGaussianBlur stdDeviation="1"/></filter>
    <filter id="pxB3" filterUnits="userSpaceOnUse" x="-100" y="-100" width="500" height="1000"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="pxB6" filterUnits="userSpaceOnUse" x="-100" y="-100" width="500" height="1000"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="pxB10" filterUnits="userSpaceOnUse" x="-100" y="-100" width="500" height="1000"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="pxShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#2a1404" flood-opacity=".35"/></filter>
    <radialGradient id="pxHead" cx="42%" cy="30%" r="75%">
      <stop offset="0" stop-color="#f7d6a4"/><stop offset=".45" stop-color="#dda466"/><stop offset=".85" stop-color="#b8783f"/><stop offset="1" stop-color="#9a5f2e"/>
    </radialGradient>
    <radialGradient id="pxHeadU" gradientUnits="userSpaceOnUse" cx="115" cy="76" r="100">
      <stop offset="0" stop-color="#f7d6a4"/><stop offset=".45" stop-color="#dda466"/><stop offset=".85" stop-color="#b8783f"/><stop offset="1" stop-color="#9a5f2e"/>
    </radialGradient>
    <linearGradient id="pxEar" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6b4b3a"/><stop offset=".6" stop-color="#3a2619"/><stop offset="1" stop-color="#22150e"/>
    </linearGradient>
    <radialGradient id="pxMuzzle" cx="45%" cy="25%" r="80%">
      <stop offset="0" stop-color="#6a5650"/><stop offset=".45" stop-color="#352a26"/><stop offset="1" stop-color="#1a1210"/>
    </radialGradient>
    <radialGradient id="pxIris" cx="50%" cy="65%" r="60%">
      <stop offset="0" stop-color="#9a6234"/><stop offset=".55" stop-color="#5a3216"/><stop offset="1" stop-color="#1e0f06"/>
    </radialGradient>
    <radialGradient id="pxNose" cx="38%" cy="28%" r="75%">
      <stop offset="0" stop-color="#b8857f"/><stop offset=".5" stop-color="#6e4542"/><stop offset="1" stop-color="#2e1b1a"/>
    </radialGradient>
    <radialGradient id="pxTongue" cx="50%" cy="25%" r="80%">
      <stop offset="0" stop-color="#ffb3c2"/><stop offset=".6" stop-color="#f06a84"/><stop offset="1" stop-color="#c63e5a"/>
    </radialGradient>
    <radialGradient id="pxSkin" cx="45%" cy="35%" r="70%">
      <stop offset="0" stop-color="#ffe6d2"/><stop offset=".6" stop-color="#f6c7a6"/><stop offset="1" stop-color="#e2a582"/>
    </radialGradient>
    <linearGradient id="pxHair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7a4a32"/><stop offset=".5" stop-color="#4c2a1b"/><stop offset="1" stop-color="#2c160c"/>
    </linearGradient>
    <radialGradient id="pxMamaIris" cx="50%" cy="60%" r="60%">
      <stop offset="0" stop-color="#b9d3e6"/><stop offset=".55" stop-color="#6f93ad"/><stop offset="1" stop-color="#2f4a5e"/>
    </radialGradient>
    <linearGradient id="pxShirt" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a9c3e2"/><stop offset="1" stop-color="#5f80ab"/>
    </linearGradient>
    <linearGradient id="pxShade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#140c08"/><stop offset=".6" stop-color="#3a2416"/><stop offset="1" stop-color="#7a4e2a"/>
    </linearGradient>
    <linearGradient id="pxLens" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3a2416"/><stop offset=".55" stop-color="#8a5a34"/><stop offset="1" stop-color="#e9b77a"/>
    </linearGradient>
    <radialGradient id="pxVest" cx="40%" cy="30%" r="80%">
      <stop offset="0" stop-color="#ff8a6e"/><stop offset=".5" stop-color="#ef4b31"/><stop offset="1" stop-color="#b52815"/>
    </radialGradient>
    <pattern id="pxMesh" width="7" height="7" patternUnits="userSpaceOnUse">
      <rect width="7" height="7" fill="url(#pxVest)"/>
      <circle cx="2" cy="2" r="1.3" fill="#ffb19c" opacity=".55"/>
      <circle cx="5.5" cy="5.5" r="1.3" fill="#9e2010" opacity=".35"/>
    </pattern>
    <radialGradient id="pxGold" cx="38%" cy="30%" r="75%">
      <stop offset="0" stop-color="#fff7c2"/><stop offset=".35" stop-color="#ffd84a"/><stop offset=".8" stop-color="#e59a0c"/><stop offset="1" stop-color="#b86e00"/>
    </radialGradient>
    <linearGradient id="pxGoldBar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff2a6"/><stop offset=".45" stop-color="#ffcf2e"/><stop offset=".55" stop-color="#f0a80e"/><stop offset="1" stop-color="#c47a00"/>
    </linearGradient>
    <radialGradient id="pxHippo" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#d8cbf7"/><stop offset=".6" stop-color="#ad98e2"/><stop offset="1" stop-color="#7d67bf"/></radialGradient>
    <radialGradient id="pxPink" cx="38%" cy="30%" r="80%">
      <stop offset="0" stop-color="#fff0f5"/><stop offset=".45" stop-color="#ffc2d4"/><stop offset=".85" stop-color="#f48cab"/><stop offset="1" stop-color="#de6a8e"/>
    </radialGradient>
    <radialGradient id="pxPlate" cx="45%" cy="35%" r="65%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#eef0f6"/><stop offset="1" stop-color="#b9bfcf"/>
    </radialGradient>
    <radialGradient id="pxBun" cx="40%" cy="25%" r="80%">
      <stop offset="0" stop-color="#ffd38a"/><stop offset=".6" stop-color="#e99a3e"/><stop offset="1" stop-color="#b8661c"/>
    </radialGradient>
    <radialGradient id="pxBall" cx="35%" cy="28%" r="75%">
      <stop offset="0" stop-color="#f8ffb0"/><stop offset=".55" stop-color="#cde23a"/><stop offset="1" stop-color="#86a10e"/>
    </radialGradient>
    <linearGradient id="pxBone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#f1e2c4"/><stop offset="1" stop-color="#cdb78e"/>
    </linearGradient>
    <radialGradient id="pxRedBowl" cx="40%" cy="20%" r="85%">
      <stop offset="0" stop-color="#ff8a8a"/><stop offset=".5" stop-color="#e2343b"/><stop offset="1" stop-color="#9a1018"/>
    </radialGradient>
  </defs>
</svg>`;

const svg = (inner: string, viewBox = '0 0 200 200', cls = '') =>
  `<svg viewBox="${viewBox}" class="${cls}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

const RIM = 'var(--rim, #fff4dc)';

/* ------------------------------------------------------------------ */
/* Jerry                                                               */
/* ------------------------------------------------------------------ */

function eye(cx: number, cy: number): string {
  return `
    <ellipse cx="${cx}" cy="${cy + 2}" rx="27" ry="25" fill="#6b3f1c" opacity=".5" filter="url(#pxB3)"/>
    <circle cx="${cx}" cy="${cy}" r="22" fill="#120804"/>
    <circle cx="${cx + 1}" cy="${cy + 2}" r="18" fill="url(#pxIris)"/>
    <circle cx="${cx + 1}" cy="${cy + 3}" r="9.5" fill="#080302"/>
    <path d="M${cx - 22} ${cy} A22 22 0 0 1 ${cx + 22} ${cy} A22 16 0 0 0 ${cx - 22} ${cy}Z" fill="#000" opacity=".28"/>
    <ellipse cx="${cx - 7}" cy="${cy - 8}" rx="7.5" ry="6.5" fill="#fff"/>
    <circle cx="${cx + 8}" cy="${cy + 9}" r="3.2" fill="#fff" opacity=".85"/>
    <path d="M${cx - 16} ${cy + 16} Q${cx} ${cy + 24} ${cx + 16} ${cy + 16}" stroke="#f3c48a" stroke-width="2.5" fill="none" opacity=".6" stroke-linecap="round"/>`;
}

/** Jerry's face. mood: worried (small mouth), happy (tongue out), munch. */
export function jerryFace3D(mood: Mood = 'happy'): string {
  const mouth =
    mood === 'happy'
      ? `<path d="M80 138 Q100 160 120 138 Q117 167 100 169 Q83 167 80 138Z" fill="#5a1622"/>
         <path d="M88 151 Q100 179 112 151 Q106 145 100 147 Q94 145 88 151Z" fill="url(#pxTongue)"/>
         <path d="M100 150 V162" stroke="#c63e5a" stroke-width="2" stroke-linecap="round" opacity=".6"/>`
      : mood === 'munch'
        ? `<ellipse cx="100" cy="146" rx="13" ry="10" fill="#5a1622"/><path d="M91 143 h18" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`
        : `<path d="M100 132 V139 M86 142 Q100 150 114 142" stroke="#0e0807" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  return `
  <g class="jerry-face">
    <ellipse cx="100" cy="186" rx="62" ry="9" fill="#2a1404" opacity=".25" filter="url(#pxB3)"/>
    <g class="ear-l"><path d="M60 50 C34 36 8 50 4 80 C8 98 26 110 48 112 C43 90 46 66 60 50Z" fill="url(#pxEar)"/>
      <path d="M52 62 C36 58 20 68 18 86 C24 95 35 100 46 102 C43 86 45 72 52 62Z" fill="#7c5644" opacity=".5"/>
      <path d="M8 78 C12 60 30 48 50 50" stroke="${RIM}" stroke-width="2.5" fill="none" opacity=".5" stroke-linecap="round"/></g>
    <g class="ear-r"><path d="M140 50 C166 36 192 50 196 80 C192 98 174 110 152 112 C157 90 154 66 140 50Z" fill="url(#pxEar)"/>
      <path d="M148 62 C164 58 180 68 182 86 C176 95 165 100 154 102 C157 86 155 72 148 62Z" fill="#7c5644" opacity=".5"/></g>
    <path d="M100 28 C150 28 180 60 181 106 C182 148 150 182 100 184 C50 182 18 148 19 106 C20 60 50 28 100 28Z" fill="url(#pxHead)"/>
    <ellipse cx="50" cy="138" rx="30" ry="24" fill="#f6cc96" opacity=".55" filter="url(#pxB6)"/>
    <ellipse cx="150" cy="138" rx="30" ry="24" fill="#f6cc96" opacity=".55" filter="url(#pxB6)"/>
    <ellipse cx="88" cy="54" rx="42" ry="18" fill="#fff4dc" opacity=".55" filter="url(#pxB10)"/>
    <path d="M84 64 Q100 74 116 64 M90 74 Q100 80 110 74" stroke="#8a5428" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".5" filter="url(#pxB1)"/>
    <path d="M100 68 V86" stroke="#8a5428" stroke-width="3" stroke-linecap="round" opacity=".35" filter="url(#pxB1)"/>
    ${eye(69, 100)}${eye(131, 100)}
    <path d="M50 76 Q62 70 84 64" stroke="#4e2c14" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M150 76 Q138 70 116 64" stroke="#4e2c14" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M62 126 C62 104 138 104 138 126 C142 155 125 172 100 172 C75 172 58 155 62 126Z" fill="url(#pxMuzzle)"/>
    <ellipse cx="94" cy="120" rx="26" ry="8" fill="#9a8078" opacity=".35" filter="url(#pxB3)"/>
    <path d="M76 164 Q100 180 124 164 Q113 177 100 178 Q87 177 76 164Z" fill="#bdb4ad" opacity=".85"/>
    <g fill="#1a1110" opacity=".7"><circle cx="74" cy="136" r="1.6"/><circle cx="70" cy="144" r="1.6"/><circle cx="78" cy="146" r="1.6"/><circle cx="126" cy="136" r="1.6"/><circle cx="130" cy="144" r="1.6"/><circle cx="122" cy="146" r="1.6"/></g>
    <path d="M83 116 C83 102 117 102 117 116 C117 127 107 133 100 133 C93 133 83 127 83 116Z" fill="url(#pxNose)"/>
    <ellipse cx="93" cy="110" rx="8" ry="4.5" fill="#fff" opacity=".6"/>
    <ellipse cx="94" cy="121" rx="3" ry="2.4" fill="#140b0a"/><ellipse cx="106" cy="121" rx="3" ry="2.4" fill="#140b0a"/>
    ${mouth}
    <path d="M28 100 C28 62 58 32 100 30" stroke="${RIM}" stroke-width="4" fill="none" opacity=".65" stroke-linecap="round" filter="url(#pxB1)"/>
  </g>`;
}

export const jerry3D = (mood: Mood = 'happy') => svg(jerryFace3D(mood));

/* ------------------------------------------------------------------ */
/* Mama                                                                */
/* ------------------------------------------------------------------ */

function mamaEye(cx: number): string {
  return `
    <ellipse cx="${cx}" cy="98" rx="13" ry="12" fill="#fff"/>
    <circle cx="${cx + 1}" cy="99" r="8.5" fill="url(#pxMamaIris)"/>
    <circle cx="${cx + 1}" cy="99.5" r="4" fill="#142028"/>
    <ellipse cx="${cx - 2.5}" cy="95" rx="3.2" ry="2.8" fill="#fff"/>
    <circle cx="${cx + 4}" cy="102" r="1.4" fill="#fff" opacity=".8"/>
    <path d="M${cx - 14} 97 Q${cx} 83 ${cx + 14} 97" stroke="#2a1a12" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M${cx - 13} 96 Q${cx} 86 ${cx + 13} 96 L${cx + 13} 91 Q${cx} 81 ${cx - 13} 91Z" fill="#d79a7e" opacity=".55"/>`;
}

export function mamaFace3D(): string {
  return `
  <g class="mama">
    <path d="M34 198 C22 126 32 44 100 34 C168 44 178 126 166 198Z" fill="url(#pxHair)"/>
    <path d="M26 200 C34 166 66 150 100 150 C134 150 166 166 174 200Z" fill="url(#pxShirt)"/>
    <path d="M78 152 L100 186 L122 152 L112 148 L100 164 L88 148Z" fill="#f7f4ec"/>
    <path d="M68 154 L100 186 L86 198 L60 166Z M132 154 L100 186 L114 198 L140 166Z" fill="#c4d6ea" stroke="#5f80ab" stroke-width="2"/>
    <rect x="87" y="128" width="26" height="28" rx="9" fill="#e8b08e"/>
    <ellipse cx="100" cy="136" rx="20" ry="6" fill="#b97d62" opacity=".5" filter="url(#pxB3)"/>
    <ellipse cx="100" cy="98" rx="46" ry="53" fill="url(#pxSkin)"/>
    <ellipse cx="56" cy="102" rx="7" ry="11" fill="#e8b08e"/><ellipse cx="144" cy="102" rx="7" ry="11" fill="#e8b08e"/>
    <circle cx="56" cy="113" r="3" fill="url(#pxGold)"/><circle cx="144" cy="113" r="3" fill="url(#pxGold)"/>
    <ellipse cx="72" cy="120" rx="13" ry="8" fill="#ff8f8f" opacity=".45" filter="url(#pxB3)"/>
    <ellipse cx="128" cy="120" rx="13" ry="8" fill="#ff8f8f" opacity=".45" filter="url(#pxB3)"/>
    ${mamaEye(79)}${mamaEye(121)}
    <path d="M66 82 Q78 74 92 80 M108 80 Q122 74 134 82" stroke="#3e2216" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <path d="M98 102 Q94 115 99 119 Q104 120 106 117" stroke="#cf8d72" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M76 126 Q100 156 124 126 Q100 135 76 126Z" fill="#fff" stroke="#c9566a" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M80 129 Q100 146 120 129" stroke="#e4ddd6" stroke-width="1.4" fill="none"/>
    <path d="M86 140 Q100 150 114 140" stroke="#e98a96" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
    <path d="M54 96 C50 58 74 40 104 40 C136 40 152 60 148 94 C138 70 120 60 94 62 C76 64 62 76 54 96Z" fill="url(#pxHair)"/>
    <path d="M60 80 C70 58 92 48 116 50" stroke="#a4704e" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>
    <path d="M56 90 C48 122 50 156 58 184 L42 188 C34 148 38 112 56 90Z" fill="url(#pxHair)"/>
    <path d="M146 90 C154 122 152 156 144 184 L160 188 C168 148 164 112 146 90Z" fill="url(#pxHair)"/>
    <path d="M48 130 C46 150 48 168 52 182" stroke="#8a5a3c" stroke-width="3" fill="none" opacity=".6"/>
    <g class="aviators">
      <path d="M62 50 C62 42 92 40 94 50 C96 63 82 70 73 68 C64 66 62 59 62 50Z" fill="url(#pxLens)" stroke="url(#pxGold)" stroke-width="3.5"/>
      <path d="M138 50 C138 42 108 40 106 50 C104 63 118 70 127 68 C136 66 138 59 138 50Z" fill="url(#pxLens)" stroke="url(#pxGold)" stroke-width="3.5"/>
      <path d="M94 48 Q100 44 106 48" stroke="url(#pxGold)" stroke-width="3.5" fill="none"/>
      <path d="M68 49 l12 -4 M112 47 l10 -3" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>
    </g>
    <path d="M36 120 C34 80 56 44 100 36" stroke="${RIM}" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round" filter="url(#pxB1)"/>
  </g>`;
}

export const mama3D = () => svg(mamaFace3D());

/* ------------------------------------------------------------------ */
/* Symbols                                                             */
/* ------------------------------------------------------------------ */

const vestChest = `
  <path d="M38 168 C44 130 70 116 100 116 C130 116 156 130 162 168Z" fill="url(#pxMesh)" stroke="#c9341f" stroke-width="7" stroke-linejoin="round"/>
  <path d="M46 160 C52 136 74 124 100 124" stroke="#ffb6a2" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>
  <path d="M66 120 C80 134 120 134 134 120" stroke="#2b56b3" stroke-width="8" fill="none" stroke-linecap="round"/>
  <circle cx="68" cy="146" r="10" fill="#f6f6f8" stroke="#d6d6dc" stroke-width="2"/><circle cx="65" cy="143" r="3" fill="#fff"/>
  <circle cx="100" cy="134" r="5" fill="none" stroke="#d8dce4" stroke-width="3"/>
  <circle cx="101" cy="148" r="10" fill="url(#pxGold)" stroke="#c9a21e" stroke-width="2"/>`;

const banner = (text: string, y = 160) => `
  <g transform="translate(0 ${y - 160})" filter="url(#pxShadow)">
    <path d="M14 160 L186 160 L174 180 L186 200 L14 200 L26 180Z" fill="url(#pxGoldBar)" stroke="#9a5b00" stroke-width="3.5"/>
    <path d="M24 164 L176 164" stroke="#fff8c8" stroke-width="3" opacity=".8" stroke-linecap="round"/>
    <text x="100" y="191" text-anchor="middle" font-size="31" font-weight="900" fill="#7a2a00" letter-spacing="3" font-family="var(--font-display, Fredoka), sans-serif">${text}</text>
  </g>`;

export function wild3D(mult?: number): string {
  const badge = mult && mult > 1
    ? `<g filter="url(#pxShadow)"><circle cx="166" cy="34" r="26" fill="#2fb563" stroke="#fff" stroke-width="4"/><text x="166" y="44" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="var(--font-display, Fredoka), sans-serif">x${mult}</text></g>` : '';
  return svg(`${vestChest}<g transform="translate(30 -8) scale(.7)">${jerryFace3D('happy')}</g>${banner('WILD')}${badge}`);
}

export function vest3D(): string {
  return svg(`
    <ellipse cx="100" cy="186" rx="60" ry="8" fill="#2a1404" opacity=".25" filter="url(#pxB3)"/>
    <path d="M50 42 C74 26 126 26 150 42 C166 62 174 94 167 126 C159 158 132 178 100 180 C68 178 41 158 33 126 C26 94 34 62 50 42Z" fill="url(#pxMesh)" stroke="#c9341f" stroke-width="11" stroke-linejoin="round"/>
    <path d="M44 72 C50 54 66 42 86 38" stroke="#ffb6a2" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>
    <path d="M60 170 C80 178 120 178 140 170" stroke="#8a1a0c" stroke-width="6" fill="none" opacity=".35" filter="url(#pxB3)"/>
    <path d="M66 42 C82 64 118 64 134 42" stroke="#2b56b3" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M70 46 C84 62 116 62 130 46" stroke="#6f96ea" stroke-width="3" fill="none" stroke-dasharray="4 5" stroke-linecap="round"/>
    <circle cx="66" cy="112" r="18" fill="#f6f6f8" stroke="#d6d6dc" stroke-width="3"/><circle cx="60" cy="106" r="6" fill="#fff"/>
    <circle cx="104" cy="70" r="9" fill="none" stroke="#d8dce4" stroke-width="5"/>
    <rect x="110" y="96" width="12" height="22" rx="4" fill="#c9ced6" stroke="#8a919c" stroke-width="2" transform="rotate(14 116 107)"/>
    <circle cx="106" cy="98" r="20" fill="url(#pxGold)" stroke="#c9a21e" stroke-width="3"/>
    <ellipse cx="99" cy="91" rx="7" ry="4.5" fill="#fffbd8" opacity=".9"/>`);
}

export function ooh3D(small = false): string {
  return svg(`
    ${small ? '' : '<path d="M100 64 C94 32 118 16 122 34 C124 44 112 48 104 58" stroke="#f6eedd" stroke-width="7" fill="none" stroke-linecap="round"/>'}
    <ellipse cx="100" cy="184" rx="52" ry="7" fill="#7a1a3a" opacity=".2" filter="url(#pxB3)"/>
    <path d="M100 176 C36 132 16 96 26 66 C36 36 80 32 100 62 C120 32 164 36 174 66 C184 96 164 132 100 176Z" fill="url(#pxPink)"/>
    <path d="M100 176 C36 132 16 96 26 66 C36 36 80 32 100 62 C120 32 164 36 174 66 C184 96 164 132 100 176Z" fill="none" stroke="#ffe3ec" stroke-width="6" stroke-dasharray="2 4" opacity=".9"/>
    <ellipse cx="62" cy="64" rx="20" ry="12" fill="#fff" opacity=".7" filter="url(#pxB3)" transform="rotate(-25 62 64)"/>
    <path d="M100 176 C130 156 150 136 162 112" stroke="#c94a74" stroke-width="8" fill="none" opacity=".25" filter="url(#pxB3)"/>
    <g font-weight="800" fill="#e0336e" text-anchor="middle" font-family="var(--font-display, Fredoka), sans-serif">
      <text x="100" y="108" font-size="34" letter-spacing="2" stroke="#ffd6e2" stroke-width="1.5" paint-order="stroke">OOH</text>
      <text x="100" y="144" font-size="32" letter-spacing="2" stroke="#ffd6e2" stroke-width="1.5" paint-order="stroke">LA LA</text>
    </g>`);
}

export function paw3D(): string {
  const toe = (cx: number, cy: number, rx: number, ry: number, rot = 0) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})"/>`;
  const print = `${toe(100, 120, 30, 25)}${toe(66, 90, 12, 15, -20)}${toe(88, 72, 12, 16)}${toe(112, 72, 12, 16)}${toe(134, 90, 12, 15, 20)}`;
  return svg(`
    <ellipse cx="100" cy="186" rx="64" ry="8" fill="#5a3000" opacity=".25" filter="url(#pxB3)"/>
    <circle cx="100" cy="100" r="80" fill="url(#pxGold)" stroke="#a05a00" stroke-width="5"/>
    <circle cx="100" cy="100" r="66" fill="none" stroke="#c98200" stroke-width="3" opacity=".6"/>
    <circle cx="100" cy="100" r="68" fill="none" stroke="#fff6c0" stroke-width="2" opacity=".7"/>
    <g fill="#fff1a8" transform="translate(1.5 2)" opacity=".8">${print}</g>
    <g fill="#7a420c">${print}</g>
    <ellipse cx="70" cy="44" rx="34" ry="14" fill="#fff" opacity=".55" filter="url(#pxB3)" transform="rotate(-25 70 44)"/>`);
}

export function plate3D(): string {
  return svg(`
    <ellipse cx="100" cy="178" rx="78" ry="10" fill="#1d2440" opacity=".25" filter="url(#pxB3)"/>
    <ellipse cx="100" cy="112" rx="86" ry="62" fill="url(#pxPlate)" stroke="#a7aec2" stroke-width="3"/>
    <ellipse cx="100" cy="108" rx="62" ry="42" fill="none" stroke="#dde1ea" stroke-width="4"/>
    <ellipse cx="66" cy="78" rx="26" ry="8" fill="#fff" opacity=".9" filter="url(#pxB1)" transform="rotate(-15 66 78)"/>
    <g transform="translate(0 6)" filter="url(#pxShadow)">
      <path d="M52 92 C52 56 148 56 148 92Z" fill="url(#pxBun)"/>
      <g fill="#fff6d8"><ellipse cx="80" cy="74" rx="3.5" ry="2.2"/><ellipse cx="100" cy="68" rx="3.5" ry="2.2"/><ellipse cx="120" cy="74" rx="3.5" ry="2.2"/></g>
      <ellipse cx="82" cy="70" rx="18" ry="6" fill="#fff" opacity=".45" filter="url(#pxB1)"/>
      <path d="M46 94 L154 94 L148 103 L52 103Z" fill="#5fc24a"/>
      <path d="M48 100 L152 100 L137 111 L120 103 L104 113 L90 103 L74 111Z" fill="#ffd23a"/>
      <rect x="50" y="104" width="100" height="15" rx="7" fill="#7a3a1a"/>
      <path d="M52 121 L148 121 C148 138 52 138 52 121Z" fill="url(#pxBun)"/>
    </g>`);
}

export function bone3D(): string {
  return svg(`
    <ellipse cx="100" cy="176" rx="64" ry="8" fill="#2a1404" opacity=".2" filter="url(#pxB3)"/>
    <g transform="rotate(-28 100 100)" filter="url(#pxShadow)">
      <rect x="52" y="86" width="96" height="28" rx="10" fill="url(#pxBone)"/>
      <circle cx="50" cy="82" r="20" fill="url(#pxBone)"/><circle cx="50" cy="118" r="20" fill="url(#pxBone)"/>
      <circle cx="150" cy="82" r="20" fill="url(#pxBone)"/><circle cx="150" cy="118" r="20" fill="url(#pxBone)"/>
      <rect x="50" y="89" width="100" height="22" fill="url(#pxBone)"/>
      <path d="M58 93 h80" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>
      <circle cx="44" cy="76" r="6" fill="#fff" opacity=".9"/>
    </g>`);
}

export function ball3D(): string {
  return svg(`
    <ellipse cx="100" cy="174" rx="56" ry="8" fill="#2a3a00" opacity=".25" filter="url(#pxB3)"/>
    <circle cx="100" cy="100" r="64" fill="url(#pxBall)"/>
    <path d="M46 64 C80 84 80 116 46 136" stroke="#fffde8" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M154 64 C120 84 120 116 154 136" stroke="#fffde8" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="78" cy="66" rx="18" ry="10" fill="#fff" opacity=".6" filter="url(#pxB3)" transform="rotate(-25 78 66)"/>`);
}

export function bowl3D(): string {
  return svg(`
    <ellipse cx="100" cy="172" rx="66" ry="8" fill="#3a0006" opacity=".25" filter="url(#pxB3)"/>
    <g fill="#8b5a2b"><circle cx="72" cy="88" r="11"/><circle cx="92" cy="82" r="11"/><circle cx="112" cy="84" r="11"/><circle cx="130" cy="90" r="11"/><circle cx="100" cy="94" r="11"/></g>
    <g fill="#c48a4c"><circle cx="88" cy="78" r="4"/><circle cx="110" cy="80" r="4"/><circle cx="128" cy="86" r="4"/></g>
    <path d="M34 98 L166 98 L150 158 C146 168 54 168 50 158Z" fill="url(#pxRedBowl)"/>
    <ellipse cx="100" cy="98" rx="66" ry="11" fill="#ff8f93" stroke="#a5141c" stroke-width="3"/>
    <path d="M52 112 C60 140 70 152 80 156" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>
    <text x="100" y="140" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" letter-spacing="2" font-family="var(--font-display, Fredoka), sans-serif">JERRY</text>`);
}

/* ------------------------------------------------------------------ */
/* Jerry, redrawn as a whole dog (3/4 view, facing a little left)      */
/* ------------------------------------------------------------------ */

function eye34(cx: number, cy: number, rx: number, ry: number): string {
  return `
    <ellipse cx="${cx}" cy="${cy + 1}" rx="${rx + 6}" ry="${ry + 5}" fill="#5e3618" opacity=".55" filter="url(#pxB3)"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#120804"/>
    <ellipse cx="${cx - rx * 0.12}" cy="${cy + ry * 0.12}" rx="${rx * 0.8}" ry="${ry * 0.8}" fill="url(#pxIris)"/>
    <ellipse cx="${cx - rx * 0.15}" cy="${cy + ry * 0.15}" rx="${rx * 0.42}" ry="${ry * 0.42}" fill="#070302"/>
    <path d="M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy} A${rx} ${ry * 0.7} 0 0 0 ${cx - rx} ${cy}Z" fill="#000" opacity=".3"/>
    <ellipse cx="${cx - rx * 0.38}" cy="${cy - ry * 0.4}" rx="${rx * 0.34}" ry="${ry * 0.3}" fill="#fff"/>
    <circle cx="${cx + rx * 0.35}" cy="${cy + ry * 0.42}" r="${rx * 0.14}" fill="#fff" opacity=".85"/>`;
}

/** Jerry's head in 3/4 view. Local box roughly 30..215 x 30..175. */
export type Mood = 'worried' | 'happy' | 'munch' | 'joy';

/** Cheeks pushed up under an eye: the eye smiles. */
function smileLid(cx: number, cy: number, rx: number, ry: number): string {
  return `<path d="M${cx - rx - 3} ${cy + ry * 0.32} Q${cx} ${cy - ry * 0.25} ${cx + rx + 3} ${cy + ry * 0.32} L${cx + rx + 4} ${cy + ry + 6} L${cx - rx - 4} ${cy + ry + 6}Z" fill="url(#pxHeadU)"/>
    <path d="M${cx - rx - 2} ${cy + ry * 0.3} Q${cx} ${cy - ry * 0.22} ${cx + rx + 2} ${cy + ry * 0.3}" stroke="#8a5428" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".75"/>`;
}

export function jerryHead34(mood: Mood = 'happy'): string {
  const mouth =
    mood === 'joy'
      ? `<path d="M66 130 Q82 164 118 140 Q112 172 88 171 Q67 165 66 130Z" fill="#4e121c"/>
         <path d="M72 134 Q90 150 114 140" stroke="#f6eee8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>
         <path d="M76 152 Q78 190 98 188 Q112 184 106 152 Q92 160 76 152Z" fill="url(#pxTongue)"/>
         <path d="M91 160 V180" stroke="#c63e5a" stroke-width="2" stroke-linecap="round" opacity=".6"/>`
      : mood === 'happy'
      ? `<path d="M72 136 Q86 152 110 145 Q101 162 86 161 Q73 156 72 136Z" fill="#4e121c"/>
         <path d="M80 150 Q83 175 96 173 Q106 169 101 151 Q91 155 80 150Z" fill="url(#pxTongue)"/>
         <path d="M90 156 V169" stroke="#c63e5a" stroke-width="2" stroke-linecap="round" opacity=".6"/>`
      : mood === 'munch'
        ? `<path d="M72 138 Q86 150 108 146 Q99 158 85 156 Q74 152 72 138Z" fill="#4e121c"/><path d="M79 146 l20 -2" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`
        : `<path d="M72 137 Q86 149 108 144" stroke="#0e0807" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `
  <g class="jerry-head">
    <path class="ear-far" d="M80 50 C60 36 38 42 32 64 C30 84 40 100 56 108 C56 88 62 68 80 50Z" fill="url(#pxEar)"/>
    <path d="M120 34 C164 32 190 64 190 102 C190 138 166 164 130 170 C100 174 76 162 68 142 C58 120 60 86 74 64 C86 46 102 36 120 34Z" fill="url(#pxHead)"/>
    <ellipse cx="128" cy="56" rx="40" ry="16" fill="#fff4dc" opacity=".55" filter="url(#pxB10)"/>
    <ellipse cx="158" cy="140" rx="26" ry="20" fill="#f6cc96" opacity=".6" filter="url(#pxB6)"/>
    <path d="M100 66 Q118 58 138 63" stroke="#9a6030" stroke-width="5" fill="none" stroke-linecap="round" opacity=".3" filter="url(#pxB3)"/>
    <path d="M119 62 Q122 74 117 86" stroke="#9a6030" stroke-width="5" fill="none" stroke-linecap="round" opacity=".28" filter="url(#pxB3)"/>
    ${eye34(96, 98, 12, 14)}${eye34(146, 98, 17, 18)}
    ${mood === 'joy' ? smileLid(96, 98, 12, 14) + smileLid(146, 98, 17, 18) : ''}
    ${mood === 'joy'
      ? `<path d="M80 74 Q92 62 110 68" stroke="#4e2c14" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M170 74 Q156 60 132 66" stroke="#4e2c14" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : `<path d="M80 80 Q90 72 108 74" stroke="#4e2c14" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M168 80 Q156 70 132 72" stroke="#4e2c14" stroke-width="5" fill="none" stroke-linecap="round"/>`}
    ${mood === 'joy' ? '<ellipse cx="160" cy="128" rx="14" ry="8" fill="#ff9f8a" opacity=".35" filter="url(#pxB3)"/>' : ''}
    <path d="M116 100 C104 96 84 102 72 112 C60 124 62 142 74 150 C88 158 112 156 124 146 C132 134 130 112 116 100Z" fill="#7a5236" opacity=".55" filter="url(#pxB6)"/>
    <path d="M112 106 C100 102 82 106 70 116 C60 126 62 142 72 150 C86 158 110 156 122 146 C128 136 126 116 112 106Z" fill="url(#pxMuzzle)"/>
    <path d="M78 114 C88 108 102 106 112 110" stroke="#8e766c" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round" filter="url(#pxB1)"/>
    <path d="M110 92 C116 98 118 106 114 112" stroke="#2a1d18" stroke-width="7" fill="none" opacity=".5" filter="url(#pxB3)"/>
    <ellipse cx="96" cy="116" rx="20" ry="7" fill="#9a8078" opacity=".35" filter="url(#pxB3)" transform="rotate(-18 96 116)"/>
    <path d="M82 150 Q100 162 120 148 Q112 162 99 164 Q88 162 82 150Z" fill="#c4bbb4" opacity=".85"/>
    <g fill="#1a1110" opacity=".6"><circle cx="90" cy="134" r="1.5"/><circle cx="97" cy="139" r="1.5"/><circle cx="104" cy="133" r="1.5"/><circle cx="111" cy="138" r="1.5"/></g>
    <path d="M60 119 C60 110 75 108 79 116 C82 124 74 129 67 128 C62 127 60 123 60 119Z" fill="url(#pxNose)"/>
    <ellipse cx="68" cy="114" rx="5" ry="3" fill="#fff" opacity=".6"/>
    <ellipse cx="66" cy="123" rx="2.1" ry="1.8" fill="#140b0a"/><ellipse cx="75" cy="124" rx="2.3" ry="1.8" fill="#140b0a"/>
    ${mouth}
    <g class="ear-near"><path d="M158 48 C182 36 208 50 210 76 C210 96 198 110 180 116 C182 98 176 78 158 66Z" fill="url(#pxEar)"/>
      <path d="M166 56 C184 50 200 62 200 80" stroke="#7c5644" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>
      <path d="M182 40 C196 42 206 52 209 66" stroke="${RIM}" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/></g>
    <path d="M128 36 C162 36 186 60 189 96" stroke="${RIM}" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round" filter="url(#pxB1)"/>
  </g>`;
}

const vestTorso = `
  <path d="M78 196 C96 176 160 176 178 196 C184 220 182 244 174 256 C146 266 108 266 84 256 C76 240 74 218 78 196Z" fill="url(#pxMesh)" stroke="#c9341f" stroke-width="8" stroke-linejoin="round"/>
  <path d="M86 206 C98 192 120 186 140 186" stroke="#ffb6a2" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"/>
  <path d="M150 272 C164 264 174 248 176 226" stroke="#8a1a0c" stroke-width="6" fill="none" opacity=".3" filter="url(#pxB3)"/>
  <circle cx="100" cy="232" r="12" fill="#f6f6f8" stroke="#d6d6dc" stroke-width="2.5"/><circle cx="96" cy="228" r="4" fill="#fff"/>
  <path d="M92 176 Q126 196 162 176" stroke="#2b56b3" stroke-width="9" fill="none" stroke-linecap="round"/>
  <circle cx="127" cy="194" r="6" fill="none" stroke="#d8dce4" stroke-width="3.5"/>
  <circle cx="128" cy="210" r="12" fill="url(#pxGold)" stroke="#c9a21e" stroke-width="2.5"/>
  <ellipse cx="124" cy="205" rx="4" ry="2.6" fill="#fffbd8" opacity=".9"/>`;

/** Jerry sitting, full body, 3/4 view. viewBox 0 0 240 320. */
export function jerrySittingArt(mood: Mood = 'happy'): string {
  return `
  <g class="jerry-sit">
    <ellipse cx="130" cy="306" rx="86" ry="11" fill="#2a1404" opacity=".28" filter="url(#pxB3)"/>
    <g class="tail"><path d="M180 238 C214 228 224 196 206 186 C192 180 182 196 194 206" stroke="url(#pxHead)" stroke-width="17" fill="none" stroke-linecap="round"/>
      <path d="M182 232 C206 224 216 204 208 192" stroke="${RIM}" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/></g>
    <ellipse cx="166" cy="262" rx="44" ry="40" fill="url(#pxHead)"/>
    <path d="M150 230 C170 226 190 236 198 254" stroke="#9a5f2e" stroke-width="5" fill="none" opacity=".35" filter="url(#pxB3)"/>
    <ellipse cx="192" cy="300" rx="24" ry="10" fill="#e6b47a"/>
    <path d="M92 158 C74 200 72 252 86 294 L168 294 C182 252 178 200 160 158Z" fill="url(#pxHead)"/>
    <ellipse cx="118" cy="226" rx="30" ry="46" fill="#f6d2a2" opacity=".6" filter="url(#pxB6)"/>
    <path d="M86 226 C82 252 84 280 88 298 L114 298 C116 280 116 252 112 226Z" fill="url(#pxHead)"/>
    <path d="M126 228 C124 254 126 280 128 298 L154 298 C156 280 156 254 152 228Z" fill="url(#pxHead)"/>
    <path d="M92 240 C90 262 92 282 94 294 M132 242 C131 262 132 282 134 294" stroke="#fff0d4" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round" filter="url(#pxB1)"/>
    <ellipse cx="101" cy="300" rx="18" ry="9" fill="#f2c88f"/><ellipse cx="141" cy="300" rx="18" ry="9" fill="#f2c88f"/>
    <path d="M94 303 v-5 M101 304 v-6 M108 303 v-5 M134 303 v-5 M141 304 v-6 M148 303 v-5" stroke="#9b6534" stroke-width="2" stroke-linecap="round"/>
    ${vestTorso}
    <g transform="translate(-4 2)">${jerryHead34(mood)}</g>
  </g>`;
}

export const jerrySitting = (mood: Mood = 'happy') => svg(jerrySittingArt(mood), '0 0 240 320', 'jerry-sitting');

/** Head and shoulders in his vest: the reel symbol (no banner). viewBox 0 0 200 200. */
export function jerryBustArt(mood: Mood = 'worried'): string {
  return `
    <ellipse cx="104" cy="196" rx="70" ry="8" fill="#2a1404" opacity=".22" filter="url(#pxB3)"/>
    <g transform="translate(-14 -8) scale(.96)">
      <path d="M86 150 C76 180 72 210 70 240 L192 240 C188 206 180 176 166 152Z" fill="url(#pxHead)"/>
      <ellipse cx="126" cy="212" rx="34" ry="30" fill="#f6d2a2" opacity=".6" filter="url(#pxB6)"/>
      <path d="M70 206 C90 190 168 190 192 208 L196 240 L66 240Z" fill="url(#pxMesh)" stroke="#c9341f" stroke-width="7" stroke-linejoin="round"/>
      <path d="M90 178 Q128 198 168 178" stroke="#2b56b3" stroke-width="9" fill="none" stroke-linecap="round"/>
      <circle cx="129" cy="196" r="5.5" fill="none" stroke="#d8dce4" stroke-width="3.5"/>
      <circle cx="130" cy="212" r="11" fill="url(#pxGold)" stroke="#c9a21e" stroke-width="2.5"/>
      <circle cx="94" cy="224" r="9" fill="#f6f6f8" stroke="#d6d6dc" stroke-width="2"/>
      ${jerryHead34(mood)}
    </g>`;
}

export const jerryBust = (mood: Mood = 'worried') => svg(jerryBustArt(mood));

/** The wild: Jerry's head and shoulders with a WILD banner. */
export function wildJerry(mult?: number): string {
  const badge = mult && mult > 1
    ? `<g filter="url(#pxShadow)"><circle cx="168" cy="32" r="26" fill="#2fb563" stroke="#fff" stroke-width="4"/><text x="168" y="42" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="var(--font-display, Fredoka), sans-serif">x${mult}</text></g>` : '';
  return svg(`<g transform="translate(14 -4) scale(.86)">${jerryBustArt('happy')}</g>${banner('WILD')}${badge}`);
}


/* ------------------------------------------------------------------ */
/* Extras for symbol options                                           */
/* ------------------------------------------------------------------ */

/** Gold aviators (like Jerry's photo) sitting on the 3/4 head. */
export const aviators34 = `
  <g class="shades">
    <path d="M78 88 C78 80 108 78 112 90 C114 104 100 112 90 110 C80 108 78 98 78 88Z" fill="url(#pxShade)" stroke="url(#pxGold)" stroke-width="3.5"/>
    <path d="M124 86 C124 76 166 74 170 88 C172 106 154 116 142 114 C128 112 124 100 124 86Z" fill="url(#pxShade)" stroke="url(#pxGold)" stroke-width="4"/>
    <path d="M112 88 Q118 84 124 87" stroke="url(#pxGold)" stroke-width="3.5" fill="none"/>
    <path d="M170 86 L196 76" stroke="url(#pxGold)" stroke-width="3.5"/>
    <path d="M84 88 l12 -5 M132 85 l16 -6" stroke="#fff" stroke-width="3.2" opacity=".75" stroke-linecap="round"/>
  </g>`;

/** A green dollar bill clenched in Jerry's mouth: "Jerry has bills". */
export const billInMouth = `
  <g class="bill" transform="rotate(-10 92 146)">
    <rect x="30" y="134" width="124" height="34" rx="4" fill="#6fd08f" stroke="#2f8a50" stroke-width="3"/>
    <rect x="36" y="139" width="112" height="24" rx="3" fill="none" stroke="#2f8a50" stroke-width="1.5" stroke-dasharray="3 3"/>
    <circle cx="92" cy="151" r="10" fill="#e8fbe9" stroke="#2f8a50" stroke-width="2"/>
    <text x="92" y="157" text-anchor="middle" font-size="15" font-weight="800" fill="#2f8a50" font-family="Fredoka, sans-serif">$</text>
    <text x="46" y="157" font-size="11" font-weight="800" fill="#2f8a50" font-family="Fredoka, sans-serif">1</text>
    <text x="132" y="157" font-size="11" font-weight="800" fill="#2f8a50" font-family="Fredoka, sans-serif">1</text>
  </g>`;

/** Head-and-shoulders Jerry with optional extras. */
export function jerryBustPlus(opts: { mood?: Mood; tilt?: number; shades?: boolean; bill?: boolean } = {}): string {
  const mood = opts.mood ?? 'joy';
  const head = jerryHead34(opts.bill ? 'happy' : mood) + (opts.shades ? aviators34 : '') + (opts.bill ? billInMouth : '');
  return `
    <ellipse cx="104" cy="196" rx="70" ry="8" fill="#2a1404" opacity=".22" filter="url(#pxB3)"/>
    <g transform="translate(-14 -8) scale(.96)">
      <path d="M86 150 C76 180 72 210 70 240 L192 240 C188 206 180 176 166 152Z" fill="url(#pxHead)"/>
      <ellipse cx="126" cy="212" rx="34" ry="30" fill="#f6d2a2" opacity=".6" filter="url(#pxB6)"/>
      <path d="M70 206 C90 190 168 190 192 208 L196 240 L66 240Z" fill="url(#pxMesh)" stroke="#c9341f" stroke-width="7" stroke-linejoin="round"/>
      <path d="M90 178 Q128 198 168 178" stroke="#2b56b3" stroke-width="9" fill="none" stroke-linecap="round"/>
      <circle cx="129" cy="196" r="5.5" fill="none" stroke="#d8dce4" stroke-width="3.5"/>
      <circle cx="130" cy="212" r="11" fill="url(#pxGold)" stroke="#c9a21e" stroke-width="2.5"/>
      <circle cx="94" cy="224" r="9" fill="#f6f6f8" stroke="#d6d6dc" stroke-width="2"/>
      <g transform="rotate(${opts.tilt ?? 0} 124 104)">${head}</g>
    </g>`;
}

const starburst = (fill: string, stroke: string) => {
  const pts: string[] = [];
  for (let i = 0; i < 24; i++) { const r = i % 2 ? 70 : 92; const a = (i / 24) * Math.PI * 2 - Math.PI / 2; pts.push(`${(100 + r * Math.cos(a)).toFixed(1)},${(100 + r * Math.sin(a)).toFixed(1)}`); }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/>`;
};

/* --- Jerry symbol options --- */
export const jerryOptA = () => svg(jerryBustPlus({ mood: 'joy' }));
export const jerryOptB = () => svg(jerryBustPlus({ mood: 'joy', tilt: -14 }));
export const jerryOptC = () => svg(jerryBustPlus({ bill: true }));
export const jerryOptD = () => svg(jerryBustPlus({ mood: 'joy', shades: true }));

/* --- Wild options --- */
export const wildOptA = () => svg(`<g transform="translate(14 -4) scale(.86)">${jerryBustPlus({ mood: 'joy' })}</g>${banner('WILD')}`);
export const wildOptB = () => svg(`<g transform="translate(4 2) scale(.98)" opacity=".95">${starburst('url(#pxGold)', '#c47a00')}</g><g transform="translate(22 0) scale(.8)">${jerryBustPlus({ mood: 'joy', shades: true })}</g>${banner('WILD')}`);
export const wildOptC = () => svg(`${starburst('#fff2b0', '#ffcf2e')}<g transform="translate(52 6) scale(.5)">${jerrySittingArt('joy')}</g>${banner('WILD')}`);

/* --- Mama options --- */
export const mamaOptA = () => svg(`<circle cx="100" cy="100" r="92" fill="url(#pxPink)"/><g transform="translate(8 6) scale(.92)">${mamaFace3D()}</g>`);
export const mamaOptB = () => svg(`<circle cx="100" cy="100" r="92" fill="url(#pxPink)"/><g transform="translate(-14 10) scale(.86)">${mamaFace3D()}</g><g transform="translate(96 74) scale(.5)">${jerryHead34('joy')}</g>`);
export const mamaOptC = () => svg(`<circle cx="100" cy="100" r="92" fill="url(#pxPink)"/><g transform="translate(8 6) scale(.92)">${mamaFace3D().replace('<g class="aviators">', '<g class="aviators" transform="translate(0 46)">')}</g>`);

/* --- Vest options --- */
export const vestOptA = () => vest3D();
export const vestOptB = () => svg(`<path d="M100 8 C88 8 86 22 98 24 L100 32" stroke="#9aa3b4" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 52 L100 30 L170 52" stroke="#8a5a2b" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(16 26) scale(.84)">${vest3D().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g fill="#fff"><path d="M168 96 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3Z"/><path d="M34 150 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z"/></g>`);
export const vestOptC = () => svg(`${vest3D().replace(/^<svg[^>]*>|<\/svg>$/g, '')}<g transform="rotate(-8 110 140)"><rect x="76" y="126" width="70" height="26" rx="8" fill="#fff8d8" stroke="#c9a21e" stroke-width="3"/><text x="111" y="145" text-anchor="middle" font-size="17" font-weight="800" fill="#c9341f" font-family="var(--font-display, Fredoka), sans-serif">JERRY</text></g>`);

/* --- Ooh La La options --- */
export const oohOptA = () => ooh3D();
export const oohOptB = () => svg(`${ooh3D().replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<g font-weight="800"[\s\S]*?<\/g>/, '')}
  <g font-weight="800" fill="#e0336e" text-anchor="middle" font-family="var(--font-display, Fredoka), sans-serif"><text x="100" y="92" font-size="24" letter-spacing="2">OOH LA LA</text></g>
  <circle cx="80" cy="116" r="7" fill="#3a1a24"/><circle cx="120" cy="116" r="7" fill="#3a1a24"/><circle cx="78" cy="113" r="2.4" fill="#fff"/><circle cx="118" cy="113" r="2.4" fill="#fff"/>
  <path d="M90 128 Q100 138 110 128" stroke="#3a1a24" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="66" cy="130" rx="9" ry="5" fill="#ff7aa2" opacity=".6"/><ellipse cx="134" cy="130" rx="9" ry="5" fill="#ff7aa2" opacity=".6"/>`);
export const oohOptC = () => svg(`${ooh3D().replace(/^<svg[^>]*>|<\/svg>$/g, '')}
  <path d="M60 38 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z M150 40 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z M166 140 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z" fill="#fff"/>
  <path d="M88 168 q12 -14 24 0 q-12 14 -24 0Z M100 168 l-14 18 M100 168 l14 18" stroke="#e0336e" stroke-width="5" fill="#ff7aa2" stroke-linejoin="round"/>`);

/* --- Paw scatter options --- */
export const pawOptA = () => paw3D();
export function pawOptB(): string {
  const toe = (cx: number, cy: number, rx: number, ry: number, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})"/>`;
  return svg(`
    <g transform="rotate(-8 100 100)" filter="url(#pxShadow)">
      <rect x="14" y="44" width="172" height="104" rx="10" fill="#7fd99c" stroke="#2f8a50" stroke-width="4"/>
      <rect x="24" y="54" width="152" height="84" rx="6" fill="none" stroke="#2f8a50" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="36" y="80" font-size="18" font-weight="800" fill="#2f8a50" font-family="var(--font-display, Fredoka), sans-serif">$</text>
      <text x="150" y="132" font-size="18" font-weight="800" fill="#2f8a50" font-family="var(--font-display, Fredoka), sans-serif">$</text>
      <g fill="#6b3b12" transform="translate(52 34) scale(.5)">${toe(100, 120, 30, 25)}${toe(66, 90, 12, 15, -20)}${toe(88, 72, 12, 16)}${toe(112, 72, 12, 16)}${toe(134, 90, 12, 15, 20)}</g>
    </g>
    <g filter="url(#pxShadow)"><rect x="42" y="150" width="116" height="36" rx="18" fill="url(#pxGoldBar)" stroke="#9a5b00" stroke-width="3"/>
    <text x="100" y="176" text-anchor="middle" font-size="22" font-weight="900" fill="#7a2a00" letter-spacing="2" font-family="var(--font-display, Fredoka), sans-serif">BONUS</text></g>`);
}
export function pawOptC(): string {
  const toe = (cx: number, cy: number, rx: number, ry: number, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})"/>`;
  return svg(`${starburst('url(#pxGold)', '#a05a00')}<circle cx="100" cy="100" r="58" fill="#fff3c4" stroke="#e59a0c" stroke-width="4"/>
    <g fill="#c2410c" transform="translate(32 26) scale(.68)">${toe(100, 120, 30, 25)}${toe(66, 90, 12, 15, -20)}${toe(88, 72, 12, 16)}${toe(112, 72, 12, 16)}${toe(134, 90, 12, 15, 20)}</g>
    <ellipse cx="74" cy="56" rx="22" ry="9" fill="#fff" opacity=".6" filter="url(#pxB3)" transform="rotate(-25 74 56)"/>`);
}

/* --- Food plate options --- */
export const plateOptA = () => plate3D();
export const plateOptB = () => svg(`
  <ellipse cx="100" cy="176" rx="80" ry="10" fill="#1d2440" opacity=".25" filter="url(#pxB3)"/>
  <ellipse cx="100" cy="150" rx="88" ry="22" fill="url(#pxPlate)" stroke="#a7aec2" stroke-width="3"/>
  <circle cx="100" cy="112" r="60" fill="#fff6c8" opacity=".55" filter="url(#pxB10)"/>
  <g transform="translate(0 20) scale(1 .9)" filter="url(#pxShadow)"><path d="M52 92 C52 56 148 56 148 92Z" fill="url(#pxBun)"/><path d="M46 94 L154 94 L148 103 L52 103Z" fill="#5fc24a"/><rect x="50" y="104" width="100" height="15" rx="7" fill="#7a3a1a"/><path d="M52 121 L148 121 C148 138 52 138 52 121Z" fill="url(#pxBun)"/></g>
  <g transform="rotate(-24 150 70)"><path d="M86 96 C86 40 186 40 186 96Z" fill="#dfe4ee" stroke="#8a93a8" stroke-width="3"/><path d="M98 86 C102 58 130 48 150 50" stroke="#fff" stroke-width="6" fill="none" opacity=".8" stroke-linecap="round"/><circle cx="136" cy="40" r="8" fill="#c5ccda" stroke="#8a93a8" stroke-width="3"/><rect x="80" y="94" width="112" height="7" rx="3" fill="#b8c0d0"/></g>
  <g fill="#fff"><path d="M40 70 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z"/><path d="M168 120 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z"/></g>`);

/* ------------------------------------------------------------------ */
/* Food plates: five dishes, cheapest to priciest                       */
/* ------------------------------------------------------------------ */

export type PxDish = 'burrito' | 'pizza' | 'icecream' | 'pasta' | 'filet';

const DISHES: Record<PxDish, string> = {
  pizza: `
    <path d="M58 70 L150 84 L100 150Z" fill="#ffd25c"/>
    <path d="M58 70 L150 84 L148 96 L60 82Z" fill="#d98a3a"/>
    <path d="M56 66 C86 60 124 66 152 80 L150 88 C122 76 88 70 58 74Z" fill="#c4702a"/>
    <path d="M68 82 L142 94 L100 144Z" fill="#ffe08a" opacity=".6"/>
    <g fill="#d93a2b"><circle cx="90" cy="96" r="9"/><circle cx="118" cy="100" r="8"/><circle cx="100" cy="122" r="7"/></g>
    <g fill="#ff8a7a" opacity=".7"><circle cx="87" cy="93" r="3"/><circle cx="115" cy="97" r="2.6"/></g>
    <path d="M100 150 C98 158 104 160 104 152" stroke="#ffd25c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g fill="#3f9a3a"><ellipse cx="108" cy="114" rx="4" ry="2" transform="rotate(30 108 114)"/><ellipse cx="80" cy="84" rx="4" ry="2"/></g>`,
  icecream: `
    <ellipse cx="100" cy="132" rx="40" ry="10" fill="#c9d4e6"/>
    <path d="M62 128 C62 112 138 112 138 128Z" fill="#e9eef7"/>
    <circle cx="80" cy="106" r="22" fill="#ffb3c9"/><circle cx="74" cy="100" r="7" fill="#fff" opacity=".55"/>
    <circle cx="120" cy="106" r="22" fill="#7a4a2a"/><circle cx="114" cy="100" r="7" fill="#c48a5a" opacity=".6"/>
    <circle cx="100" cy="84" r="23" fill="#fff6dc"/><circle cx="93" cy="77" r="7" fill="#fff" opacity=".8"/>
    <path d="M78 76 C84 92 116 92 122 76 C118 70 112 76 106 72 C100 68 94 74 88 70 C84 68 80 72 78 76Z" fill="#6b3a1e"/>
    <circle cx="100" cy="58" r="9" fill="#e8243c"/><circle cx="97" cy="55" r="3" fill="#fff" opacity=".7"/>
    <path d="M100 50 C102 40 110 36 114 34" stroke="#3f8a2e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="126" y="62" width="10" height="34" rx="3" fill="#f2c27a" transform="rotate(20 131 79)"/>
    <g fill="#7fd8ff"><rect x="84" y="92" width="6" height="2.5" rx="1.2" transform="rotate(30 87 93)"/></g><g fill="#ffd23a"><rect x="108" y="88" width="6" height="2.5" rx="1.2" transform="rotate(-20 111 89)"/></g>`,
  pasta: `
    <ellipse cx="100" cy="114" rx="54" ry="30" fill="#e9c97a"/><ellipse cx="100" cy="112" rx="50" ry="26" fill="#f2d995"/>
    <g fill="none" stroke-linecap="round">
      <path d="M58 112 C70 92 92 132 104 108 C116 86 134 120 144 104" stroke="#f7e3a6" stroke-width="9"/><path d="M58 112 C70 92 92 132 104 108 C116 86 134 120 144 104" stroke="#d9b45e" stroke-width="2" opacity=".6"/>
      <path d="M62 122 C76 104 94 140 110 118 C122 100 136 126 142 116" stroke="#f0d68e" stroke-width="9"/>
      <path d="M66 100 C80 84 100 116 112 96 C122 82 134 104 140 96" stroke="#fbeab8" stroke-width="8"/>
      <path d="M78 130 C90 118 106 138 122 128" stroke="#e8c878" stroke-width="8"/>
    </g>
    <path d="M70 96 C84 88 110 86 128 94" stroke="#fff" stroke-width="4" fill="none" opacity=".8" stroke-linecap="round"/>
    <g fill="#3f9a3a"><circle cx="86" cy="104" r="2.6"/><circle cx="112" cy="112" r="2.6"/><circle cx="98" cy="122" r="2.2"/><circle cx="124" cy="102" r="2.2"/></g>
    <g fill="#fffdf2"><circle cx="94" cy="96" r="2"/><circle cx="104" cy="104" r="1.8"/><circle cx="118" cy="120" r="1.8"/></g>
    <path d="M132 80 L150 58" stroke="#c9ced6" stroke-width="5" stroke-linecap="round"/><path d="M146 50 l4 10 M152 52 l2 10 M158 56 l-1 9" stroke="#c9ced6" stroke-width="3" stroke-linecap="round"/>`,
  burrito: `
    <g transform="rotate(-16 104 104)">
      <rect x="46" y="82" width="112" height="46" rx="23" fill="#f1d39a" stroke="#c99a58" stroke-width="3"/>
      <g fill="#d9a55a" opacity=".75"><ellipse cx="116" cy="92" rx="5" ry="2.6"/><ellipse cx="132" cy="118" rx="4" ry="2.2"/><ellipse cx="124" cy="104" rx="3" ry="1.8"/></g>
      <path d="M108 88 C122 86 138 86 148 92" stroke="#fff6dc" stroke-width="4" fill="none" opacity=".85" stroke-linecap="round"/>
      <path d="M46 105 C46 92 56 82 69 82 L102 82 L98 92 L104 100 L98 110 L104 120 L102 128 L69 128 C56 128 46 118 46 105Z" fill="#d3dae6" stroke="#98a2b6" stroke-width="3" stroke-linejoin="round"/>
      <path d="M56 92 l12 9 M58 118 l14 -7 M76 88 l7 11 M80 122 l9 -9 M66 106 l10 1" stroke="#fff" stroke-width="2.5" opacity=".85" stroke-linecap="round"/>
      <path d="M52 98 C54 90 60 86 66 86" stroke="#fff" stroke-width="4" fill="none" opacity=".9" stroke-linecap="round"/>
      <ellipse cx="156" cy="105" rx="11" ry="22" fill="#f6e3b6" stroke="#c99a58" stroke-width="3"/>
      <ellipse cx="156" cy="105" rx="7" ry="17" fill="#fff4dc"/>
      <g fill="#6b3a1e"><circle cx="154" cy="96" r="2.4"/><circle cx="158" cy="110" r="2.4"/><circle cx="153" cy="114" r="2"/></g>
      <g fill="#e8443a"><circle cx="158" cy="100" r="2.2"/><circle cx="155" cy="106" r="2"/></g>
      <g fill="#4fae3a"><circle cx="157" cy="92" r="2"/><circle cx="154" cy="120" r="2"/></g>
    </g>
    <path d="M124 136 L152 136 L148 148 C146 152 130 152 128 148Z" fill="#f2f4f8" stroke="#aab2c4" stroke-width="2"/>
    <ellipse cx="138" cy="136" rx="14" ry="5" fill="#e8443a" stroke="#b8301f" stroke-width="1.5"/>
    <g fill="#ffd9a0"><circle cx="133" cy="135" r="1.6"/><circle cx="142" cy="137" r="1.4"/></g><g fill="#4fae3a"><circle cx="138" cy="134" r="1.6"/></g>`,
  filet: `
    <ellipse cx="100" cy="132" rx="56" ry="13" fill="#6b2a14" opacity=".55"/>
    <path d="M58 98 L58 120 C58 144 142 144 142 120 L142 98Z" fill="#5e1f12"/>
    <path d="M58 104 L58 120 C58 140 142 140 142 120 L142 104 C142 124 58 124 58 104Z" fill="#c9604a"/>
    <path d="M66 112 C68 128 80 134 92 136 M102 137 C116 136 128 130 134 116" stroke="#f6d2c0" stroke-width="4" fill="none" opacity=".9" stroke-linecap="round"/>
    <path d="M60 110 C64 126 82 132 100 132" stroke="#8a2f1c" stroke-width="2" fill="none" opacity=".6"/>
    <ellipse cx="100" cy="98" rx="42" ry="21" fill="#7a2614" stroke="#4e160a" stroke-width="3"/>
    <ellipse cx="100" cy="97" rx="35" ry="16" fill="#9a3a24"/>
    <path d="M78 92 l24 14 M90 86 l26 15 M104 84 l20 12 M80 104 l14 -18 M96 110 l16 -22 M112 108 l12 -16" stroke="#3e1006" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>
    <path d="M76 90 C84 84 100 82 112 84" stroke="#ff9c7a" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>
    <rect x="92" y="86" width="18" height="10" rx="3" fill="#ffe28a" stroke="#e0b84a" stroke-width="1.5" transform="rotate(-8 101 91)"/>
    <rect x="95" y="87" width="7" height="3" rx="1.5" fill="#fff8d0" transform="rotate(-8 101 91)"/>
    <path d="M118 72 C126 82 132 92 136 104" stroke="#4a7a2e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <g fill="#4f9a3a">${[0, 1, 2, 3, 4].map((k) => `<ellipse cx="${120 + k * 3.6}" cy="${76 + k * 6.4}" rx="5" ry="1.8" transform="rotate(${-40 + k * 4} ${120 + k * 3.6} ${76 + k * 6.4})"/><ellipse cx="${123 + k * 3.6}" cy="${74 + k * 6.4}" rx="5" ry="1.8" transform="rotate(${30 + k * 4} ${123 + k * 3.6} ${74 + k * 6.4})"/>`).join('')}</g>`,
};

/** A food plate with its dish (the dish shows the plate's value). */
export function plateDish3D(dish: PxDish): string {
  return svg(`
    <ellipse cx="100" cy="178" rx="78" ry="10" fill="#1d2440" opacity=".25" filter="url(#pxB3)"/>
    <ellipse cx="100" cy="112" rx="86" ry="62" fill="url(#pxPlate)" stroke="#a7aec2" stroke-width="3"/>
    <ellipse cx="100" cy="108" rx="62" ry="42" fill="none" stroke="#dde1ea" stroke-width="4"/>
    <ellipse cx="62" cy="76" rx="24" ry="7" fill="#fff" opacity=".9" filter="url(#pxB1)" transform="rotate(-15 62 76)"/>
    <g filter="url(#pxShadow)">${DISHES[dish]}</g>`);
}

/* ------------------------------------------------------------------ */
/* Remaining low symbols and Walk treats                               */
/* ------------------------------------------------------------------ */

export function leash3D(): string {
  return svg(`
    <ellipse cx="100" cy="186" rx="54" ry="7" fill="#0a2a4a" opacity=".2" filter="url(#pxB3)"/>
    <path d="M60 44 C30 50 26 96 56 104 C84 112 120 96 132 120 C142 140 120 158 100 150" stroke="#1d5fae" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M60 44 C30 50 26 96 56 104 C84 112 120 96 132 120 C142 140 120 158 100 150" stroke="#3f8de6" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M44 62 C40 80 46 94 60 98" stroke="#a9d2ff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M46 32 C70 18 96 30 92 50 C90 66 66 70 52 60" stroke="#174c8c" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M46 32 C70 18 96 30 92 50 C90 66 66 70 52 60" stroke="#2f77cc" stroke-width="10" fill="none" stroke-linecap="round"/>
    <rect x="88" y="144" width="24" height="30" rx="7" fill="url(#pxPlate)" stroke="#7c8490" stroke-width="3"/>
    <path d="M100 174 C86 176 86 194 100 194 C114 194 114 176 100 174Z" fill="none" stroke="#8a93a0" stroke-width="5"/>
    <path d="M93 150 v16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`);
}

export function hydrant3D(): string {
  return svg(`
    <ellipse cx="100" cy="182" rx="50" ry="7" fill="#3a0006" opacity=".25" filter="url(#pxB3)"/>
    <rect x="60" y="164" width="80" height="16" rx="5" fill="#8a0e15"/>
    <path d="M70 78 C70 42 130 42 130 78 L134 166 L66 166Z" fill="url(#pxRedBowl)"/>
    <rect x="60" y="70" width="80" height="16" rx="6" fill="#ff6f72" stroke="#a5141c" stroke-width="3"/>
    <rect x="91" y="28" width="18" height="16" rx="5" fill="#ff6f72" stroke="#a5141c" stroke-width="3"/>
    <rect x="42" y="104" width="26" height="26" rx="7" fill="url(#pxRedBowl)" stroke="#a5141c" stroke-width="3"/>
    <rect x="132" y="104" width="26" height="26" rx="7" fill="url(#pxRedBowl)" stroke="#a5141c" stroke-width="3"/>
    <circle cx="100" cy="117" r="15" fill="#c21a22" stroke="#7a0a10" stroke-width="3"/><circle cx="96" cy="113" r="4" fill="#ff9a9a" opacity=".8"/>
    <path d="M82 90 C80 116 80 140 82 160" stroke="#fff" stroke-width="6" opacity=".4" stroke-linecap="round"/>
    <ellipse cx="88" cy="56" rx="10" ry="6" fill="#fff" opacity=".45" filter="url(#pxB1)"/>`);
}

/** Jerry's stuffed hippo toy: a soft lavender plush with button eyes and stitched seams. */
export function hippo3D(): string {
  return svg(`
    <ellipse cx="100" cy="186" rx="60" ry="7" fill="#2a1a4a" opacity=".22" filter="url(#pxB3)"/>
    <ellipse cx="100" cy="136" rx="56" ry="44" fill="url(#pxHippo)"/>
    <ellipse cx="48" cy="128" rx="13" ry="19" fill="#9e89d6" transform="rotate(22 48 128)"/>
    <ellipse cx="152" cy="128" rx="13" ry="19" fill="#9e89d6" transform="rotate(-22 152 128)"/>
    <ellipse cx="100" cy="146" rx="32" ry="26" fill="#e3d9fb"/>
    <path d="M100 124 L100 170" stroke="#8d78c8" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
    <ellipse cx="70" cy="174" rx="19" ry="11" fill="#9e89d6"/><ellipse cx="130" cy="174" rx="19" ry="11" fill="#9e89d6"/>
    <g fill="#ffb3c9"><ellipse cx="70" cy="175" rx="9" ry="5"/><ellipse cx="130" cy="175" rx="9" ry="5"/></g>
    <circle cx="60" cy="40" r="12" fill="#9e89d6"/><circle cx="140" cy="40" r="12" fill="#9e89d6"/>
    <circle cx="60" cy="41" r="6" fill="#ffb3c9"/><circle cx="140" cy="41" r="6" fill="#ffb3c9"/>
    <ellipse cx="100" cy="74" rx="50" ry="40" fill="url(#pxHippo)"/>
    <path d="M100 36 L100 62" stroke="#8d78c8" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
    <ellipse cx="100" cy="94" rx="42" ry="25" fill="#cbbcf1"/>
    <ellipse cx="96" cy="84" rx="28" ry="8" fill="#fff" opacity=".35"/>
    <g fill="#6a55a3"><ellipse cx="85" cy="88" rx="5.5" ry="4" transform="rotate(-12 85 88)"/><ellipse cx="115" cy="88" rx="5.5" ry="4" transform="rotate(12 115 88)"/></g>
    <path d="M78 104 C90 114 110 114 122 104" stroke="#6a55a3" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <g fill="#ff9ab4" opacity=".7"><circle cx="58" cy="90" r="7"/><circle cx="142" cy="90" r="7"/></g>
    <circle cx="80" cy="60" r="7.5" fill="#2a1a3a"/><circle cx="120" cy="60" r="7.5" fill="#2a1a3a"/>
    <g fill="none" stroke="#5a4870" stroke-width="1.2"><circle cx="80" cy="60" r="5"/><circle cx="120" cy="60" r="5"/></g>
    <circle cx="77.5" cy="57.5" r="2.2" fill="#fff"/><circle cx="117.5" cy="57.5" r="2.2" fill="#fff"/>
    <path d="M150 150 l14 4 -3 12 -14 -4Z" fill="#fff" stroke="#c9c2d8" stroke-width="1.5"/><path d="M152 156 l8 2" stroke="#e0336e" stroke-width="2"/>
    <ellipse cx="78" cy="44" rx="16" ry="7" fill="#fff" opacity=".5" filter="url(#pxB3)" transform="rotate(-20 78 44)"/>`);
}

/** Treats Jerry eats in the Walk (four looks), on a soft golden glow. */
export function treat3D(variant: number): string {
  const v = ((variant % 4) + 4) % 4;
  const art = [
    `<path d="M70 70 C96 40 146 60 140 100 C136 126 108 132 92 122 L76 138 C80 152 64 160 58 150 C46 154 40 138 52 134 C46 124 60 116 66 124 L80 108 C66 96 60 82 70 70Z" fill="url(#pxBun)" stroke="#8a4a14" stroke-width="3"/>
     <path d="M86 70 C102 60 124 68 124 86" stroke="#ffe0a8" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`,
    `<path d="M40 130 L160 130 L160 94 L60 64Z" fill="#ffcf3f" stroke="#c28a00" stroke-width="3" stroke-linejoin="round"/>
     <path d="M40 130 L60 64 L160 94" fill="#ffe27a" stroke="#c28a00" stroke-width="3" stroke-linejoin="round"/>
     <g fill="#e0a800"><circle cx="90" cy="110" r="9"/><circle cx="128" cy="116" r="6"/><circle cx="142" cy="104" r="4"/></g>
     <path d="M66 74 L150 100" stroke="#fff6c0" stroke-width="4" opacity=".8" stroke-linecap="round"/>`,
    `<g transform="rotate(-18 100 100)"><rect x="34" y="84" width="60" height="32" rx="16" fill="#c8513a"/><rect x="106" y="84" width="60" height="32" rx="16" fill="#c8513a"/>
     <path d="M90 100 h20" stroke="#f3c2a0" stroke-width="5"/><path d="M46 92 h30 M118 92 h30" stroke="#ff9f87" stroke-width="5" stroke-linecap="round"/></g>`,
    `<g transform="rotate(20 100 100)"><path d="M58 78 a20 20 0 1 1 22 -22 h40 a20 20 0 1 1 22 22 v44 a20 20 0 1 1 -22 22 h-40 a20 20 0 1 1 -22 -22Z" fill="url(#pxBun)" stroke="#8a5420" stroke-width="4"/>
     <g fill="#8a5420"><circle cx="86" cy="90" r="4"/><circle cx="114" cy="90" r="4"/><circle cx="100" cy="110" r="4"/></g>
     <path d="M66 62 C80 52 100 50 116 54" stroke="#ffe0a8" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>`,
  ][v];
  return svg(`<circle cx="100" cy="100" r="82" fill="#fff6d0" opacity=".9"/><circle cx="100" cy="100" r="82" fill="none" stroke="#ffcf2e" stroke-width="5" stroke-dasharray="10 8"/><g filter="url(#pxShadow)">${art}</g>`);
}

/* ------------------------------------------------------------------ */
/* Bonus pieces                                                        */
/* ------------------------------------------------------------------ */

/** The wild with an optional multiplier badge (walking Jerry, lucky drops, crumbs). */
export function wildBadge(mult?: number): string {
  const badge = mult && mult > 1
    ? `<g filter="url(#pxShadow)"><circle cx="166" cy="34" r="26" fill="#2fb563" stroke="#fff" stroke-width="4"/><text x="166" y="44" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="var(--font-display, Fredoka), sans-serif">x${mult}</text></g>` : '';
  return wildOptA().replace(/<\/svg>$/, `${badge}</svg>`);
}

/** Jerry sitting tall in a gold card, labelled JERRY, filling reel 1 in Heart Link. viewBox 0 0 200 800. */
export function jerryTallPx(): string {
  return svg(`
    <rect x="6" y="6" width="188" height="788" rx="26" fill="url(#pxGold)" stroke="#a65f00" stroke-width="8"/>
    <rect x="20" y="20" width="160" height="760" rx="18" fill="#fff6e0" opacity=".6"/>
    <g fill="#fff" opacity=".9"><path d="M40 90 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z"/><path d="M156 160 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z"/><path d="M50 620 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z"/></g>
    <g transform="translate(-50 150) scale(1.25)">${jerrySittingArt('joy')}</g>
    <path d="M14 680 L186 680 L176 708 L186 736 L14 736 L24 708Z" fill="url(#pxGoldBar)" stroke="#9a5b00" stroke-width="4"/>
    <text x="100" y="721" text-anchor="middle" font-size="38" font-weight="900" fill="#7a2a00" letter-spacing="3" font-family="var(--font-display, Fredoka), sans-serif">JERRY</text>`, '0 0 200 800', 'jerry-tall');
}

/** Mama expanded over all of reel 5 in Heart Link, showing her multiplier. viewBox 0 0 200 800. */
export function mamaTallPx(mult: number): string {
  return svg(`
    <rect x="6" y="6" width="188" height="788" rx="26" fill="url(#pxPink)" stroke="#e0336e" stroke-width="8"/>
    <rect x="20" y="20" width="160" height="760" rx="18" fill="#fff" opacity=".35"/>
    <g fill="#fff" opacity=".9"><path d="M40 90 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z"/><path d="M156 170 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z"/><path d="M46 560 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z"/></g>
    <g fill="#ff8fb1" opacity=".6"><path d="M140 600 c0-9 14-9 14 0 c0-9 14-9 14 0 c0 9-14 16-14 20 c0-4-14-11-14-20Z"/><path d="M30 250 c0-7 11-7 11 0 c0-7 11-7 11 0 c0 7-11 12-11 16 c0-4-11-9-11-16Z"/></g>
    <g transform="translate(-4 190) scale(1.04)">${mamaFace3D()}</g>
    <g filter="url(#pxShadow)"><rect x="24" y="470" width="152" height="96" rx="48" fill="#e0336e" stroke="#fff" stroke-width="6"/>
    <text x="100" y="540" text-anchor="middle" font-size="68" font-weight="900" fill="#fff" font-family="var(--font-display, Fredoka), sans-serif">x${mult}</text></g>
    <path d="M14 680 L186 680 L176 708 L186 736 L14 736 L24 708Z" fill="url(#pxGoldBar)" stroke="#9a5b00" stroke-width="4"/>
    <text x="100" y="721" text-anchor="middle" font-size="36" font-weight="900" fill="#7a2a00" letter-spacing="3" font-family="var(--font-display, Fredoka), sans-serif">MAMA</text>`, '0 0 200 800', 'mama-tall');
}

/** Mama waiting on reel 5 with her multiplier. */
export function mamaTilePx(mult: number): string {
  return svg(`
    <circle cx="100" cy="96" r="88" fill="url(#pxPink)" stroke="#e0336e" stroke-width="7"/>
    <g transform="translate(16 6) scale(.84)">${mamaFace3D()}</g>
    <g filter="url(#pxShadow)"><rect x="52" y="150" width="96" height="44" rx="22" fill="#e0336e" stroke="#fff" stroke-width="4"/>
    <text x="100" y="183" text-anchor="middle" font-size="32" font-weight="800" fill="#fff" font-family="var(--font-display, Fredoka), sans-serif">x${mult}</text></g>`);
}

/** Heart Link bonus symbol for reel 1: happy Jerry in a gold-ringed heart medallion. */
export function jerryBonus3D(): string {
  return svg(`
    <ellipse cx="100" cy="190" rx="66" ry="7" fill="#5a1020" opacity=".25" filter="url(#pxB3)"/>
    <circle cx="100" cy="92" r="86" fill="url(#pxGold)" stroke="#a05a00" stroke-width="5"/>
    <circle cx="100" cy="92" r="72" fill="#e8365d"/>
    <circle cx="100" cy="92" r="72" fill="url(#pxPink)" opacity=".55"/>
    <g fill="#ff9ab4" opacity=".7"><path d="M40 60 c0-8 12-8 12 0 c0-8 12-8 12 0 c0 8-12 14-12 18 c0-4-12-10-12-18Z"/><path d="M140 120 c0-7 10-7 10 0 c0-7 10-7 10 0 c0 7-10 12-10 16 c0-4-10-9-10-16Z"/></g>
    <g transform="translate(13 6) scale(.74)">${jerryHead34('joy')}</g>
    ${banner('BONUS', 158)}
    <ellipse cx="66" cy="34" rx="30" ry="11" fill="#fff" opacity=".45" filter="url(#pxB3)" transform="rotate(-25 66 34)"/>`, '0 0 200 200', 'bonus-sym');
}

/** Heart Link bonus symbol for reel 5: Mama in a pink medallion. */
export function mamaBonus3D(): string {
  return svg(`
    <ellipse cx="100" cy="190" rx="66" ry="7" fill="#5a1020" opacity=".25" filter="url(#pxB3)"/>
    <circle cx="100" cy="92" r="86" fill="url(#pxGold)" stroke="#a05a00" stroke-width="5"/>
    <circle cx="100" cy="92" r="72" fill="url(#pxPink)"/>
    <g transform="translate(26 8) scale(.74)">${mamaFace3D()}</g>
    ${banner('BONUS', 158)}
    <ellipse cx="66" cy="34" rx="30" ry="11" fill="#fff" opacity=".45" filter="url(#pxB3)" transform="rotate(-25 66 34)"/>`, '0 0 200 200', 'bonus-sym');
}

/** Jerry's head for the "Jers!" peek (3/4 view, happy). */
export function jerryPeekPx(): string {
  return svg(jerryHead34('joy'), '20 20 200 170', 'jerry-peek');
}

/* ------------------------------------------------------------------ */
/* Dog Park bonus: park scenery (non-paying) and paw-print wilds        */
/* ------------------------------------------------------------------ */

/** Park scenery on the Dog Park reels: pays nothing (four looks). */
export function parkDecor3D(variant: number): string {
  const v = ((variant % 4) + 4) % 4;
  const art = [
    // round bush with flowers
    `<ellipse cx="100" cy="170" rx="66" ry="9" fill="#1f5a14" opacity=".25" filter="url(#pxB3)"/>
     <circle cx="64" cy="118" r="36" fill="#3fa63a"/><circle cx="136" cy="118" r="36" fill="#3fa63a"/><circle cx="100" cy="96" r="44" fill="#52bf47"/>
     <circle cx="100" cy="132" r="40" fill="#47b03f"/><ellipse cx="86" cy="76" rx="22" ry="12" fill="#9be887" opacity=".6" filter="url(#pxB3)"/>
     <g fill="#ff8fb1"><circle cx="72" cy="104" r="7"/><circle cx="118" cy="88" r="7"/><circle cx="130" cy="126" r="7"/><circle cx="92" cy="138" r="7"/></g>
     <g fill="#ffd23a"><circle cx="72" cy="104" r="2.6"/><circle cx="118" cy="88" r="2.6"/><circle cx="130" cy="126" r="2.6"/><circle cx="92" cy="138" r="2.6"/></g>`,
    // tulips
    `<ellipse cx="100" cy="172" rx="58" ry="8" fill="#1f5a14" opacity=".25" filter="url(#pxB3)"/>
     ${[[70, '#ff5a6a'], [100, '#ffd23a'], [130, '#b98cff']].map(([x, c]) => `<path d="M${x} 168 C${x} 140 ${x} 120 ${x} 100" stroke="#3f9a3a" stroke-width="6" fill="none"/>
       <path d="M${x} 150 C${(x as number) - 18} 140 ${(x as number) - 20} 128 ${(x as number) - 14} 120 C${(x as number) - 6} 132 ${x} 140 ${x} 150Z" fill="#52bf47"/>
       <path d="M${(x as number) - 14} 100 C${(x as number) - 16} 76 ${(x as number) - 8} 66 ${x} 72 C${(x as number) + 8} 66 ${(x as number) + 16} 76 ${(x as number) + 14} 100 C${(x as number) + 8} 108 ${(x as number) - 8} 108 ${(x as number) - 14} 100Z" fill="${c}"/>
       <path d="M${(x as number) - 8} 84 C${(x as number) - 6} 76 ${(x as number) - 2} 74 ${x} 76" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`).join('')}`,
    // daisy patch on grass
    `<ellipse cx="100" cy="150" rx="74" ry="26" fill="#6fd04a"/><ellipse cx="100" cy="146" rx="66" ry="20" fill="#8fe06a"/>
     ${[[70, 128], [112, 118], [136, 140], [88, 150]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-11" rx="5" ry="10" fill="#fff" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#ffd23a"/></g>`).join('')}
     <path d="M40 150 l4 -12 M150 156 l3 -10 M120 160 l-2 -12" stroke="#3f9a3a" stroke-width="3" stroke-linecap="round"/>`,
    // little tree
    `<ellipse cx="100" cy="176" rx="50" ry="7" fill="#1f5a14" opacity=".25" filter="url(#pxB3)"/>
     <rect x="91" y="112" width="18" height="62" rx="6" fill="#8a5a2b"/><path d="M96 120 v46" stroke="#b07a44" stroke-width="3" opacity=".7"/>
     <circle cx="100" cy="76" r="46" fill="#3fa63a"/><circle cx="70" cy="96" r="28" fill="#47b03f"/><circle cx="130" cy="96" r="28" fill="#47b03f"/>
     <ellipse cx="84" cy="56" rx="22" ry="12" fill="#9be887" opacity=".6" filter="url(#pxB3)"/>
     <g fill="#e8343f"><circle cx="78" cy="80" r="5"/><circle cx="118" cy="66" r="5"/><circle cx="124" cy="100" r="5"/></g>`,
  ][v];
  return svg(art);
}

/** Muddy paw prints left on a square Jerry roamed through (overlay on the wild). */
export function pawPrintsOverlay(): string {
  const paw = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.22)" fill="#7a4a22" opacity=".85">
    <ellipse cx="0" cy="10" rx="30" ry="25"/><ellipse cx="-34" cy="-20" rx="12" ry="15" transform="rotate(-20 -34 -20)"/><ellipse cx="-12" cy="-38" rx="12" ry="16"/><ellipse cx="12" cy="-38" rx="12" ry="16"/><ellipse cx="34" cy="-20" rx="12" ry="15" transform="rotate(20 34 -20)"/></g>`;
  return svg(`${paw(36, 150, -20)}${paw(70, 176, 10)}${paw(150, 156, 25)}${paw(176, 132, -10)}`);
}
