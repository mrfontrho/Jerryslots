import { sound } from '../../src/audio';
import { cryptoRng } from '../../src/math/rng';
import { countUp, cents, el, fmt, load, save, sleep, speed, wait } from '../../src/ui/dom';
import { OLIVER_DEFS, flames, oliverFull, oliverHead, pepperIcon, spicePot, symbolArt } from './art/oliver';
import { FIRE_SCENE, HOB, KITCHEN_SCENE } from './art/kitchen';
import { showcase } from '../../src/ui/showcase';
import { BET_STEPS, BUY_PRICE, LIMITS, LUCK_SHARE, PAYTABLE, SPICE, SPICE_MASTER_AT, STARTING_BALANCE, TIERS, Tier } from './math/config';
import { BonusResult, RoundResult, SpinOutcome, finishRound, freeSpins, playBuyRound, playRound } from './math/engine';
import { PAYING, REELS, ROWS, S, SYMBOL_NAMES } from './math/symbols';
import { Reels } from './ui/reels';

const HOME_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 2 11.5h3V20h5.5v-5.5h3V20H19v-8.5h3z"/></svg>';
const rng = cryptoRng();
const K = 'cof-'; // storage key prefix (separate from the other games)

const svgWrap = (inner: string, vb = '0 0 200 200') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
/** Tall flames along the bottom of the screen, for the big wins. */
const FIRE_FRONT = svgWrap(`<g transform="translate(200 100)">${flames(420, 'flames big')}</g>`, '0 0 400 100');
const face = (mood: 'grin' | 'wow' | 'fierce' = 'grin') => svgWrap(`<g transform="translate(100 118) scale(1.25)">${oliverHead(mood)}</g>`);
const peppers = (n: number) => `<span class="peppers">${Array.from({ length: 3 }, (_, i) => `<i class="${i < n ? 'on' : ''}">${pepperIcon()}</i>`).join('')}</span>`;

const QUIPS_IDLE = [
  'Chef Oliver is in the kitchen!',
  'More spice! MORE SPICE!',
  'I put hot sauce on EVERYTHING.',
  'Three pots = Spice Bonus!',
  'Yes, chef!',
  'Who wants tacos?!',
];
const QUIPS_WIN = ['Yum yum!', 'Spicy!', 'Order up!', 'Chef’s kiss!', 'Hot hot hot!'];

const GRIN_GRID = [S.TOMATO, S.OLIVER, S.GARLIC, S.CHILI, S.TACO, S.ONION, S.SAUCE, S.WILD, S.JALAPENO, S.TACO, S.CHILI, S.TOMATO, S.GARLIC, S.ONION, S.OLIVER];

export class Game {
  private root: HTMLElement;
  private reels!: Reels;
  private balance = load<number>(K + 'balance', STARTING_BALANCE);
  private betIndex = load<number>(K + 'bet', 2);
  private busy = false;
  private autoLeft = 0;
  private inBonus = false;
  private bonusAuto = false;
  private bonusWaiter: (() => void) | null = null;
  private spins = 0;
  /** Demo mode (?demo=bonus|luck|master|big): the next spins show that feature. */
  private demo: string[] = (new URLSearchParams(location.search).get('demo') ?? '').split(',').filter(Boolean);
  private forceLuck = false;
  private forceMaster = false;

  private $ = {} as {
    balance: HTMLElement; bet: HTMLElement; win: HTMLElement; spin: HTMLButtonElement; auto: HTMLButtonElement; speedBtn: HTMLButtonElement;
    betDown: HTMLButtonElement; betUp: HTMLButtonElement; bubble: HTMLElement; modal: HTMLElement; banner: HTMLElement; fbar: HTMLElement;
    machine: HTMLElement; sound: HTMLButtonElement; game: HTMLElement; chef: HTMLElement; pot: HTMLElement;
  };

  constructor(root: HTMLElement) {
    this.root = root;
    if (!(this.betIndex >= 0 && this.betIndex < BET_STEPS.length)) this.betIndex = 2;
    if (!(this.balance >= 0)) this.balance = STARTING_BALANCE;
    speed.level = Math.min(3, Math.max(1, Number(load<number>(K + 'speed', 1)) || 1)) as 1 | 2 | 3;
    this.build();
    this.reels.render(GRIN_GRID);
    this.updateHud();
    this.say('Yes, chef! Let’s cook!', 4000);
  }

