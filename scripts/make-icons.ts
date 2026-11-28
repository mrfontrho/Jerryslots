/**
 * Generates the app icons (public/icon.svg plus PNG sizes) from Jerry's face art.
 * Run: npx tsx scripts/make-icons.ts   (PNG step uses the Playwright browser)
 */
import { writeFileSync } from 'node:fs';
import { DEFS, jerryFace } from '../src/art/art';

const defs = DEFS.replace(/<svg[^>]*>/, '').replace('</svg>', '');
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
${defs}
<rect width="512" height="512" rx="112" fill="#1d2f4a"/>
<circle cx="256" cy="250" r="214" fill="url(#gGold)"/>
<circle cx="256" cy="250" r="190" fill="#fff6e6"/>
<g transform="translate(76 66) scale(1.8)">${jerryFace('happy')}</g>
<rect x="150" y="410" width="212" height="66" rx="16" fill="#3fbf6a" stroke="#9be8b5" stroke-width="6" transform="rotate(-5 256 443)"/>
<text x="256" y="458" text-anchor="middle" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-size="44" font-weight="900" fill="#fff" transform="rotate(-5 256 443)">BILLS</text>
</svg>`;
writeFileSync(new URL('../public/icon.svg', import.meta.url), icon);
console.log('wrote public/icon.svg');
