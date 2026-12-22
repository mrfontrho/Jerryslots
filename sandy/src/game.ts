import { DEFS, pawIcon } from '../../src/art/art';
import { jerryHead34, jerrySitting, mamaFace3D } from '../../src/art/pixar';
import { sound } from '../../src/audio';
import { cryptoRng } from '../../src/math/rng';
import { countUp, cents, el, fmt, load, save, sleep, speed, wait } from '../../src/ui/dom';
import { SHARE_QR_SVG, SHARE_URL } from './art/qr';
import { SANDY_DEFS, dogBowl, sandyFlop, sandyHead, sandySitting, woofBurst } from './art/sandy';
import { symbolArt } from './art/symbols';
import { LOVE_SCENE, MOON_HEART, NIGHT_SCENE, TABLE } from './art/night';
import { showcase } from '../../src/ui/showcase';
import {
  BASE_LINE_PAYS, BET_STEPS, BONUS, BONUS_LINE_PAYS, BONUS_REFILL, BUY, COINS, LIMITS, STARTING_BALANCE,
} from './math/config';
import { BonusKind, BonusResult, LineWin, Pot, RoundResult, SandyHop, SpinOutcome, collapse, evaluateLines, playBuyRound, playRound } from './math/engine';
import { BASE_LINES, BONUS_LINES } from './math/lines';
import { BASE_ROWS, BONUS_ROWS, PAYING, PREMIUM, REELS, S, SYMBOL_NAMES } from './math/symbols';
import { CascadeGrid } from './ui/grid';

const HOME_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 2 11.5h3V20h5.5v-5.5h3V20H19v-8.5h3z"/></svg>';
const rng = cryptoRng();
const K = 'wjms-'; // storage key prefix (separate from Jerry Has Bills)

const svgWrap = (inner: string) => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
const jerryFace = () => `<g transform="translate(-10 4) scale(.95)">${jerryHead34('joy')}</g>`;
const SHARE_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" style="vertical-align:-3px"><path d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z"/></svg>';

const QUIPS_IDLE: [Pot, string][] = [
  ['jerry', 'Sandy! Look at all these treats!'],
  ['sandy', 'Jerry, you’re such a good boy.'],
  ['jerry', 'Coins go in my bowl!'],
  ['sandy', 'Can I flop now?'],
  ['jerry', 'I’ll bark at the bones for you!'],
  ['sandy', 'Eight of a kind? Ooh!'],
];
const QUIPS_WIN: [Pot, string][] = [['jerry', 'Woof woof!'], ['sandy', 'Tail wags!'], ['jerry', 'Treats for Sandy!'], ['sandy', 'Belly rubs for Jerry!']];
const BONUS_NAME: Record<BonusKind, string> = { jerry: 'Jerry’s Bark Bonus', sandy: 'Sandy’s Snore Bonus', both: 'Jerry + Sandy Bonus' };

export class Game {
  private root: HTMLElement;
  private grid!: CascadeGrid;
  private balance = load<number>(K + 'balance', STARTING_BALANCE);
  private betIndex = load<number>(K + 'bet', 2);
  private busy = false;
  private autoLeft = 0;
  private inBonus = false;
  private bonusAuto = false;
  private bonusWaiter: (() => void) | null = null;
  private spins = 0;
  private lastBaseGrid: number[] = [];
  /** Coins in each bowl since its last bonus (just for show: every coin has the same chance). */
  private bowls = (() => { const v = load<Record<Pot, number>>(K + 'bowls', { jerry: 0, sandy: 0 }); return { jerry: Number(v?.jerry) || 0, sandy: Number(v?.sandy) || 0 }; })();
  /** Demo mode (?demo=jerry|sandy|both|tumble|coin|big|love): the next spins show that feature. */
  private demo: string[] = (new URLSearchParams(location.search).get('demo') ?? '').split(',').filter(Boolean);

  private $ = {} as {
    balance: HTMLElement; bet: HTMLElement; win: HTMLElement; spin: HTMLButtonElement; auto: HTMLButtonElement; speedBtn: HTMLButtonElement;
    betDown: HTMLButtonElement; betUp: HTMLButtonElement; bubble: HTMLElement; modal: HTMLElement; banner: HTMLElement; fbar: HTMLElement;
    machine: HTMLElement; sound: HTMLButtonElement; game: HTMLElement; pots: Record<Pot, HTMLElement>; dogs: Record<Pot, HTMLElement>;
  };

  constructor(root: HTMLElement) {
    this.root = root;
    if (!(this.betIndex >= 0 && this.betIndex < BET_STEPS.length)) this.betIndex = 2;
    if (!(this.balance >= 0)) this.balance = STARTING_BALANCE;
    speed.level = Math.min(3, Math.max(1, Number(load<number>(K + 'speed', 1)) || 1)) as 1 | 2 | 3;
    this.build();
    this.idleGrid();
    this.updateHud();
    this.say('jerry', 'Sandy, wanna play?', 4000);
  }

  private get bet() { return BET_STEPS[this.betIndex]; }

  /* ------------------------------------------------------------ */
  /* App shell hooks: install, update, toasts                      */
  /* ------------------------------------------------------------ */

  onInstall: (() => void | Promise<void>) | null = null;
  private idleQueue: (() => void)[] = [];

  /** Called when the player taps the home button (set by the app shell). */
  onHome: (() => void) | null = null;
  private cleanups: (() => void)[] = [];
  private listen(target: EventTarget, type: string, fn: (e: Event) => void) {
    target.addEventListener(type, fn);
    this.cleanups.push(() => target.removeEventListener(type, fn));
  }
  /** True when the game can be left for the home screen (nothing playing, no bonus, no dialog). */
  canLeave() { return this.isIdle() && !this.inBonus; }
  /** Stop everything this game started outside its own elements, and clear it away. */
  destroy() {
    this.autoLeft = 0;
    this.cleanups.splice(0).forEach((f) => f());
    sound.stopMusic();
    this.root.innerHTML = '';
  }

  setInstallable(on: boolean) { (this.root.querySelector('.install-chip') as HTMLElement).hidden = !on; }
  whenIdle(fn: () => void) { if (this.isIdle()) fn(); else this.idleQueue.push(fn); }
  private isIdle() { return !this.busy && this.autoLeft === 0 && !this.$.modal.classList.contains('open'); }
  private flushIdle() { if (!this.isIdle()) return; this.idleQueue.splice(0).forEach((f) => f()); }

  toast(text: string, ms = 3200) {
    const t = this.root.querySelector('.toast') as HTMLElement;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout((t as unknown as { _t?: number })._t);
    (t as unknown as { _t?: number })._t = window.setTimeout(() => t.classList.remove('show'), ms);
  }

  showInstallHelp(ios: boolean) {
    void this.modal(`
      <div class="art pair"><div>${sandy()}</div><div>${svgWrap(jerryFace())}</div></div>
      <h2>PUT JERRY &amp; SANDY ON YOUR PHONE</h2>
      ${ios
        ? `<p>In Safari, tap the <b>Share</b> button (the square with an arrow), then <b>Add to Home Screen</b>.</p>`
        : `<p>Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>`}
      <p>Once installed, the game plays offline and updates itself automatically.</p>
      <button class="btn" data-close>Got it</button>`);
  }

