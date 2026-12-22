/** The full-screen big win: a painted scene, extruded lettering, the star of the show and a count-up plaque. */
export interface Showcase {
  /** jerry | sandy | oliver: picks the colors. */
  theme: string;
  scene: string;
  /** The two lines of lettering. */
  top: string;
  main: string;
  hero: string;
  /** Drawn in front of the hero, at the bottom of the screen. */
  front?: string;
  mult: number;
  button: string;
}

const times100 = (m: number) => (m >= 100 ? Math.floor(m) : Number(m.toFixed(1)));

/** Goes in a game's modal: it fills the screen, and [data-c] counts up like on any win card. */
export function showcase(s: Showcase): string {
  return `<div class="showcase sc-${s.theme}">
    <div class="sc-scene">${s.scene}</div>
    <h2 class="sc-title${s.main.length > 5 ? ' long' : ''}"><span class="sc-top">${s.top}</span> <span class="sc-main">${s.main}</span></h2>
    <div class="sc-hero">${s.hero}</div>
    ${s.front ? `<div class="sc-front">${s.front}</div>` : ''}
    <div class="sc-foot"><div class="sc-plaque"><b data-c>0.00</b><span>${times100(s.mult)}x your bet</span></div><button class="btn" data-close>${s.button}</button></div>
  </div>`;
}
