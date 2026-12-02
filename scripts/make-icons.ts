/**
 * Generates the Jerry's Slots app icons: public/icon.svg plus the PNG sizes (180, 192, 512),
 * from the Pixar-style Jerry with a green SLOTS banner (matching the lobby logo).
 * Run: npx tsx scripts/make-icons.ts   (renders the PNGs with the pre-installed Playwright browser)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { PX_DEFS, jerryHead34 } from '../src/art/pixar';

const defs = PX_DEFS.replace(/<svg[^>]*>/, '').replace('</svg>', '');
const sparkle = (x: number, y: number, r: number) =>
  `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28}Z" fill="#fff6c8"/>`;
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
${defs}
<defs>
  <linearGradient id="iconSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb8ff"/><stop offset="1" stop-color="#bfeaff"/></linearGradient>
  <linearGradient id="iconSlots" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd98a"/><stop offset="1" stop-color="#2e9e57"/></linearGradient>
</defs>
<rect width="512" height="512" rx="112" fill="url(#iconSky)"/>
<g fill="#fff" opacity=".95"><ellipse cx="96" cy="110" rx="56" ry="24"/><ellipse cx="136" cy="96" rx="40" ry="28"/><ellipse cx="410" cy="150" rx="46" ry="20"/></g>
<path d="M0 400 Q130 350 260 390 T512 380 V512 H0Z" fill="#6fd04a"/>
<g transform="translate(40 30) scale(2.05)">${jerryHead34('joy')}</g>
${sparkle(436, 70, 22)}${sparkle(470, 116, 12)}${sparkle(62, 214, 14)}
<g transform="rotate(-5 256 438)">
  <rect x="120" y="396" width="272" height="84" rx="22" fill="#1b7a3c"/>
  <rect x="120" y="388" width="272" height="84" rx="22" fill="url(#iconSlots)" stroke="#d8ffe6" stroke-width="7"/>
  <text x="256" y="452" text-anchor="middle" font-family="Fredoka, 'Arial Rounded MT Bold', Arial, sans-serif" font-size="58" font-weight="700" letter-spacing="3" fill="#ffffff" stroke="#1b7a3c" stroke-width="3" paint-order="stroke fill">SLOTS</text>
</g>
</svg>`;
writeFileSync(new URL('../public/icon.svg', import.meta.url), icon);

// Render the PNGs with the Fredoka font (bundled with @fontsource) so the banner matches the game.
const font = readFileSync(new URL('../node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2', import.meta.url)).toString('base64');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? 'playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const size of [180, 192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><head><style>@font-face{font-family:Fredoka;font-weight:700;src:url(data:font/woff2;base64,${font}) format('woff2');}body{margin:0}</style></head><body>${icon.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: new URL(`../public/icon-${size}.png`, import.meta.url).pathname, omitBackground: true });
}
await browser.close();
console.log('wrote public/icon.svg and icon-180/192/512.png');
