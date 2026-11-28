/**
 * Generates the app icons (public/icon.svg plus PNG sizes) from the Pixar-style Jerry.
 * Run: npx tsx scripts/make-icons.ts   (then render PNGs with the Playwright browser)
 */
import { writeFileSync } from 'node:fs';
import { PX_DEFS, jerryHead34 } from '../src/art/pixar';

const defs = PX_DEFS.replace(/<svg[^>]*>/, '').replace('</svg>', '');
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
${defs}
<defs><linearGradient id="iconSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb8ff"/><stop offset="1" stop-color="#bfeaff"/></linearGradient></defs>
<rect width="512" height="512" rx="112" fill="url(#iconSky)"/>
<g fill="#fff" opacity=".95"><ellipse cx="96" cy="110" rx="56" ry="24"/><ellipse cx="136" cy="96" rx="40" ry="28"/><ellipse cx="410" cy="150" rx="46" ry="20"/></g>
<path d="M0 400 Q130 350 260 390 T512 380 V512 H0Z" fill="#6fd04a"/>
<g transform="translate(40 40) scale(2.05)">${jerryHead34('joy')}</g>
<rect x="150" y="410" width="212" height="66" rx="16" fill="#3fc06a" stroke="#b8f5cb" stroke-width="6" transform="rotate(-5 256 443)"/>
<text x="256" y="458" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-size="44" font-weight="900" fill="#fff" transform="rotate(-5 256 443)">BILLS</text>
</svg>`;
writeFileSync(new URL('../public/icon.svg', import.meta.url), icon);
console.log('wrote public/icon.svg');
