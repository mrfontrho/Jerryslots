/** Dog Park Daydream scenery behind the game: sky, drifting clouds, hills, trees, a fence. */
export const PARK_SCENE = `
<svg class="park-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <linearGradient id="parkSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4fb8ff"/><stop offset=".55" stop-color="#9edcff"/><stop offset="1" stop-color="#d9f4ff"/>
    </linearGradient>
    <radialGradient id="parkSun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="#fff3b0" stop-opacity=".7"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
    <linearGradient id="parkHill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a4ea7c"/><stop offset="1" stop-color="#6fcf4f"/></linearGradient>
    <linearGradient id="parkHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd04a"/><stop offset="1" stop-color="#3fa63a"/></linearGradient>
  </defs>
  <rect width="400" height="800" fill="url(#parkSky)"/>
  <circle cx="330" cy="90" r="120" fill="url(#parkSun)"/>
  <g class="clouds" fill="#fff">
    <g class="cloud c1"><ellipse cx="70" cy="120" rx="48" ry="22"/><ellipse cx="104" cy="108" rx="34" ry="26"/><ellipse cx="40" cy="128" rx="26" ry="16"/></g>
    <g class="cloud c2" opacity=".9"><ellipse cx="290" cy="210" rx="42" ry="18"/><ellipse cx="318" cy="200" rx="28" ry="20"/></g>
    <g class="cloud c3" opacity=".8"><ellipse cx="160" cy="300" rx="36" ry="14"/><ellipse cx="182" cy="292" rx="22" ry="15"/></g>
  </g>
  <path d="M0 560 Q90 500 200 540 T400 520 V800 H0Z" fill="url(#parkHill1)"/>
  <g>
    <rect x="34" y="470" width="12" height="80" rx="4" fill="#8a5a2b"/><circle cx="40" cy="452" r="40" fill="#3fa63a"/><circle cx="20" cy="472" r="26" fill="#52bf47"/><circle cx="58" cy="470" r="24" fill="#47b03f"/>
    <rect x="352" y="452" width="12" height="80" rx="4" fill="#8a5a2b"/><circle cx="358" cy="436" r="36" fill="#3fa63a"/><circle cx="376" cy="456" r="22" fill="#52bf47"/>
  </g>
  <g fill="#fff8ec" stroke="#e6d4b8" stroke-width="2">${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 30 + 2} 600 v-46 l9 -10 l9 10 v46Z"/>`).join('')}</g>
  <rect x="0" y="566" width="400" height="8" fill="#fff8ec"/>
  <path d="M0 610 Q140 570 260 600 T400 590 V800 H0Z" fill="url(#parkHill2)"/>
  <g fill="#ffd23a"><circle cx="60" cy="660" r="5"/><circle cx="150" cy="700" r="4"/><circle cx="300" cy="650" r="5"/><circle cx="350" cy="720" r="4"/></g>
  <g fill="#fff"><circle cx="90" cy="690" r="4"/><circle cx="240" cy="730" r="4"/><circle cx="330" cy="680" r="3"/></g>
</svg>`;