  /* ------------------------------------------------------------ */
  /* Layout                                                        */
  /* ------------------------------------------------------------ */

  private build() {
    this.root.innerHTML = `${DEFS}${SANDY_DEFS}<div class="park night">${NIGHT_SCENE}</div>
    <div class="game wjms" data-mode="base">
      <header class="top">
        <div class="hdr-left"><button class="icon-btn home-btn" data-act="home" aria-label="Home: choose a game">${HOME_ICON}</button><button class="icon-btn" data-act="info" aria-label="Paytable and rules">i</button></div>
        <h1 class="logo"><span class="l1">When Jerry met</span><span class="l2"><span class="sandy-tag">Sandy</span></span></h1>
        <button class="icon-btn" data-act="sound" aria-label="Sound on or off"></button>
      </header>
      <section class="stage">
        <div class="feature-bar"></div>
        <div class="pal jerry">
          <div class="dog">${jerrySitting('joy')}</div>
          <div class="pot" data-pot="jerry">${dogBowl('jerry', 0)}</div>
        </div>
        <div class="table" aria-hidden="true">${TABLE}</div>
        <div class="pal sandy">
          <div class="pot" data-pot="sandy">${dogBowl('sandy', 0)}</div>
          <div class="dog">${sandySitting('happy')}</div>
        </div>
        <div class="bubble hide"></div>
        <button class="install-chip" data-act="install" hidden>Install app</button>
      </section>
      <section class="machine">
        <div class="trigger-hint" aria-live="polite">
          <div class="th-slide on"><span class="th-sym">${symbolArt(S.COIN_J)}</span><span>to Jerry’s bowl = <b>Bark Bonus</b> chance</span></div>
          <div class="th-slide"><span class="th-sym">${symbolArt(S.COIN_S)}</span><span>to Sandy’s bowl = <b>Snore Bonus</b> chance</span></div>
          <div class="th-slide"><span class="th-sym">${symbolArt(S.COIN_JS)}</span><span>goes to <b>both bowls</b></span></div>
          <div class="th-slide"><span class="th-num">3+</span><span>on a line pays, then <b>tumbles</b></span></div>
        </div>
      </section>
      <div class="winbar" aria-live="polite">Spin to help Jerry win Sandy’s heart!</div>
      <footer class="controls">
        <div class="left-col">
          <div class="box"><div class="k">Balance</div><div class="v" data-el="balance"></div></div>
          <div class="small-btns"><button data-act="auto">Auto</button><button data-act="buy" class="buy">Buy</button></div>
        </div>
        <button class="spin-btn" data-act="spin" aria-label="Spin"><span class="paw">${pawIcon('#fff')}</span></button>
        <div class="right-col">
          <div class="box"><div class="k">Bet</div>
            <div class="bet-row"><button data-act="bet-" aria-label="Lower bet">−</button><span class="v" data-el="bet"></span><button data-act="bet+" aria-label="Raise bet">+</button></div>
          </div>
          <div class="small-btns"><button data-act="speed" aria-label="Spin speed">Speed</button></div>
        </div>
      </footer>
      <div class="banner"></div>
      <div class="modal" role="dialog" aria-modal="true"><div class="card"></div></div>
      <div class="toast" role="status" aria-live="polite"></div>
    </div>`;
    const q = <T extends HTMLElement>(sel: string) => this.root.querySelector(sel) as T;
    this.$ = {
      balance: q('[data-el=balance]'), bet: q('[data-el=bet]'), win: q('.winbar'), spin: q('[data-act=spin]'),
      auto: q('[data-act=auto]'), speedBtn: q('[data-act=speed]'), betDown: q('[data-act="bet-"]'), betUp: q('[data-act="bet+"]'),
      bubble: q('.bubble'), modal: q('.modal'), banner: q('.banner'), fbar: q('.feature-bar'), machine: q('.machine'),
      sound: q('[data-act=sound]'), game: q('.game'),
      pots: { jerry: q('[data-pot=jerry]'), sandy: q('[data-pot=sandy]') },
      dogs: { jerry: q('.pal.jerry .dog'), sandy: q('.pal.sandy .dog') },
    };
    this.grid = new CascadeGrid(this.$.machine);
    this.grid.root.addEventListener('pointerdown', () => { if (this.busy && !this.bonusWaiter) speed.hurry = true; });
    const refit = () => this.fit();
    this.listen(window, 'resize', refit);
    if (window.visualViewport) this.listen(window.visualViewport, 'resize', refit);
    this.listen(window, 'orientationchange', () => setTimeout(refit, 250));
    requestAnimationFrame(refit);
    document.fonts?.ready.then(refit).catch(() => {});
    this.root.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
      if (!btn || (btn as HTMLButtonElement).disabled) return;
      sound.unlock();
      this.onAction(btn.dataset.act!);
    });
    this.listen(window, 'keydown', (e: Event) => {
      if (!(e instanceof KeyboardEvent)) return;
      if (e.code === 'Space' && !this.$.modal.classList.contains('open')) { e.preventDefault(); sound.unlock(); this.onAction('spin'); }
    });
    this.renderSpeedBtn();
    this.renderSoundBtn();
    this.renderBowls();
    const slides = this.root.querySelectorAll<HTMLElement>('.trigger-hint .th-slide');
    let slide = 0;
    const slideTimer = setInterval(() => {
      slides[slide].classList.remove('on');
      slide = (slide + 1) % slides.length;
      slides[slide].classList.add('on');
    }, 4000);
    this.cleanups.push(() => clearInterval(slideTimer));
  }

  private onAction(act: string) {
    switch (act) {
      case 'spin':
        if (this.bonusWaiter) { const go = this.bonusWaiter; this.bonusWaiter = null; go(); return; }
        if (this.autoLeft > 0) { this.autoLeft = 0; this.updateHud(); return; }
        if (this.busy) { speed.hurry = true; return; }
        void this.spin();
        break;
      case 'bet-': if (!this.busy) { this.betIndex = Math.max(0, this.betIndex - 1); sound.click(); this.updateHud(); } break;
      case 'bet+': if (!this.busy) { this.betIndex = Math.min(BET_STEPS.length - 1, this.betIndex + 1); sound.click(); this.updateHud(); } break;
      case 'speed': speed.chosen = (speed.chosen % 3 + 1) as 1 | 2 | 3; save(K + 'speed', speed.chosen); this.renderSpeedBtn(); sound.click(); break;
      case 'auto':
        if (this.inBonus) {
          this.bonusAuto = !this.bonusAuto;
          sound.click();
          this.updateHud();
          if (this.bonusAuto && this.bonusWaiter) { const go = this.bonusWaiter; this.bonusWaiter = null; go(); }
        } else if (!this.busy) void this.openAutoplay();
        break;
      case 'buy': if (!this.busy && this.autoLeft === 0) void this.openBuy(); break;
      case 'info': if (!this.busy) this.openPaytable(); break;
      case 'sound': sound.setMuted(!sound.muted); this.renderSoundBtn(); break;
      case 'install': void this.onInstall?.(); break;
      case 'home': if (this.canLeave()) { sound.click(); this.onHome?.(); } else this.toast('Finish the spin first!', 1800); break;
    }
  }

  private renderSpeedBtn() {
    const b = this.$.speedBtn;
    b.innerHTML = `Speed <span class="arrows">${'<i class="lit">▶</i>'.repeat(speed.chosen)}${'<i>▶</i>'.repeat(3 - speed.chosen)}</span>`;
    b.classList.toggle('on', speed.chosen > 1);
    b.setAttribute('aria-label', `Spin speed ${speed.chosen} of 3`);
  }

  private renderSoundBtn() {
    this.$.sound.innerHTML = sound.muted
      ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 4V5L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
  }

  private renderBowls() {
    for (const p of ['jerry', 'sandy'] as Pot[]) this.$.pots[p].innerHTML = dogBowl(p, Math.min(1, this.bowls[p] / 12));
    save(K + 'bowls', this.bowls);
  }

  private updateHud() {
    this.$.balance.textContent = fmt(this.balance);
    this.$.bet.textContent = fmt(this.bet);
    this.$.betDown.disabled = this.busy || this.betIndex === 0;
    this.$.betUp.disabled = this.busy || this.betIndex === BET_STEPS.length - 1;
    this.$.auto.textContent = this.inBonus ? (this.bonusAuto ? 'Auto on' : 'Auto') : this.autoLeft > 0 ? `${this.autoLeft} left` : 'Auto';
    this.$.auto.classList.toggle('on', this.inBonus ? this.bonusAuto : this.autoLeft > 0);
    (this.root.querySelector('[data-act=buy]') as HTMLButtonElement).disabled = this.busy || this.autoLeft > 0;
    this.$.auto.disabled = this.busy && this.autoLeft === 0 && !this.inBonus;
    this.$.spin.classList.toggle('stop', this.autoLeft > 0);
    this.$.spin.classList.toggle('busy', this.busy && !this.bonusWaiter);
    this.$.spin.classList.toggle('ready', !!this.bonusWaiter);
    this.$.spin.setAttribute('aria-label', this.bonusWaiter ? 'Spin' : this.autoLeft > 0 ? 'Stop autoplay' : this.busy ? 'Hurry' : 'Spin');
    save(K + 'balance', this.balance);
    save(K + 'bet', this.betIndex);
  }

  /** Size the symbols to the space really left once everything else is placed. */
  private fit() {
    const game = this.$.game;
    if (!game) return;
    const h = (sel: string) => (this.root.querySelector(sel) as HTMLElement | null)?.getBoundingClientRect().height ?? 0;
    const cs = getComputedStyle(game);
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const gap = parseFloat(cs.rowGap || cs.gap || '8') || 8;
    const fixed = h('.top') + h('.winbar') + h('.controls');
    const rows = this.grid.rows;
    const stageMin = rows > BASE_ROWS ? 58 : 128;
    const machineExtra = 16 + 10 + 14;
    const byHeight = (game.clientHeight - pad - fixed - stageMin - machineExtra - gap * 4) / rows;
    const byWidth = (game.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 16) / REELS;
    const cell = Math.max(34, Math.floor(Math.min(byHeight, byWidth, 84)));
    game.style.setProperty('--cell', `${cell}px`);
  }

  private say(who: Pot, text: string, ms = 2600) {
    const b = this.$.bubble;
    b.textContent = text;
    b.dataset.who = who;
    b.classList.remove('hide');
    clearTimeout((b as unknown as { _t?: number })._t);
    (b as unknown as { _t?: number })._t = window.setTimeout(() => b.classList.add('hide'), ms);
  }

  private setWinbar(html: string, win = false) {
    this.$.win.innerHTML = html;
    this.$.win.classList.toggle('win', win);
  }

  private idleGrid() {
    const g = [S.JERRY, S.BONE, S.BALL, S.HEART, S.SANDY, S.BOWL, S.VEST, S.LEASH, S.HIPPO, S.BONE, S.SANDY, S.BALL, S.HEART, S.BOWL, S.JERRY, S.HIPPO, S.LEASH, S.VEST];
    this.lastBaseGrid = g;
    this.grid.render(g, BASE_ROWS);
  }

  private async slowly<T>(fn: () => Promise<T>): Promise<T> {
    speed.slow++;
    try { return await fn(); } finally { speed.slow--; }
  }

  private async banner(html: string, ms = 1300) {
    const b = this.$.banner;
    b.innerHTML = html;
    b.classList.add('show');
    await this.slowly(() => wait(ms));
    b.classList.remove('show');
  }

  private confetti(n: number) {
    const colors = ['#ffcf3f', '#ff8fb1', '#3fbf6a', '#7fb8f0', '#1fb3a6', '#fff'];
    for (let i = 0; i < n; i++) {
      const c = el('div', 'confetti');
      c.style.left = `${Math.random() * 100}%`;
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = `${1.6 + Math.random() * 1.6}s`;
      c.style.animationDelay = `${Math.random() * 0.4}s`;
      this.$.game.appendChild(c);
      setTimeout(() => c.remove(), 3800);
    }
  }

  private heartRain(n: number) {
    for (let i = 0; i < n; i++) {
      const h = el('div', 'heart-rain', '♥');
      h.style.left = `${Math.random() * 96}%`;
      h.style.fontSize = `${18 + Math.random() * 26}px`;
      h.style.animationDuration = `${2 + Math.random() * 1.6}s`;
      h.style.animationDelay = `${Math.random() * 0.8}s`;
      this.$.game.appendChild(h);
      setTimeout(() => h.remove(), 4600);
    }
  }

  /** A pay floating up from a spot on the reels (page coordinates). */
  private floatPay(x: number, y: number, text: string, cls = '') {
    const g = this.$.game.getBoundingClientRect();
    const f = el('div', `float-pay ${cls}`, text);
    f.style.left = `${x - g.left}px`;
    f.style.top = `${y - g.top}px`;
    this.$.game.appendChild(f);
    setTimeout(() => f.remove(), 1400);
  }

  /* ------------------------------------------------------------ */
  /* One paid spin                                                 */
  /* ------------------------------------------------------------ */

  private nextRound(): RoundResult {
    const want = this.demo.shift();
    if (!want) return playRound(rng);
    const ok = (r: RoundResult) =>
      want === 'jerry' || want === 'sandy' || want === 'both' ? r.bonus?.kind === want
        : want === 'cascade' || want === 'tumble' ? !r.bonus && r.base.cascades.length >= 3
        : want === 'coin' ? !r.bonus && r.base.coins.some((c) => c.kind === S.COIN_JS)
        : want === 'love' ? !!r.bonus && r.bonus.total >= 100 && r.bonus.total < 160
        : want === 'big' ? !r.bonus && r.total >= 15
        : true;
    for (let i = 0; i < 3_000_000; i++) { const r = playRound(rng); if (ok(r)) return r; }
    return playRound(rng);
  }

  private async spin(buy?: BonusKind) {
    const bet = this.bet;
    const cost = buy ? cents(BUY[buy] * bet) : bet;
    if (this.balance + 1e-9 < cost) {
      this.autoLeft = 0;
      if (this.busy) return;
      await this.slowly(() => this.mamaBailout());
      if (this.balance + 1e-9 < cost) { this.updateHud(); return; }
    }
    this.busy = true;
    speed.hurry = false;
    this.balance = cents(this.balance - cost);
    this.spins++;
    this.updateHud();
    this.grid.clearWins();
    this.clearLines();
    this.setWinbar(buy ? `Bought: ${BONUS_NAME[buy]}!` : 'Good luck, Jerry &amp; Sandy!');
    sound.spinStart();

    const result = buy ? playBuyRound(buy, rng) : this.nextRound();
    const base = result.base;
    await this.grid.dropIn(base.landed, (r) => {
      sound.reelStop(r);
      for (let row = 0; row < base.rows; row++) if (base.landed[r * base.rows + row] >= S.COIN_J) sound.special();
    }, BASE_ROWS);
    speed.hurry = false;

    // Coins kick up to the bowls (each one can start that bowl's bonus), then their squares fill in.
    if (result.coinEvents.length) {
      await this.kickCoins(result);
      if (base.coinFill) await this.grid.collapse(base.coinFill.removed, new Set(), base.coinFill.grid);
    }
    await this.playCascades(base, bet, 0, new Set());
    this.lastBaseGrid = base.finalGrid.slice();

    const bonus = result.bonus;
    if (bonus) {
      this.autoLeft = 0;
      this.inBonus = true;
      this.bonusAuto = false;
      this.updateHud();
      await this.playBonus(bonus, bet);
      this.inBonus = false;
      this.bonusAuto = false;
      this.bonusWaiter = null;
    }

    const total = cents(result.total * bet);
    if (result.capped) this.say('jerry', `Max win reached: ${LIMITS.roundCap}x!`, 3500);
    this.balance = cents(this.balance + total);
    if (total > 0) {
      this.setWinbar(`WIN ${fmt(total)}${bonus && base.win > 0 ? `<span class="small">includes ${fmt(cents(base.win * bet))} from the spin</span>` : ''}`, true);
      if (!bonus && result.total >= 15) await this.slowly(() => this.bigWin(result.total, total));
      else if (Math.random() < 0.4) { const [who, line] = pick(QUIPS_WIN); this.say(who, line); }
    } else {
      this.setWinbar(this.spins % 9 === 0 ? 'So close! Sandy believes in you.' : '&nbsp;');
      if (this.spins % 7 === 0) { const [who, line] = pick(QUIPS_IDLE); this.say(who, line, 3000); }
    }
    this.busy = false;
    speed.hurry = false;
    this.updateHud();
    this.flushIdle();

    if (this.autoLeft > 0) {
      await sleep(500 * speed.factor);
      if (this.autoLeft > 0 && !this.busy) { this.autoLeft--; void this.spin(); }
    }
  }

  /** Each coin flies to its bowl (a Jerry & Sandy coin splits and goes to both). */
  private async kickCoins(result: RoundResult) {
    const events = result.coinEvents.slice().sort((a, b) => a.cell - b.cell);
    for (const e of events) {
      const from = this.grid.cellCenter(e.cell);
      const coinEl = this.grid.cell(e.cell);
      coinEl?.classList.add('coin-kick');
      sound.plate();
      await wait(220);
      this.grid.remove(e.cell);
      await Promise.all(e.pots.map((p, k) => this.flyCoin(from, p, e.pots.length > 1 ? (k ? S.COIN_S : S.COIN_J) : e.kind, k * 60)));
      for (const p of e.pots) {
        this.bowls[p]++;
        this.renderBowls();
      }
      // The bowl rattles for a moment: will it start the bonus?
      e.pots.forEach((p) => this.$.pots[p].classList.add('rattle'));
      await wait(320);
      e.pots.forEach((p) => this.$.pots[p].classList.remove('rattle'));
      for (const p of e.triggered) {
        this.$.pots[p].classList.add('triggered');
        this.$.dogs[p].classList.add('cheer');
        sound.link();
        if (p === 'jerry') { sound.bark(0.1); sound.bark(0.32); }
        this.say(p, p === 'jerry' ? 'BARK BONUS! Woof!' : 'SNORE BONUS! Zzz…', 2600);
        this.confetti(18);
        await this.slowly(() => wait(900));
      }
    }
  }

  private async flyCoin(from: { x: number; y: number; size: number }, pot: Pot, kind: number, delay: number) {
    await sleep(delay);
    const g = this.$.game.getBoundingClientRect();
    const to = this.$.pots[pot].getBoundingClientRect();
    const size = from.size * 1.3;
    const fly = el('div', 'coin-fly', symbolArt(kind));
    Object.assign(fly.style, { left: `${from.x - g.left - size / 2}px`, top: `${from.y - g.top - size / 2}px`, width: `${size}px`, height: `${size}px` });
    this.$.game.appendChild(fly);
    const dx = to.left + to.width / 2 - from.x;
    const dy = to.top + to.height * 0.35 - from.y;
    await fly.animate([
      { transform: 'translate(0,0) scale(1) rotate(0)' },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.55 - 70}px) scale(1.15) rotate(200deg)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.5) rotate(400deg)` },
    ], { duration: Math.max(260, 640 * speed.factor), easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' }).finished;
    fly.remove();
    sound.plate();
    const pe = this.$.pots[pot];
    pe.classList.remove('bump'); void pe.offsetWidth; pe.classList.add('bump');
  }

  /**
   * Each tumble: the winning lines pay, their symbols pop (Sandy stays), and new ones fall in,
   * until no line wins.
   */
  private async playCascades(o: SpinOutcome, bet: number, shown: number, fixed: Set<number>, onWin?: (v: number) => void): Promise<number> {
    let step = 0;
    for (const c of o.cascades) {
      step++;
      // A tap only fast-forwards the step that's playing; each new tumble starts at normal speed.
      speed.hurry = false;
      const cells = new Set<number>();
      c.lines.forEach((w) => w.cells.forEach((i) => cells.add(i)));
      this.grid.showWins(cells);
      if (c.lines.some((w) => w.cells.some((i) => fixed.has(i)))) this.grid.sandyWin(true);
      this.drawLines(c.lines, o.rows);
      sound.win(c.pay >= 5 ? 'big' : c.pay >= 1 ? 'medium' : 'small');
      for (const w of c.lines) {
        const mid = this.grid.cellCenter(w.cells[Math.floor(w.cells.length / 2)]);
        this.floatPay(mid.x, mid.y, fmt(cents(w.pay * bet)), 'cascade');
      }
      const best = c.lines.reduce((a, b) => (b.pay > a.pay ? b : a), c.lines[0]);
      const label = `${best.length} × ${SYMBOL_NAMES[best.symbol]}${c.lines.length > 1 ? ` + ${c.lines.length - 1} more line${c.lines.length > 2 ? 's' : ''}` : ''}`;
      const word = step > 1 ? `TUMBLE x${step}! ` : '';
      this.setWinbar(`WIN <span data-c>${fmt(cents(shown * bet))}</span><span class="small">${word}${label}</span>`, true);
      const next = shown + c.pay;
      await countUp(this.$.win.querySelector('[data-c]') as HTMLElement, shown * bet, next * bet, Math.min(1200, 380 + c.pay * 90), fmt, () => sound.tick());
      shown = next;
      onWin?.(shown);
      await wait(c.pay >= 1 ? 700 : 520);
      this.grid.clearWins();
      this.grid.sandyWin(false);
      this.clearLines();
      await this.grid.pop(c.removed);
      sound.munch();
      await this.grid.collapse(c.removed, fixed, c.grid);
      // Bonuses: Sandy hops to a new spot or wanders off; at the end of a chain, Jerry barks.
      speed.hurry = false;
      if (c.sandy) await this.sandyHop(c.sandy, fixed);
      speed.hurry = false;
      if (c.bark) {
        await this.jerryBark(c.bark.removed.length, !c.bark.big);
        await this.grid.scare(c.bark.removed);
        await this.grid.collapse(c.bark.removed, fixed, c.bark.grid);
      }
      await wait(120);
    }
    return shown;
  }

  /**
   * End of a bonus spin with Sandy still on the reels: she gets up and leaves, and her squares
   * refill from above (presentation only: the spin's pays are settled). The new symbols are
   * picked so they don't form a winning line, which would look like an unpaid win.
   */
  private async sandyRetires(fixed: Set<number>) {
    const cells = [...fixed];
    this.say('sandy', pick(['*stretch* See you next spin!', 'Zzz… new spot next spin!', '*yawn* Moving beds!']), 1600);
    await this.grid.sandyFlop(-1, '');
    fixed.clear();
    const rows = this.grid.rows;
    const shown = this.grid.grid;
    let next: number[] | null = null;
    for (let tries = 0; tries < 40 && !next; tries++) {
      const g = collapse(shown, rows, new Set(cells), fixed, BONUS_REFILL, Math.random);
      if (!evaluateLines(g, rows, BONUS_LINES, BONUS_LINE_PAYS).length) next = g;
    }
    if (next) await this.grid.collapse(cells, fixed, next);
    else cells.forEach((c) => this.grid.remove(c));
    await wait(150);
  }

  /** After a win she was part of, Sandy gets up: she flops onto a new 2x2, or leaves for the rest of the spin. */
  private async sandyHop(h: SandyHop, fixed: Set<number>) {
    if (h.action === 'move') {
      this.say('sandy', pick(['Hmm, not comfy… *hop*', 'Better spot! Zzz…', '*hop* *flop*', 'Scoot over! Zzz…']), 1600);
      this.grid.cover(h.to);
      sound.munch();
      await this.grid.sandyFlop(h.at, sandyFlop());
      sound.reelStop(0);
      fixed.clear(); h.to.forEach((c) => fixed.add(c));
      await this.grid.collapse(h.from.filter((c) => !fixed.has(c)), fixed, h.grid);
    } else {
      this.say('sandy', pick(['*yawn* Bedtime!', 'Off to my blanket… Zzz', 'Nap time somewhere else!']), 1600);
      await this.grid.sandyFlop(-1, '');
      fixed.clear();
      await this.grid.collapse(h.from, fixed, h.grid);
    }
    await wait(100);
  }

  private drawLines(wins: LineWin[], rows: number) {
    this.clearLines();
    const lines = rows > BASE_ROWS ? BONUS_LINES : BASE_LINES;
    const colors = ['#ff3d7f', '#ffb400', '#1fb3a6', '#7a5cff', '#ff6a00', '#2a9df4'];
    const paths = wins.map((w, k) => {
      const pts = lines[w.line].slice(0, w.length).map((row, r) => `${r + 0.5},${row + 0.5}`).join(' ');
      return `<polyline points="${pts}" stroke="${colors[k % colors.length]}"/>`;
    }).join('');
    const svg = el('div', 'line-overlay', `<svg viewBox="0 0 ${REELS} ${rows}" preserveAspectRatio="none">${paths}</svg>`);
    this.grid.fx.appendChild(svg);
  }
  private clearLines() { this.grid.fx.querySelectorAll('.line-overlay').forEach((n) => n.remove()); }

  /* ------------------------------------------------------------ */
  /* The bonuses                                                   */
  /* ------------------------------------------------------------ */

  private featureBar(items: { k: string; v: string; id: string }[]) {
    this.$.fbar.innerHTML = items.map((i) => `<div class="fb-item"><div class="k">${i.k}</div><div class="v" data-fb="${i.id}">${i.v}</div></div>`).join('');
  }
  private fb(id: string, v: string, pulse = false) {
    const n = this.$.fbar.querySelector(`[data-fb="${id}"]`) as HTMLElement | null;
    if (!n) return;
    n.textContent = v;
    if (pulse) { n.classList.remove('big'); void n.offsetWidth; n.classList.add('big'); }
  }

  private bonusGate(hint: string): Promise<void> {
    if (this.bonusAuto) return wait(450);
    return new Promise<void>((resolve) => {
      this.bonusWaiter = () => { clearTimeout(t); this.updateHud(); resolve(); };
      this.updateHud();
      const t = setTimeout(() => { if (this.bonusWaiter) this.setWinbar(hint); }, 900);
    });
  }

  private async playBonus(b: BonusResult, bet: number) {
    const kind = b.kind;
    sound.special();
    this.heartRain(kind === 'both' ? 40 : 18);
    this.confetti(30);
    const title = kind === 'jerry' ? '<span>JERRY’S</span><span>BARK BONUS!</span>' : kind === 'sandy' ? '<span>SANDY’S</span><span>SNORE BONUS!</span>' : '<span>JERRY + SANDY</span><span>COMBINED BONUS!</span>';
    this.$.banner.classList.add('bonus-banner');
    await this.banner(`${title}<small>${BONUS.spins} spins on a 6x6 · ${BONUS_LINES.length} tumbling lines</small>`, 2400);
    this.$.banner.classList.remove('bonus-banner');
    (['jerry', 'sandy'] as Pot[]).forEach((p) => { this.$.pots[p].classList.remove('triggered'); this.$.dogs[p].classList.remove('cheer'); });

    // The reels grow to 6x6.
    const g = this.$.game;
    g.dataset.mode = 'bonus';
    g.dataset.kind = kind;
    this.clearLines();
    this.grid.clearWins();
    sound.startMusic(kind === 'sandy' ? 'heart' : 'walk');
    const blank = new Array(REELS * BONUS_ROWS).fill(S.HEART).map((_, i) => PAYING[(i * 7) % PAYING.length]);
    this.grid.render(blank, BONUS_ROWS);
    this.fit();
    this.featureBar([{ k: 'Spin', v: `0 / ${BONUS.spins}`, id: 'spin' }, { k: 'Bonus win', v: '0.00', id: 'win' }]);
    this.setWinbar(kind === 'jerry' ? 'Jerry barks the plain symbols away!' : kind === 'sandy' ? 'Sandy flops down as a 2x2 wild!' : 'Jerry barks AND Sandy flops!');
    await this.slowly(() => wait(900));

    let total = 0;
    for (let k = 0; k < b.spins.length; k++) {
      const o = b.spins[k];
      await this.bonusGate(`Tap SPIN for spin ${k + 1} of ${BONUS.spins}`);
      this.busy = true;
      this.updateHud();
      speed.hurry = false;
      this.fb('spin', `${k + 1} / ${BONUS.spins}`, true);
      this.grid.clearWins();
      this.clearLines();
      this.setWinbar(`Spin ${k + 1} of ${BONUS.spins}`);
      await this.grid.sandyFlop(-1, '');
      sound.spinStart();
      await this.grid.dropIn(o.landed, (r) => sound.reelStop(r), BONUS_ROWS);
      speed.hurry = false;
      const fixed = new Set(o.sandy);
      if (o.sandyAt >= 0) {
        this.$.dogs.sandy.classList.add('cheer');
        sound.munch();
        await this.grid.sandyFlop(o.sandyAt, sandyFlop());
        sound.reelStop(0);
        this.say('sandy', pick(['*flop* Zzz…', 'Snore… snore…', 'Comfy! Zzz…', 'This spot is mine! Zzz…']), 1800);
        this.$.dogs.sandy.classList.remove('cheer');
        await wait(250);
      }
      if (o.bark) {
        await this.jerryBark(o.bark.removed.length);
        await this.grid.scare(o.bark.removed);
        await this.grid.collapse(o.bark.removed, fixed, o.bark.grid);
        await wait(150);
      }
      const update = (v: number) => this.fb('win', fmt(cents(Math.min(LIMITS.bonusCap, v) * bet)), true);
      total = await this.playCascades(o, bet, total, fixed, update);
      // The spin is over: if Sandy is still lying on the reels, she gets up and leaves now,
      // so she doesn't look like she'll help where she is (she flops somewhere new next spin).
      if (fixed.size) await this.sandyRetires(fixed);
      if (!o.win) this.setWinbar(k + 1 < b.spins.length ? 'No win this spin. Keep going!' : '&nbsp;');
      await wait(400);
      this.busy = false;
      this.updateHud();
    }
    this.busy = true;
    this.updateHud();
    sound.stopMusic();
    await this.grid.sandyFlop(-1, '');
    const amount = cents(b.total * bet);
    if (b.rawTotal > b.total) this.say('jerry', `Bonus max reached: ${LIMITS.bonusCap}x!`, 3500);
    // 100x or more, from any of the three bonuses: the Puppy Love celebration first.
    if (b.total >= 100) await this.slowly(() => this.puppyLove(b.total));
    await this.slowly(() => this.bonusResult(kind, b.total, amount));
    g.dataset.mode = 'base';
    delete g.dataset.kind;
    this.$.fbar.innerHTML = '';
    this.grid.clearWins();
    this.clearLines();
    this.grid.render(this.lastBaseGrid, BASE_ROWS);
    this.fit();
    for (const p of ['jerry', 'sandy'] as Pot[]) if (kind === p || kind === 'both') this.bowls[p] = 0;
    this.renderBowls();
  }

  /** Jerry barks at the reels: the plain symbols get scared and run off. */
  /** Jerry barks at the reels (the big bark when a spin lands, or a small one after a tumble). */
  private async jerryBark(n: number, small = false) {
    const dog = this.$.dogs.jerry;
    dog.classList.add('barking');
    const woof = el('div', small ? 'woof-burst small' : 'woof-burst', woofBurst());
    this.$.machine.appendChild(woof);
    if (small) sound.bark(0, 1.1);
    else { sound.bark(0); sound.bark(0.2, 1.05); sound.bark(0.42, 0.95); }
    this.grid.root.classList.add('shake');
    if (!small) this.say('jerry', n > 6 ? 'WOOF! Scram, you lot!' : 'Woof! Go away!', 1600);
    else if (Math.random() < 0.4) this.say('jerry', pick(['Woof!', 'And stay out!', 'Shoo!']), 1100);
    await wait(small ? 380 : 650);
    this.grid.root.classList.remove('shake');
    dog.classList.remove('barking');
    setTimeout(() => woof.remove(), 400);
  }

  /**
   * Puppy Love (a bonus paying 100x or more): fireworks over the bistro, a giant beating heart,
   * Jerry and Sandy racing in from both sides to boop noses, and "Puppy Love WIN!" in pink
   * neon. Always plays in full, whatever the spin speed.
   */
  private async puppyLove(mult: number) {
    const ov = el('div', 'puppy-love', `
      <div class="pl-sky">${LOVE_SCENE}</div>
      <div class="pl-heart">${MOON_HEART}</div>
      <div class="pl-title"><span class="pl-script">Puppy Love</span><span class="pl-win">WIN!</span><span class="pl-x">${Math.floor(mult)}x your bet!</span></div>
      <div class="pl-pups">
        <div class="pl-dog pl-jerry">${jerrySitting('joy')}</div>
        <div class="pl-boop">♥</div>
        <div class="pl-dog pl-sandy">${sandySitting('happy')}</div>
      </div>`);
    this.$.game.appendChild(ov);
    sound.win('big');
    sound.heart();
    // Fireworks over the night sky, a few at a time.
    const colors = ['#ff4fa3', '#ffd23a', '#7fd8ff', '#ff8a3d', '#b98cff', '#fff'];
    const burst = () => {
      const fw = el('div', 'pl-firework');
      fw.style.left = `${10 + Math.random() * 80}%`;
      fw.style.top = `${6 + Math.random() * 34}%`;
      const c = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 14; i++) {
        const sp = el('i');
        sp.style.setProperty('--a', `${(360 / 14) * i}deg`);
        sp.style.background = c;
        sp.style.boxShadow = `0 0 6px ${c}`;
        fw.appendChild(sp);
      }
      ov.appendChild(fw);
      sound.tick();
      setTimeout(() => fw.remove(), 1300);
    };
    const fwTimer = window.setInterval(() => { burst(); if (Math.random() < 0.5) burst(); }, 260);
    burst(); burst();
    this.heartRain(36);
    this.confetti(50);
    requestAnimationFrame(() => ov.classList.add('go'));
    // The pups race in and meet in the middle...
    await sleep(900);
    sound.bark(0.05); sound.bark(0.3, 1.05);
    await sleep(1100);
    // ...and boop noses.
    ov.classList.add('boop');
    sound.call();
    sound.heart();
    this.heartRain(24);
    await sleep(2600);
    clearInterval(fwTimer);
    // The win card opens over the same scene, so this one just slips away underneath it.
    ov.style.zIndex = '59';
    setTimeout(() => ov.remove(), 700);
  }

  private async bonusResult(kind: BonusKind, mult: number, amount: number) {
    const big = mult >= 100;
    sound.win('big');
    this.confetti(big ? 70 : 36);
    this.heartRain(big ? 40 : 16);
    await this.modal(big ? this.loveCard('WIN!', mult) : `
      <div class="art pair"><div>${svgWrap(jerryFace())}</div><div>${sandy()}</div></div>
      <h2>${BONUS_NAME[kind].toUpperCase()}</h2>
      <div class="bigwin" data-c>0.00</div>
      <p>${mult.toFixed(mult >= 10 ? 0 : 1)}x your bet</p>
      <button class="btn" data-close>Woof!</button>`,
      async (card) => { await countUp(card.querySelector('[data-c]') as HTMLElement, 0, amount, 1800, fmt, () => sound.tick()); },
      this.bonusAuto ? 3500 : 0);
  }

  /** The heart-moon scene with both pups. */
  private loveCard(main: string, mult: number): string {
    return showcase({ theme: 'sandy', scene: LOVE_SCENE, top: 'Puppy love', main, hero: `<div class="sc-moon">${MOON_HEART}</div><div>${jerrySitting('joy')}</div><div>${sandySitting('happy')}</div>`, mult, button: 'Woof!' });
  }

  private async bigWin(mult: number, amount: number) {
    const main = mult >= 100 ? 'PAWSOME!' : mult >= 40 ? 'HUGE WIN' : 'BIG WIN';
    this.confetti(40);
    sound.win('big');
    await this.modal(this.loveCard(main, mult),
      async (card) => { await countUp(card.querySelector('[data-c]') as HTMLElement, 0, amount, 1800, fmt, () => sound.tick()); },
      this.autoLeft > 0 ? 3000 : 0);
  }

  /* ------------------------------------------------------------ */
  /* Dialogs                                                       */
  /* ------------------------------------------------------------ */

  private modal(html: string, onOpen?: (card: HTMLElement) => Promise<void> | void, autoMs = 0): Promise<string> {
    const modal = this.$.modal;
    const card = modal.querySelector('.card') as HTMLElement;
    card.innerHTML = html;
    card.scrollTop = 0;
    modal.classList.add('open');
    return new Promise((resolve) => {
      let done = false;
      const finish = (val: string) => {
        if (done) return;
        done = true;
        modal.classList.remove('open');
        card.removeEventListener('click', onClick);
        resolve(val);
        setTimeout(() => this.flushIdle(), 0);
      };
      const onClick = (e: Event) => {
        const b = (e.target as HTMLElement).closest('[data-close]') as HTMLElement | null;
        if (b) { sound.unlock(); sound.click(); finish(b.dataset.close || 'ok'); }
      };
      card.addEventListener('click', onClick);
      void Promise.resolve(onOpen?.(card)).then(() => { if (autoMs) setTimeout(() => finish('auto'), autoMs); });
      (card.querySelector('[data-close]') as HTMLElement | null)?.focus({ preventScroll: true });
    });
  }

  private async openAutoplay() {
    const choice = await this.modal(`
      <h2>AUTOPLAY</h2>
      <p>How many spins? Autoplay stops when a bonus starts or when you tap the spin button. Inside a bonus, tap SPIN for each spin, or toggle AUTO to let it play itself.</p>
      <div class="btn-row">${[10, 25, 50, 100].map((n) => `<button class="btn" data-close="${n}">${n}</button>`).join('')}</div>
      <button class="btn alt" data-close="0">Cancel</button>`);
    const n = Number(choice);
    if (n > 0) { this.autoLeft = n - 1; void this.spin(); }
  }

  /** Not enough credits: Mama swoops in and adds 1,000. */
  private async mamaBailout() {
    this.busy = true;
    this.updateHud();
    const ov = el('div', 'bailout', `
      <div class="bo-bubble">Don’t worry, pups.<br><b>Mama’s got your treats!</b></div>
      <div class="bo-mama">${svgWrap(mamaFace3D())}</div>
      <div class="bo-jerry">${svgWrap(jerryFace())}</div>
      <div class="bo-sandy">${sandy()}</div>
      <div class="bo-title">TREATS PAID!<small>+${fmt(STARTING_BALANCE)}</small></div>`);
    this.$.game.appendChild(ov);
    sound.call();
    await sleep(900);
    sound.win('big');
    for (let i = 0; i < 34; i++) {
      const b = el('div', 'bill-fall', '<span>$</span>');
      b.style.left = `${Math.random() * 92}%`;
      b.style.animationDuration = `${1.4 + Math.random() * 1.4}s`;
      b.style.animationDelay = `${Math.random() * 0.9}s`;
      b.style.setProperty('--spin', `${(Math.random() * 2 - 1) * 540}deg`);
      ov.appendChild(b);
    }
    ov.querySelector('.bo-jerry')!.classList.add('wiggle');
    sound.bark(0.2); sound.bark(0.45, 1.1);
    ov.classList.add('paid');
    const from = this.balance;
    this.balance = cents(this.balance + STARTING_BALANCE);
    await countUp(this.$.balance, from, this.balance, 1800, fmt, () => sound.tick());
    this.updateHud();
    await sleep(1200);
    ov.classList.add('out');
    await sleep(450);
    ov.remove();
    this.busy = false;
    this.updateHud();
    this.setWinbar(`Mama added ${fmt(STARTING_BALANCE)}. Back to it!`);
  }

  private async openBuy() {
    const bet = this.bet;
    const option = (kind: BonusKind, title: string, art: string, text: string) => {
      const cost = cents(BUY[kind] * bet);
      const ok = this.balance + 1e-9 >= cost;
      return `<button class="buy-option" data-close="${kind}">
        <div class="bo-art">${art}</div>
        <div class="bo-text"><b>${title}</b><span>${text}</span><em>${fmt(cost)}</em>${ok ? '' : '<small>Mama will chip in!</small>'}</div>
      </button>`;
    };
    const choice = await this.modal(`
      <h2>BUY A BONUS</h2>
      <p class="fineprint">Skip the wait. You get one real spin whose coins start the bonus you pick. Prices are set so a buy returns about 95%, the same as the game.</p>
      <div class="buy-list">
        ${option('jerry', 'Bark Bonus', symbolArt(S.COIN_J), `Jerry scares off the plain symbols · ${BUY.jerry}x bet`)}
        ${option('sandy', 'Snore Bonus', symbolArt(S.COIN_S), `Sandy naps as a 2x2 wild · ${BUY.sandy}x bet`)}
        ${option('both', 'Combined Bonus', symbolArt(S.COIN_JS), `Barks and flops together · ${BUY.both}x bet`)}
      </div>
      <button class="btn alt" data-close="0">Cancel</button>`);
    if (choice === 'jerry' || choice === 'sandy' || choice === 'both') void this.spin(choice);
  }

  private openPaytable() {
    const bet = this.bet;
    const lineCell = (sym: number) => BASE_LINE_PAYS[sym].map((p, i) => `${i + 3}× <b>${fmt(p * bet)}</b>`).reverse().join('<br>');
    const item = (sym: number, body: string) => `<div class="pay-item"><div class="pi-art">${symbolArt(sym)}</div><div><div class="pi-name">${SYMBOL_NAMES[sym]}</div><div class="pi-pays">${body}</div></div></div>`;
    const lineMap = (line: number[], rows: number) => `<div class="line-map" style="--rows:${rows}">${Array.from({ length: rows * REELS }, (_, k) => {
      const r = k % REELS, row = Math.floor(k / REELS);
      return `<i class="${line[r] === row ? 'on' : ''}"></i>`;
    }).join('')}</div>`;
    const pJ = Number((1 / COINS.triggerChance).toFixed(1));
    void this.modal(`
      <h2>PAYTABLE</h2>
      <button class="btn share-btn" data-close="share">${SHARE_ICON} Share the game</button>
      <p class="fineprint">Pays shown for your current bet of ${fmt(bet)}.</p>
      <h3>Line pays (per line, from the left)</h3>
      <p class="fineprint">The same pays in regular spins and in every bonus.</p>
      <div class="pay-grid">${PAYING.map((s) => item(s, lineCell(s))).join('')}</div>
      <div class="rules">
        <h3>How a spin plays</h3>
        <ul><li>6 reels, 3 rows, <b>${BASE_LINES.length} lines</b>. Lines pay 3 to 6 matching symbols in a row from the leftmost reel.</li>
        <li><b>Tumbles:</b> every winning line pays, then its symbols disappear. Everything above falls down and new symbols drop in, and any new winning lines pay and tumble too. This keeps going until no line wins, then the spin is over.</li>
        <li>All winning lines on the reels pay at the same time.</li></ul>
        <h3>Coins and the dog bowls</h3>
        <div class="pay-item"><div class="pi-art">${symbolArt(S.COIN_J)}</div><div class="pi-pays">A <b>Jerry coin</b> kicks up to Jerry’s bowl.</div></div>
        <div class="pay-item"><div class="pi-art">${symbolArt(S.COIN_S)}</div><div class="pi-pays">A <b>Sandy coin</b> kicks up to Sandy’s bowl.</div></div>
        <div class="pay-item"><div class="pi-art">${symbolArt(S.COIN_JS)}</div><div class="pi-pays">A <b>Jerry &amp; Sandy coin</b> kicks up to both bowls.</div></div>
        <ul><li>Coins land on about 1 spin in ${Math.round(1 / COINS.spinChance)}. After they fly up, their squares fill in from above.</li>
        <li>Every time a coin reaches a bowl there’s about a <b>1 in ${pJ}</b> chance that bowl’s bonus starts. The coins in a bowl are just for show: every coin has the same chance.</li>
        <li>If both bowls start in the same spin, the two bonuses play together as the <b>Combined Bonus</b>. A Jerry &amp; Sandy coin that starts one bowl is more likely to start the other too.</li></ul>
        <h3>The bonuses</h3>
        <ul><li>The reels grow to <b>6x6</b> with <b>${BONUS_LINES.length} lines</b> for <b>${BONUS.spins} spins</b>, with the same tumbles and the same pays: winning lines pay, vanish and new symbols fall in until no line wins. The bonus reels line up long runs much more often.</li>
        <li><b>Jerry’s Bark Bonus:</b> each spin first pays and tumbles whatever lands. Once nothing more wins, Jerry barks and scares away every plain symbol (bones, balls, bowls, leashes, hippos). New symbols fall in, mostly premium (Jerry, Sandy, vests, hearts), and any new lines pay and tumble. Each time the tumbles stop, he usually (${Math.round(BONUS.smallBarkChance * 100)}% of the time) does a smaller bark that scares away all of one plain symbol. The spin ends when he doesn’t bark, or a bark brings no new wins.</li>
        <li><b>Sandy’s Snore Bonus:</b> each spin Sandy flops down on a random 2x2 square. She’s <b>wild</b> on every line through her. After any win she’s part of, she gets up: ${Math.round(BONUS.sandyMoveChance * 100)}% of the time she hops onto a new random 2x2 (and any new lines pay and tumble), otherwise she wanders off for the rest of that spin. She’s back on the next spin.</li>
        <li><b>Combined Bonus:</b> both at once: Jerry barks and Sandy flops on every spin.</li>
        </ul>
        <h3>Lines</h3>
        <div class="line-maps">${BASE_LINES.map((l) => lineMap(l, BASE_ROWS)).join('')}</div>
        <p class="fineprint">The bonuses use these ${BASE_LINES.length} lines in the top and bottom halves of the 6x6, plus ${BONUS_LINES.length - BASE_LINES.length * 2} that cross the middle.</p>
        <h3>Buy a bonus</h3>
        <ul><li>Bark Bonus <b>${fmt(cents(BUY.jerry * bet))}</b> (${BUY.jerry}x), Snore Bonus <b>${fmt(cents(BUY.sandy * bet))}</b> (${BUY.sandy}x), Combined <b>${fmt(cents(BUY.both * bet))}</b> (${BUY.both}x).</li>
        <li>Each is priced to return about 95%, the same as regular play.</li></ul>
        <h3>Out of credits?</h3>
        <ul><li>Tap SPIN without enough credits and Mama adds ${fmt(STARTING_BALANCE)} to your balance.</li></ul>
        <h3>Limits</h3>
        <ul><li>A bonus pays at most ${LIMITS.bonusCap}x and no single spin pays more than ${LIMITS.roundCap}x your bet.</li>
        <li>Return to player: about <b>95%</b> (simulated over millions of spins).</li></ul>
      </div>
      <p class="fineprint">Free play for fun. Credits have no cash value and can’t be bought or cashed out.</p>
      <div class="btn-row"><button class="btn alt" data-close="share">Share</button><button class="btn" data-close>Got it</button></div>`)
      .then((r) => { if (r === 'share') void this.openShare(); });
    void PREMIUM;
  }

  private async openShare() {
    const text = `Come play When Jerry Met Sandy, a free slot starring Jerry and Sandy! ${SHARE_URL}`;
    const canShare = typeof navigator.share === 'function';
    await this.modal(`
      <h2>SHARE THE GAME</h2>
      <p>Have a friend scan this with their phone camera:</p>
      <div class="share-qr">${SHARE_QR_SVG}</div>
      <p class="share-url">${SHARE_URL.replace('https://', '')}</p>
      <div class="share-actions">
        <a class="btn" data-share="text" href="sms:?&body=${encodeURIComponent(text)}">Text the link</a>
        ${canShare ? '<button class="btn alt" data-share="native">More ways to share</button>' : ''}
        <button class="btn alt" data-share="copy">Copy link</button>
      </div>
      <button class="btn alt" data-close>Done</button>`,
      (card) => {
        card.querySelector('[data-share="native"]')?.addEventListener('click', () => {
          sound.click();
          navigator.share({ title: 'When Jerry Met Sandy', text, url: SHARE_URL }).catch(() => { /* cancelled */ });
        });
        card.querySelector('[data-share="copy"]')?.addEventListener('click', async (e) => {
          sound.click();
          const btn = e.currentTarget as HTMLButtonElement;
          try { await navigator.clipboard.writeText(SHARE_URL); btn.textContent = 'Link copied!'; }
          catch { btn.textContent = SHARE_URL.replace('https://', ''); }
        });
      });
  }
}

function sandy(): string {
  return svgWrap(`<g transform="translate(0 4)">${sandyHead('happy')}</g>`);
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
