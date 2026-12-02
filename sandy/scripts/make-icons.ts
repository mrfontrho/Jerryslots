/**
 * Generates When Jerry Met Sandy's icons: sandy/public/icon.svg, then PNGs rendered with the
 * pre-installed Playwright browser. Run: npx tsx sandy/scripts/make-icons.ts
 */
import { writeFileSync } from 'node:fs';
import { PX_DEFS, jerryHead34 } from '../../src/art/pixar';
import { SANDY_DEFS, sandyHead } from '../src/art/sandy';

const strip = (d: string) => d.replace(/<svg[^>]*>/, '').replace('</svg>', '');
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
${strip(PX_DEFS)}${strip(SANDY_DEFS)}
<defs><linearGradient id="iconSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb8ff"/><stop offset="1" stop-color="#bfeaff"/></linearGradient></defs>
<rect width="512" height="512" rx="112" fill="url(#iconSky)"/>
<path d="M256 470 C120 380 70 270 140 220 C190 186 236 214 256 254 C276 214 322 186 372 220 C442 270 392 380 256 470Z" fill="#ff8fb1" opacity=".9"/>
<path d="M0 420 Q130 380 260 410 T512 400 V512 H0Z" fill="#6fd04a"/>
<g transform="translate(-30 90) scale(1.38)">${jerryHead34('joy')}</g>
<g transform="translate(250 104) scale(1.3)">${sandyHead('happy')}</g>
</svg>`;
writeFileSync(new URL('../public/icon.svg', import.meta.url), icon);

// Playwright is pre-installed globally in this environment (not a project dependency).
const { createRequire } = await import('node:module');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? 'playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const size of [180, 192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${icon.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: new URL(`../public/icon-${size}.png`, import.meta.url).pathname, omitBackground: true });
}
await browser.close();
console.log('wrote sandy/public/icon.svg and PNGs');