  private get bet() { return BET_STEPS[this.betIndex]; }

  /* ---------- app shell hooks ---------- */

  onInstall: (() => void | Promise<void>) | null = null;
  onHome: (() => void) | null = null;
  private idleQueue: (() => void)[] = [];
  private cleanups: (() => void)[] = [];
  private listen(target: EventTarget, type: string, fn: (e: Event) => void) {
    target.addEventListener(type, fn);
    this.cleanups.push(() => target.removeEventListener(type, fn));
  }
  canLeave() { return this.isIdle() && !this.inBonus; }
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
      <div class="art">${face()}</div>
      <h2>PUT CHEF OLIVER ON YOUR PHONE</h2>
      ${ios
        ? `<p>In Safari, tap the <b>Share</b> button (the square with an arrow), then <b>Add to Home Screen</b>.</p>`
        : `<p>Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>`}
      <p>Once installed, the games play offline and update themselves automatically.</p>
      <button class="btn" data-close>Got it</button>`);
  }

  /* ---------- layout ---------- */

  private build() {
    this.root.innerHTML = `${OLIVER_DEFS}<div class="kitchen" aria-hidden="true">${KITCHEN_SCENE}</div>
    <div class="game cof" data-mode="base">
      <header class="top">
        <div class="hdr-left"><button class="icon-btn home-btn" data-act="home" aria-label="Home: choose a game">${HOME_ICON}</button><button class="icon-btn" data-act="info" aria-label="Paytable and rules">i</button></div>
        <h1 class="logo"><span class="l1">Chef</span><span class="l2">OLIVER</span></h1>
        <button class="icon-btn" data-act="sound" aria-label="Sound on or off"></button>
      </header>
      <section class="stage">
        <div class="feature-bar"></div>
        <div class="cook"><div class="chef">${oliverFull('stand')}</div><div class="pot">${spicePot()}</div></div>
        <div class="bubble hide"></div>
        <button class="install-chip" data-act="install" hidden>Install app</button>
      </section>
      <section class="machine">
        <div class="hob" aria-hidden="true">${HOB}</div>
        <div class="trigger-hint"><span class="th-num">3+</span><span class="th-sym">${symbolArt(S.BONUS)}</span><span>anywhere = <b>Spice Bonus</b></span></div>
      </section>
      <div class="winbar" aria-live="polite">Spin to help Chef Oliver cook!</div>
      <footer class="controls">
        <div class="left-col">
          <div class="box"><div class="k">Balance</div><div class="v" data-el="balance"></div></div>
          <div class="small-btns"><button data-act="auto">Auto</button><button data-act="buy" class="buy">Buy</button></div>
        </div>
        <button class="spin-btn" data-act="spin" aria-label="Spin"><span class="paw">${pepperIcon('#fff')}</span></button>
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
      sound: q('[data-act=sound]'), game: q('.game'), chef: q('.chef'), pot: q('.pot'),
    };
    this.reels = new Reels(this.$.machine);
    this.reels.root.addEventListener('pointerdown', () => { if (this.busy && !this.bonusWaiter) { speed.hurry = true; this.reels.hurry(); } });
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
  }

  private onAction(act: string) {
    switch (act) {
      case 'spin':
        if (this.bonusWaiter) { const go = this.bonusWaiter; this.bonusWaiter = null; go(); return; }
        if (this.autoLeft > 0) { this.autoLeft = 0; this.updateHud(); return; }
        if (this.busy) { speed.hurry = true; this.reels.hurry(); return; }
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

  private updateHud() {
    this.$.balance.textContent = fmt(this.balance);
    this.$.bet.textContent = fmt(this.bet);
    this.$.betDown.disabled = this.busy || this.betIndex === 0;
    this.$.betUp.disabled = this.busy || this.betIndex === BET_STEPS.length - 1;
    this.$.auto.textContent = this.inBonus ? (this.bonusAuto ? 'Auto on' : 'Auto') : this.autoLeft > 0 ? `${this.autoLeft} left` : 'Auto';
    this.$.auto.classList.toggle('on', this.inBonus ? this.bonusAuto : this.autoLeft > 0);
    this.$.auto.disabled = this.busy && this.autoLeft === 0 && !this.inBonus;
    (this.root.querySelector('[data-act=buy]') as HTMLButtonElement).disabled = this.busy || this.autoLeft > 0;
    this.$.spin.classList.toggle('stop', this.autoLeft > 0);
    this.$.spin.classList.toggle('busy', this.busy && !this.bonusWaiter);
    this.$.spin.classList.toggle('ready', !!this.bonusWaiter);
    this.$.spin.setAttribute('aria-label', this.bonusWaiter ? 'Spin' : this.autoLeft > 0 ? 'Stop autoplay' : this.busy ? 'Hurry' : 'Spin');
    save(K + 'balance', this.balance);
    save(K + 'bet', this.betIndex);
  }

  /** Size the symbols to the space left once everything else is placed. */
  private fit() {
    const game = this.$.game;
    if (!game) return;
    const h = (sel: string) => (this.root.querySelector(sel) as HTMLElement | null)?.getBoundingClientRect().height ?? 0;
    const cs = getComputedStyle(game);
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const gap = parseFloat(cs.rowGap || cs.gap || '8') || 8;
    const fixed = h('.top') + h('.winbar') + h('.controls');
    const stageMin = this.inBonus ? 70 : game.clientHeight < 620 ? 104 : 140;
    const machineExtra = this.inBonus ? 50 : 60;
    const byHeight = (game.clientHeight - pad - fixed - stageMin - machineExtra - gap * 4) / ROWS;
    const byWidth = (game.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 20) / REELS;
    const cell = Math.max(40, Math.floor(Math.min(byHeight, byWidth, 96)));
    game.style.setProperty('--cell', `${cell}px`);
    this.reels.relayout();
  }

  private say(text: string, ms = 2600) {
    const b = this.$.bubble;
    b.textContent = text;
    b.classList.remove('hide');
    clearTimeout((b as unknown as { _t?: number })._t);
    (b as unknown as { _t?: number })._t = window.setTimeout(() => b.classList.add('hide'), ms);
  }

  private setWinbar(html: string, win = false) {
    this.$.win.innerHTML = html;
    this.$.win.classList.toggle('win', win);
  }

  private async slowly<T>(fn: () => Promise<T>): Promise<T> {
    speed.slow++;
    try { return await fn(); } finally { speed.slow--; }
  }

  private async banner(html: string, ms = 1300, cls = '') {
    const b = this.$.banner;
    b.className = `banner ${cls}`;
    b.innerHTML = html;
    void b.offsetWidth;
    b.classList.add('show');
    await this.slowly(() => wait(ms));
    b.classList.remove('show');
  }

  private confetti(n: number) {
    const colors = ['#ffd23a', '#ff6a00', '#e8342a', '#3fbf3f', '#fff', '#ff9a3d'];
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

  /** Little chili peppers raining down. */
  private pepperRain(n: number, host: HTMLElement = this.$.game) {
    const colors = ['#e8342a', '#2f9e44', '#ff6a00', '#c4140a'];
    for (let i = 0; i < n; i++) {
      const p = el('div', 'pepper-rain', pepperIcon(colors[i % colors.length]));
      p.style.left = `${Math.random() * 94}%`;
      p.style.width = `${22 + Math.random() * 22}px`;
      p.style.animationDuration = `${1.8 + Math.random() * 1.6}s`;
      p.style.animationDelay = `${Math.random() * 0.9}s`;
      p.style.setProperty('--spin', `${(Math.random() * 2 - 1) * 540}deg`);
      host.appendChild(p);
      setTimeout(() => p.remove(), 4600);
    }
  }

  private floatPay(i: number, text: string) {
    const r = this.reels.rect(i);
    const g = this.$.game.getBoundingClientRect();
    const f = el('div', 'float-pay', text);
    f.style.left = `${r.left + r.width / 2 - g.left}px`;
    f.style.top = `${r.top + r.height / 2 - g.top}px`;
    this.$.game.appendChild(f);
    setTimeout(() => f.remove(), 1400);
  }

  private setChef(pose: 'stand' | 'cheer', mood: 'grin' | 'wow' | 'fierce' = 'grin') {
    this.$.chef.innerHTML = oliverFull(pose, mood);
  }

  /* ---------- one paid spin ---------- */

  private nextRound(): RoundResult {
    const want = this.demo.shift();
    if (!want) return playRound(rng);
    if (want === 'luck') this.forceLuck = true;
    if (want === 'master') this.forceMaster = true;
    const ok = (r: RoundResult) =>
      want === 'bonus' || want === 'luck' || want === 'master' ? r.scatters >= 3
        : want === 'big' ? r.scatters < 3 && r.total >= 15
        : true;
    for (let i = 0; i < 3_000_000; i++) { const r = playRound(rng); if (ok(r)) return r; }
    return playRound(rng);
  }

  private async spin(buy = false) {
    const bet = this.bet;
    const cost = buy ? cents(BUY_PRICE * bet) : bet;
    if (this.balance + 1e-9 < cost) {
      this.autoLeft = 0;
      if (this.busy) return;
      await this.slowly(() => this.restock());
      if (this.balance + 1e-9 < cost) { this.updateHud(); return; }
    }
    this.busy = true;
    speed.hurry = false;
    this.balance = cents(this.balance - cost);
    this.spins++;
    this.updateHud();
    this.reels.clearWins();
    this.setWinbar(buy ? 'Bought: Spice Bonus!' : 'Stirring the pot…');
    sound.spinStart();

    const result = buy ? playBuyRound(rng) : this.nextRound();
    const bonusComing = result.scatters >= 3;
    // Luck has arrived: Oliver stirs the pot while the reels spin, then the bonus symbols land
    // (regular spins only, never a bought bonus).
    const luck = bonusComing && !buy && (this.forceLuck || Math.random() < LUCK_SHARE);
    this.forceLuck = false;
    let release: () => void = () => {};
    const hold = luck ? new Promise<void>((res) => { release = res; }) : undefined;
    if (luck) speed.slow++;
    const landed = this.reels.spin({
      grid: result.base.grid, mults: result.base.mults, hold,
      onStop: (r) => {
        sound.reelStop(r);
        for (let row = 0; row < ROWS; row++) {
          const i = r * ROWS + row;
          if (result.base.grid[i] === S.BONUS) { sound.special(); setTimeout(() => this.reels.cell(i)?.classList.add('land'), 180); }
        }
      },
      onTease: luck ? undefined : () => { sound.tease(); this.say('Ooh, ooh! One more pot!', 1800); },
    });
    if (luck) { await this.stirThePot(); release(); }
    await landed;
    if (luck) speed.slow--;
    speed.hurry = false;

    // Ways pays
    const base = result.base;
    if (base.win > 0) {
      const cells = new Set<number>();
      base.wins.forEach((w) => w.cells.forEach((c) => cells.add(c)));
      this.reels.showWins(cells);
      const amt = cents(base.win * bet);
      this.setWinbar(`WIN ${fmt(amt)}<span class="small">${base.wins.map((w) => `${w.ways} ${w.ways === 1 ? 'way' : 'ways'} of ${SYMBOL_NAMES[w.symbol]}`).join(' · ')}</span>`, true);
      sound.win(base.win >= 5 ? 'big' : base.win >= 1 ? 'medium' : 'small');
      await wait(bonusComing ? 900 : 700);
    }

    let total = result.total;
    if (bonusComing) {
      this.autoLeft = 0;
      this.inBonus = true;
      this.bonusAuto = false;
      this.updateHud();
      total = await this.runBonus(result, bet);
      this.inBonus = false;
      this.bonusAuto = false;
      this.bonusWaiter = null;
    }

    const amount = cents(total * bet);
    this.balance = cents(this.balance + amount);
    if (amount > 0) {
      if (bonusComing) this.setWinbar(`WIN ${fmt(amount)}${base.win > 0 ? `<span class="small">includes ${fmt(cents(base.win * bet))} from the spin</span>` : ''}`, true);
      if (!bonusComing && total >= 15) await this.slowly(() => this.bigWin(total, amount));
      else if (!bonusComing && Math.random() < 0.4) this.say(pick(QUIPS_WIN));
    } else {
      this.setWinbar(this.spins % 9 === 0 ? 'Needs more spice!' : '&nbsp;');
      if (this.spins % 7 === 0) this.say(pick(QUIPS_IDLE), 3000);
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

  /* ---------- Luck has arrived: Oliver stirs the pot ---------- */

  private async stirThePot() {
    const ov = el('div', 'stir-show', `
      <div class="ss-glow"></div>
      <div class="ss-title"><span>LUCK HAS</span><span>ARRIVED!</span></div>
      <div class="ss-scene">
        <div class="ss-chef">${oliverFull('stir', 'fierce')}</div>
        <div class="ss-pot">${spicePot(false)}</div>
      </div>
      <div class="ss-sub">Chef Oliver is cooking up something spicy…</div>`);
    this.$.game.appendChild(ov);
    this.$.machine.classList.add('lucky-glow');
    requestAnimationFrame(() => ov.classList.add('go'));
    sound.call();
    await sleep(500);
    sound.munch();
    // Peppers and sparks fly out of the pot while he stirs.
    const pot = ov.querySelector('.ss-pot') as HTMLElement;
    const pop = () => {
      const p = el('div', 'pot-pop', pepperIcon(Math.random() < 0.5 ? '#e8342a' : '#2f9e44'));
      p.style.setProperty('--dx', `${(Math.random() * 2 - 1) * 120}px`);
      p.style.setProperty('--r', `${(Math.random() * 2 - 1) * 400}deg`);
      pot.appendChild(p);
      setTimeout(() => p.remove(), 1100);
    };
    const timer = window.setInterval(() => { pop(); if (Math.random() < 0.5) pop(); sound.tick(); }, 180);
    await sleep(1100);
    sound.munch();
    await sleep(1000);
    ov.classList.add('sizzle');
    sound.special();
    await sleep(700);
    clearInterval(timer);
    ov.classList.add('out');
    await sleep(450);
    ov.remove();
    this.$.machine.classList.remove('lucky-glow');
  }

  /* ---------- the Spice Bonus ---------- */

  private bonusGate(): Promise<void> {
    if (this.bonusAuto) return wait(450);
    return new Promise((res) => { this.bonusWaiter = res; this.updateHud(); });
  }

  private featureBar(items: { k: string; v: string; id: string }[]) {
    this.$.fbar.innerHTML = items.map((i) => `<div class="fb-item"><div class="k">${i.k}</div><div class="v" data-fb="${i.id}">${i.v}</div></div>`).join('');
  }
  private fb(id: string, v: string, pulse = false) {
    const n = this.$.fbar.querySelector(`[data-fb="${id}"]`) as HTMLElement | null;
    if (!n) return;
    n.innerHTML = v;
    if (pulse) { n.classList.remove('big'); void n.offsetWidth; n.classList.add('big'); }
  }

  /** Returns the round's total (x bet) once the bonus has played. */
  private async runBonus(result: RoundResult, bet: number): Promise<number> {
    const n = result.scatters;
    this.reels.showWins(result.scatterCells);
    this.setChef('cheer', 'wow');
    sound.link();
    this.confetti(30);
    await this.slowly(() => this.banner(`<span>SPICE</span><span>BONUS!</span><small>${n} spice pots</small>`, 1900, 'bonus-banner'));
    this.reels.clearWins();

    const tier = await this.pickSpice(n);
    let r = finishRound(result, tier, rng);
    if (this.forceMaster) {
      // Demo: a bonus that reaches the Spice Master.
      for (let i = 0; i < 500_000 && r.total - r.baseWin < SPICE_MASTER_AT; i++) r = finishRound(result, tier, rng);
      this.forceMaster = false;
    }
    const b = r.bonus as BonusResult;
    const spec = SPICE[tier];

    this.$.game.dataset.mode = 'bonus';
    this.$.game.dataset.tier = tier;
    this.setChef('stand', tier === 'mild' ? 'grin' : 'fierce');
    this.fit();
    sound.startMusic('walk');
    this.featureBar([
      { k: 'Spins left', v: String(b.spins.length), id: 'left' },
      { k: 'Spice', v: `${spec.name}${peppers(spec.peppers)}`, id: 'tier' },
      { k: 'Bonus win', v: '0.00', id: 'win' },
    ]);
    this.say(tier === 'fire' ? 'FIRE! Hot hot HOT!' : tier === 'spicy' ? 'Spicy! Yes, chef!' : 'Mild and yummy!', 2400);
    this.setWinbar(`${spec.name} Spice Bonus: <b>${b.spins.length} free spins</b>`);

    let won = 0;
    for (let k = 0; k < b.spins.length; k++) {
      const o: SpinOutcome = b.spins[k];
      this.setWinbar(this.bonusAuto ? `Free spin ${k + 1} of ${b.spins.length}` : `Tap SPIN for free spin ${k + 1} of ${b.spins.length}`);
      await this.bonusGate();
      this.updateHud();
      this.reels.clearWins();
      this.fb('left', String(b.spins.length - k - 1));
      sound.spinStart();
      await this.reels.spin({
        grid: o.grid, mults: o.mults,
        onStop: (rr) => {
          sound.reelStop(rr);
          for (let row = 0; row < ROWS; row++) {
            const i = rr * ROWS + row;
            if (o.grid[i] === S.WILD && o.mults[i] > 1) { sound.special(); setTimeout(() => this.reels.cell(i)?.classList.add('land'), 150); }
          }
        },
      });
      speed.hurry = false;
      if (o.win > 0) {
        const cells = new Set<number>();
        o.wins.forEach((w) => w.cells.forEach((c) => cells.add(c)));
        this.reels.showWins(cells);
        const amt = cents(o.win * bet);
        won = cents(won + amt);
        const best = o.wins.reduce((a, w) => (w.pay > a.pay ? w : a));
        this.floatPay(best.cells[Math.floor(best.cells.length / 2)], `+${fmt(amt)}`);
        this.fb('win', fmt(won), true);
        this.setWinbar(`WIN ${fmt(amt)}<span class="small">${o.wins.map((w) => `${w.ways} ways of ${SYMBOL_NAMES[w.symbol]}`).join(' · ')}</span>`, true);
        sound.win(o.win >= 20 ? 'big' : o.win >= 3 ? 'medium' : 'small');
        if (o.win >= 20) { this.say(pick(['SPICY!', 'Hot hot HOT!', 'Chef’s kiss!']), 1800); this.pepperRain(12); }
        await wait(o.win >= 20 ? 1500 : 950);
      } else await wait(350);
    }
    sound.stopMusic();
    this.reels.clearWins();
    const bonusX = Math.max(0, r.total - r.baseWin);
    if (r.capped) this.say(`Max win reached: ${LIMITS.roundCap}x!`, 3500);
    if (bonusX >= SPICE_MASTER_AT) await this.slowly(() => this.spiceMaster(bonusX));
    await this.slowly(() => this.bonusResult(tier, bonusX, cents(bonusX * bet)));
    this.$.game.dataset.mode = 'base';
    delete this.$.game.dataset.tier;
    this.setChef('stand');
    this.fit();
    this.reels.render(result.base.grid, result.base.mults);
    return r.total;
  }

  /** The player picks the spice level: three tiers, same average pay, different volatility. */
  private async pickSpice(n: number): Promise<Tier> {
    const option = (t: Tier) => {
      const s = SPICE[t];
      const mults = s.mults.length > 1 ? `Wild spoons ${s.mults.map((m) => `x${m}`).join(' / ')}` : 'Wild spoons, no multipliers';
      return `<button class="spice-option ${t}" data-close="${t}">
        ${peppers(s.peppers)}
        <b>${s.name.toUpperCase()}</b>
        <em>${freeSpins(t, n)} free spins</em>
        <span>${mults}</span>
        <small>${s.blurb}</small>
      </button>`;
    };
    let choice = '';
    while (!TIERS.includes(choice as Tier)) {
      choice = await this.modal(`
        <div class="art">${face('fierce')}</div>
        <h2>HOW SPICY, CHEF?</h2>
        <p>Pick your spice level. They all pay the same on average. Hotter means fewer spins but bigger multipliers.</p>
        <div class="spice-list">${TIERS.map(option).join('')}</div>`);
    }
    sound.special();
    return choice as Tier;
  }

  /** The Spice Master: any bonus paying 100x or more. Oliver strikes his pose. */
  private async spiceMaster(mult: number) {
    const ov = el('div', 'spice-master', `
      <div class="sm-scene">${FIRE_SCENE}</div>
      <div class="sm-fire">${FIRE_FRONT}</div>
      <div class="sm-title"><span class="sm-1">SPICE</span><span class="sm-2">MASTER!</span><span class="sm-x">${Math.floor(mult)}x your bet!</span></div>
      <div class="sm-chef">${oliverFull('master', 'fierce')}</div>
      <div class="sm-spark"></div>`);
    this.$.game.appendChild(ov);
    sound.win('big');
    requestAnimationFrame(() => ov.classList.add('go'));
    this.confetti(50);
    await sleep(900);
    // ...and the pose: foot out, toe up, spoon high.
    ov.classList.add('pose');
    sound.link();
    this.pepperRain(30, ov);
    await sleep(700);
    sound.win('big');
    this.confetti(40);
    await sleep(2600);
    // The win card opens over the same scene, so this one just slips away underneath it.
    ov.style.zIndex = '59';
    setTimeout(() => ov.remove(), 700);
  }

  private async bonusResult(tier: Tier, mult: number, amount: number) {
    const big = mult >= SPICE_MASTER_AT;
    sound.win('big');
    this.confetti(big ? 60 : 30);
    await this.modal(big ? showcase({ theme: 'oliver', scene: FIRE_SCENE, top: 'SPICE', main: 'MASTER', hero: oliverFull('master', 'fierce'), front: FIRE_FRONT, mult, button: 'Yes, chef!' }) : `
      <div class="art">${face('grin')}</div>
      <h2>${SPICE[tier].name.toUpperCase()} SPICE BONUS</h2>
      <div class="bigwin" data-c>0.00</div>
      <p>${mult.toFixed(mult >= 10 ? 0 : 1)}x your bet</p>
      <button class="btn" data-close>Yes, chef!</button>`,
      async (card) => { await countUp(card.querySelector('[data-c]') as HTMLElement, 0, amount, 1800, fmt, () => sound.tick()); },
      this.bonusAuto ? 3500 : 0);
  }

  private async bigWin(mult: number, amount: number) {
    const [top, main] = mult >= 100 ? ['SPICY', 'WIN!'] : [mult >= 40 ? 'HUGE' : 'BIG', 'WIN!'];
    this.confetti(40);
    this.pepperRain(16);
    sound.win('big');
    await this.modal(showcase({ theme: 'oliver', scene: FIRE_SCENE, top, main, hero: oliverFull('cheer', 'wow'), front: FIRE_FRONT, mult, button: 'Yum!' }),
      async (card) => { await countUp(card.querySelector('[data-c]') as HTMLElement, 0, amount, 1800, fmt, () => sound.tick()); },
      this.autoLeft > 0 ? 3000 : 0);
  }

  /* ---------- dialogs ---------- */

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
      <p>How many spins? Autoplay stops when the Spice Bonus starts or when you tap the spin button. In the bonus, tap SPIN for each free spin, or toggle AUTO to let it play itself.</p>
      <div class="btn-row">${[10, 25, 50, 100].map((n) => `<button class="btn" data-close="${n}">${n}</button>`).join('')}</div>
      <button class="btn alt" data-close="0">Cancel</button>`);
    const n = Number(choice);
    if (n > 0) { this.autoLeft = n - 1; void this.spin(); }
  }

  private async openBuy() {
    const cost = cents(BUY_PRICE * this.bet);
    const ok = this.balance + 1e-9 >= cost;
    const choice = await this.modal(`
      <h2>BUY THE SPICE BONUS</h2>
      <p class="fineprint">Skip the wait. You get one real spin that lands 3 or more spice pots, then you pick your spice level. The price is set so a buy returns about 96%, the same as the game.</p>
      <div class="buy-list">
        <button class="buy-option" data-close="bonus">
          <div class="bo-art">${symbolArt(S.BONUS)}</div>
          <div class="bo-text"><b>Spice Bonus</b><span>Mild, Spicy or Fire: your pick · ${BUY_PRICE}x bet</span><em>${fmt(cost)}</em>${ok ? '' : '<small>The kitchen will be restocked first!</small>'}</div>
        </button>
      </div>
      <button class="btn alt" data-close="0">Cancel</button>`);
    if (choice === 'bonus') void this.spin(true);
  }

  /** Out of credits: the kitchen gets restocked with 1,000. */
  private async restock() {
    this.busy = true;
    this.updateHud();
    this.setChef('cheer', 'wow');
    sound.call();
    await this.modal(`
      <div class="art">${face('wow')}</div>
      <h2>KITCHEN RESTOCKED!</h2>
      <p>Chef Oliver ran out of spices, so the pantry got a refill.</p>
      <div class="bigwin">+${fmt(STARTING_BALANCE)}</div>
      <button class="btn" data-close>Yes, chef!</button>`);
    const from = this.balance;
    this.balance = cents(this.balance + STARTING_BALANCE);
    sound.win('big');
    await countUp(this.$.balance, from, this.balance, 1200, fmt, () => sound.tick());
    this.setChef('stand');
    this.busy = false;
    this.updateHud();
    this.setWinbar(`Restocked with ${fmt(STARTING_BALANCE)}. Back to cooking!`);
  }

  private openPaytable() {
    const bet = this.bet;
    const pays = (sym: number) => PAYTABLE[sym].map((p, i) => `${i + 3}× <b>${fmt(p * bet)}</b>`).reverse().join('<br>');
    const item = (sym: number, body: string) => `<div class="pay-item"><div class="pi-art">${symbolArt(sym)}</div><div><div class="pi-name">${SYMBOL_NAMES[sym]}</div><div class="pi-pays">${body}</div></div></div>`;
    const tierRow = (t: Tier) => {
      const s = SPICE[t];
      return `<tr><td>${s.name}${peppers(s.peppers)}</td><td>${s.spins.join(' / ')}</td><td>${s.mults.length > 1 ? s.mults.map((m) => `x${m}`).join(' ') : 'x1'}</td></tr>`;
    };
    void this.modal(`
      <h2>PAYTABLE</h2>
      <p class="fineprint">Pays per way, shown for your current bet of ${fmt(bet)}.</p>
      <div class="pay-grid">${PAYING.map((s) => item(s, pays(s))).join('')}</div>
      <div class="rules">
        <h3>243 ways</h3>
        <ul><li>5 reels, 3 rows. Matching symbols on <b>neighbouring reels from the left</b> pay, in any row. Every combination is a way: 2 matching symbols on one reel double the ways.</li>
        <li>${symbolArt(S.WILD).replace('<svg', '<svg class="inline-sym"')} <b>Wild Spoon</b> lands on reels 2, 3 and 4 and stands in for every symbol except the bonus.</li></ul>
        <h3>The Spice Bonus</h3>
        <div class="pay-item"><div class="pi-art">${symbolArt(S.BONUS)}</div><div class="pi-pays"><b>3, 4 or 5</b> spice pots anywhere start the Spice Bonus (about 1 spin in 40). More pots, more free spins.</div></div>
        <ul><li>Pick your spice level. All three pay the same on average; hotter levels have fewer spins but bigger wild multipliers.</li></ul>
        <table class="spice-table"><tr><th>Spice</th><th>Free spins (3/4/5 pots)</th><th>Wild spoons</th></tr>${TIERS.map(tierRow).join('')}</table>
        <ul><li>Free spins use special reels with more peppers, more Olivers and more wild spoons. A wild spoon’s multiplier counts as that many ways, and wilds on different reels multiply together.</li>
        <li>Any bonus paying ${SPICE_MASTER_AT}x or more makes Oliver the <b>Spice Master</b>!</li></ul>
        <h3>Buy the bonus</h3>
        <ul><li>Tap BUY to start the Spice Bonus for <b>${fmt(cents(BUY_PRICE * bet))}</b> (${BUY_PRICE}x your bet): one real spin that lands 3 or more pots, then you pick the spice level. Priced to return about 96%, the same as regular play.</li></ul>
        <h3>Luck has arrived</h3>
        <ul><li>Sometimes Chef Oliver stirs the pot while the reels spin. When he does, the Spice Bonus is on its way (about 1 spin in 100).</li></ul>
        <h3>Out of credits?</h3>
        <ul><li>Tap SPIN without enough credits and the kitchen is restocked with ${fmt(STARTING_BALANCE)}.</li></ul>
        <h3>Limits</h3>
        <ul><li>No single spin pays more than ${LIMITS.roundCap}x your bet.</li>
        <li>Return to player: about <b>96%</b> (simulated over millions of spins); about 15% of it comes from the ways pays and the rest from the Spice Bonus.</li></ul>
      </div>
      <p class="fineprint">Free play for fun. Credits have no cash value and can’t be bought or cashed out.</p>
      <button class="btn" data-close>Got it</button>`);
  }
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

