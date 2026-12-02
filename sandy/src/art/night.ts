/**
 * When Jerry Met Sandy's backdrop: a warm night outside a little neighbourhood bistro.
 * Starry sky and moon, string lights, a striped awning under a neon "Le Bark Bistro" sign,
 * glowing windows, a lamppost, potted plants and a cobblestone sidewalk.
 * Same frame as the park (viewBox 0 0 400 800, anchored to the bottom).
 */

const stars = (() => {
  let seed = 7;
  const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  let out = '';
  for (let i = 0; i < 70; i++) {
    const x = (r() * 400).toFixed(1), y = (r() * 300).toFixed(1), s = (0.6 + r() * 1.6).toFixed(2);
    out += `<circle class="star${i % 3}" cx="${x}" cy="${y}" r="${s}"/>`;
  }
  return out;
})();

/** A swag of string lights from (x1,y1) to (x2,y2) sagging by `sag`, with `n` bulbs. */
function lights(x1: number, y1: number, x2: number, y2: number, sag: number, n: number, k: number): string {
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag * 2;
  let bulbs = '';
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    const c = ['#ffe9a8', '#ffd27a', '#fff3cf'][(i + k) % 3];
    bulbs += `<circle class="bulb b${(i + k) % 3}" cx="${x.toFixed(1)}" cy="${(y + 4).toFixed(1)}" r="3.6" fill="${c}"/>`;
  }
  return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="#20141e" stroke-width="1.6" fill="none"/>${bulbs}`;
}

const windowPane = (x: number, y: number, w: number, h: number) => `
  <rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="6" fill="#3a1a14"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#ntWindow)"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#ffcf73" opacity=".35" filter="url(#ntGlow)"/>
  <path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h * 0.45} H${x + w}" stroke="#3a1a14" stroke-width="4"/>
  <g fill="#6a3418" opacity=".55"><ellipse cx="${x + w * 0.28}" cy="${y + h * 0.82}" rx="${w * 0.16}" ry="4"/><rect x="${x + w * 0.26}" y="${y + h * 0.82}" width="3" height="${h * 0.18}"/>
    <ellipse cx="${x + w * 0.74}" cy="${y + h * 0.82}" rx="${w * 0.16}" ry="4"/><rect x="${x + w * 0.72}" y="${y + h * 0.82}" width="3" height="${h * 0.18}"/></g>
  <rect x="${x - 8}" y="${y + h + 2}" width="${w + 16}" height="9" rx="3" fill="#5a2a1e"/>
  <g fill="#3f8a3a"><circle cx="${x + 6}" cy="${y + h - 2}" r="7"/><circle cx="${x + w / 2}" cy="${y + h - 4}" r="8"/><circle cx="${x + w - 6}" cy="${y + h - 2}" r="7"/></g>
  <g fill="#ff5f7a"><circle cx="${x + 10}" cy="${y + h - 6}" r="2.4"/><circle cx="${x + w / 2 + 4}" cy="${y + h - 9}" r="2.4"/><circle cx="${x + w - 10}" cy="${y + h - 6}" r="2.4"/></g>`;

export const NIGHT_SCENE = `
<svg class="park-svg night-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <linearGradient id="ntSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a0f2c"/><stop offset=".45" stop-color="#1d1a4a"/><stop offset=".75" stop-color="#3e2452"/><stop offset="1" stop-color="#5a2d4a"/>
    </linearGradient>
    <radialGradient id="ntMoon" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe6"/><stop offset=".5" stop-color="#fff2c4" stop-opacity=".45"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient>
    <linearGradient id="ntWindow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a8"/><stop offset="1" stop-color="#ffb24a"/></linearGradient>
    <pattern id="ntBrick" width="40" height="20" patternUnits="userSpaceOnUse">
      <rect width="40" height="20" fill="#6e2c22"/>
      <path d="M0 10 H40 M20 0 V10 M0 10 V20 M40 10 V20" stroke="#4a1a14" stroke-width="2"/>
      <rect x="2" y="2" width="16" height="6" fill="#7e3628" opacity=".6"/><rect x="22" y="12" width="16" height="6" fill="#7e3628" opacity=".5"/>
    </pattern>
    <pattern id="ntCobble" width="34" height="18" patternUnits="userSpaceOnUse">
      <rect width="34" height="18" fill="#2c2433"/>
      <rect x="2" y="2" width="14" height="6" rx="3" fill="#4a3d52"/><rect x="18" y="2" width="14" height="6" rx="3" fill="#433849"/>
      <rect x="-6" y="10" width="14" height="6" rx="3" fill="#433849"/><rect x="10" y="10" width="14" height="6" rx="3" fill="#4a3d52"/><rect x="26" y="10" width="14" height="6" rx="3" fill="#4a3d52"/>
    </pattern>
    <filter id="ntGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="ntNeon" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="400" height="800" fill="url(#ntSky)"/>
  <g fill="#fff" class="stars">${stars}</g>
  <circle cx="320" cy="78" r="70" fill="url(#ntMoon)"/>
  <circle cx="320" cy="78" r="24" fill="#fff6d6"/><circle cx="312" cy="72" r="5" fill="#efe2b4"/><circle cx="328" cy="86" r="3.5" fill="#efe2b4"/>
  <!-- distant rooftops -->
  <path d="M0 330 V250 H40 V230 H70 V262 H110 V240 H150 V270 H260 V236 H300 V258 H340 V226 H372 V250 H400 V330Z" fill="#160f2a"/>
  <g fill="#ffd27a" opacity=".55"><rect x="48" y="242" width="6" height="8"/><rect x="58" y="254" width="6" height="8"/><rect x="120" y="252" width="6" height="8"/><rect x="310" y="240" width="6" height="8"/><rect x="350" y="236" width="6" height="8"/><rect x="380" y="260" width="6" height="8"/></g>
  <!-- the bistro -->
  <rect x="0" y="270" width="400" height="440" fill="url(#ntBrick)"/>
  <rect x="0" y="270" width="400" height="440" fill="#0a0620" opacity=".25"/>
  <rect x="0" y="266" width="400" height="10" fill="#3a1a14"/>
  <!-- neon sign -->
  <g filter="url(#ntNeon)">
    <rect x="96" y="150" width="208" height="62" rx="14" fill="#1a0c1e" stroke="#ff5fa2" stroke-width="3.5"/>
    <text x="200" y="176" text-anchor="middle" font-size="15" font-weight="700" letter-spacing="5" fill="#9ff6ff" font-family="var(--font-display, Fredoka), sans-serif">LE BARK</text>
    <text x="200" y="202" text-anchor="middle" font-size="26" font-weight="800" letter-spacing="3" fill="#ffe36b" font-family="var(--font-display, Fredoka), sans-serif" class="neon-flicker">BISTRO</text>
    <path d="M118 194 c0-6 9-6 9 0 c0-6 9-6 9 0 c0 6-9 10-9 13 c0-3-9-7-9-13Z" fill="#ff5fa2"/>
    <path d="M264 194 c0-6 9-6 9 0 c0-6 9-6 9 0 c0 6-9 10-9 13 c0-3-9-7-9-13Z" fill="#ff5fa2"/>
  </g>
  <path d="M150 150 L140 128 M250 150 L260 128" stroke="#20141e" stroke-width="2"/>
  <!-- awning -->
  <path d="M10 276 H390 L404 318 H-4Z" fill="#b8242e"/>
  <g fill="#f6efe2">${Array.from({ length: 10 }, (_, i) => `<path d="M${10 + i * 38} 276 H${29 + i * 38} L${30 + i * 39} 318 H${10 + i * 39}Z"/>`).join('')}</g>
  <path d="M-4 318 ${Array.from({ length: 21 }, (_, i) => `Q${i * 20 + 6} 332 ${i * 20 + 16} 318`).join(' ')}" fill="#b8242e" stroke="#8a1820" stroke-width="2"/>
  <!-- windows and door -->
  ${windowPane(24, 352, 92, 110)}
  ${windowPane(284, 352, 92, 110)}
  <rect x="160" y="350" width="80" height="170" rx="40" fill="#3a1a14"/>
  <rect x="168" y="358" width="64" height="162" rx="32" fill="url(#ntWindow)" opacity=".9"/>
  <rect x="168" y="358" width="64" height="162" rx="32" fill="#ffcf73" opacity=".35" filter="url(#ntGlow)"/>
  <circle cx="222" cy="448" r="3.5" fill="#c9962a"/>
  <!-- string lights -->
  ${lights(-10, 96, 150, 120, 14, 9, 0)}${lights(150, 120, 410, 92, 18, 13, 1)}${lights(-10, 300, 410, 300, 10, 22, 2)}
  <!-- lamppost -->
  <g>
    <circle cx="44" cy="520" r="44" fill="#ffd27a" opacity=".22" filter="url(#ntGlow)"/>
    <rect x="40" y="530" width="8" height="200" fill="#1c1622"/>
    <path d="M30 520 L58 520 L52 546 L36 546Z" fill="#1c1622"/>
    <path d="M34 522 L54 522 L50 542 L38 542Z" fill="#ffe7a8"/>
    <rect x="32" y="726" width="24" height="10" rx="3" fill="#1c1622"/>
  </g>
  <!-- bistro table with a candle -->
  <g transform="translate(330 610)">
    <ellipse cx="0" cy="0" rx="34" ry="8" fill="#f6efe2"/><path d="M-34 0 Q-30 26 -24 30 H24 Q30 26 34 0" fill="#e84a5f"/>
    <rect x="-3" y="30" width="6" height="70" fill="#1c1622"/><rect x="-18" y="98" width="36" height="6" rx="3" fill="#1c1622"/>
    <rect x="-3" y="-16" width="6" height="14" fill="#fff6e0"/><path d="M0 -26 C4 -21 3 -17 0 -16 C-3 -17 -4 -21 0 -26Z" fill="#ffb84a" class="flame"/>
    <circle cx="0" cy="-20" r="14" fill="#ffcf73" opacity=".35" filter="url(#ntGlow)"/>
  </g>
  <!-- sidewalk -->
  <rect x="0" y="700" width="400" height="12" fill="#3c3442"/>
  <rect x="0" y="712" width="400" height="88" fill="url(#ntCobble)"/>
  <rect x="0" y="712" width="400" height="88" fill="#0a0620" opacity=".25"/>
  <ellipse cx="200" cy="730" rx="190" ry="20" fill="#ffcf73" opacity=".12" filter="url(#ntGlow)"/>
</svg>`;
