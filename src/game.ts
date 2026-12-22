import { BREEDS, DEFS, dogRunning, jerryRunning, pawIcon } from './art/art';
import { SHARE_QR_SVG, SHARE_URL } from './art/qr';
import { COIN_PILE, DOGHOUSE_ROOF, MAILBOX, PAID_SCENE, PARK_SCENE } from './art/park';
import { jerryOptD } from './art/pixar';
import { showcase } from './ui/showcase';
import {
  Mood, jerryHead34, jerryPeekPx, jerrySitting, jerryTallPx, mamaFace3D, mamaTallPx, mamaTilePx, ooh3D, pawPrintsOverlay, wildBadge,
} from './art/pixar';

/* Pixar-style art for everything the game draws. */
const jerryFace = (mood: Mood) => `<g transform="translate(-10 4) scale(.95)">${jerryHead34(mood === 'happy' ? 'joy' : mood)}</g>`;
const mamaFace = mamaFace3D;
const wildSymbol = wildBadge;
const oohLaLaHeart = ooh3D;
const jerryPeek = jerryPeekPx;
const jerryTall = jerryTallPx;
const mamaTile = mamaTilePx;
const SHARE_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" style="vertical-align:-3px"><path d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z"/></svg>';
import { sound } from './audio';
import { BASE_PAYTABLE, BET_STEPS, BUY, FOODIE, HEART, JACKPOTS, LIMITS, PAYTABLE, PLATES, STARTING_BALANCE, TRIGGERS, WALK } from './math/config';
import {
  BuyKind, HL_EMPTY, HL_HEART, HL_JERRY, HL_MAMA, HeartResult, MamaLanding, plateJackpot, RoundResult, WalkResult, baseStrips, playBuyRound, playRound, walkStrips,
} from './math/engine';
import { cryptoRng } from './math/rng';
import { JackpotPots } from './math/jackpots';
import { CELLS, PARK_ONLY, PAYING, REELS, ROWS, S, SYMBOL_NAMES } from './math/symbols';
import { cachedArt } from './art/art';
import { countUp, cents, el, fmt, load, save, sleep, speed, wait } from './ui/dom';
import { CellInfo, Reels, cellHtml, dishFor } from './ui/reels';

const HOME_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 2 11.5h3V20h5.5v-5.5h3V20H19v-8.5h3z"/></svg>';
const rng = cryptoRng();

const QUIPS_IDLE = [
  'Jerry has bills to pay!',
  'Rent is due. Spin?',
  'Treats aren’t free, you know.',
  'Mama says I’m a good boy.',
  'Find my Ooh La La!',
  'Three paws = dog park time!',
];
const QUIPS_WIN = ['Bills: paid!', 'Kibble money!', 'Good boy points!', 'Wag wag wag!', 'Ooh la la!'];

export class Game {
  private root: HTMLElement;
  private reels!: Reels;
  private balance = load<number>('jhb-balance', STARTING_BALANCE);
  private betIndex = load<number>('jhb-bet', 2);
  private busy = false;
  private autoLeft = 0;
  /** In a bonus: free spins and respins play by themselves only while AUTO is toggled on. */
  private inBonus = false;
  private bonusAuto = false;
  private bonusWaiter: (() => void) | null = null;
  /** Demo only: force the next Luck has arrived style. */
  private forcedLuck: 'jerry' | 'mama' | null = null;
  private spins = 0;
  private lastBaseGrid: number[] = [];
  private lastPlateValues: number[] = [];
  /** Jackpot values (fixed multiples of the bet). */
  private pots = new JackpotPots(load<number[] | undefined>('jhb-pots', undefined));
  /** Jackpot credits won during the current round. */
  private roundJackpot = 0;
  /** Foodie Parade counters, one per bet size (keyed by the bet), kept between sessions. */
  private food: Record<string, number> = (() => {
    const v = load<Record<string, number>>('jhb-food', {});
    return v && typeof v === 'object' ? v : {};
  })();
  /** Demo mode (?demo=walk|jerry|heart|mama|jackpot|lucky|big|parade): the next spins show that feature. */
  private demo: string[] = (new URLSearchParams(location.search).get('demo') ?? '').split(',').filter(Boolean);

  private $ = {} as {
    balance: HTMLElement; bet: HTMLElement; win: HTMLElement; spin: HTMLButtonElement; auto: HTMLButtonElement; speedBtn: HTMLButtonElement;
    betDown: HTMLButtonElement; betUp: HTMLButtonElement; bubble: HTMLElement; mascot: HTMLElement; modal: HTMLElement; runner: HTMLElement;
    banner: HTMLElement; peek: HTMLElement; call: HTMLElement; fbar: HTMLElement; machine: HTMLElement; sound: HTMLButtonElement; track: HTMLElement; trackLabel: HTMLElement;
  };

  constructor(root: HTMLElement) {
    this.root = root;
    if (!(this.betIndex >= 0 && this.betIndex < BET_STEPS.length)) this.betIndex = 2;
    if (!(this.balance >= 0)) this.balance = STARTING_BALANCE;
    speed.level = Math.min(3, Math.max(1, Number(load<number>('jhb-speed', load<boolean>('jhb-turbo', false) ? 2 : 1)) || 1)) as 1 | 2 | 3;
    // ?demo=parade: this bet's food meter is one plate short of the parade.
    const pi = this.demo.indexOf('parade');
    if (pi >= 0) { this.food[this.foodKey(this.bet)] = FOODIE.target - 1; this.demo[pi] = 'food'; }
    this.build();
    this.idleGrid();
    this.updateHud();
    this.say(QUIPS_IDLE[0], 4000);
  }

  private get bet() { return BET_STEPS[this.betIndex]; }

  /* ------------------------------------------------------------ */
  /* App shell hooks: install, update, toasts                      */
  /* ------------------------------------------------------------ */

  /** Called when the player taps "Install app". Set by main.ts. */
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

  setInstallable(on: boolean) {
    (this.root.querySelector('.install-chip') as HTMLElement).hidden = !on;
  }

  /** Run `fn` once nothing is happening (no spin, bonus or open dialog). */
  whenIdle(fn: () => void) {
    if (this.isIdle()) fn(); else this.idleQueue.push(fn);
  }
  private isIdle() { return !this.busy && this.autoLeft === 0 && !this.$.modal.classList.contains('open'); }
  private flushIdle() {
    if (!this.isIdle()) return;
    const q = this.idleQueue.splice(0);
    q.forEach((f) => f());
  }

  toast(text: string, ms = 3200) {
    const t = this.root.querySelector('.toast') as HTMLElement;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout((t as unknown as { _t?: number })._t);
    (t as unknown as { _t?: number })._t = window.setTimeout(() => t.classList.remove('show'), ms);
  }

  showInstallHelp(ios: boolean) {
    void this.modal(`
      <div class="art">${svgWrap(jerryFace('happy'))}</div>
      <h2>PUT JERRY ON YOUR PHONE</h2>
      ${ios
        ? `<p>In Safari, tap the <b>Share</b> button (the square with an arrow), then <b>Add to Home Screen</b>.</p>`
        : `<p>Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>`}
      <p>Once installed, Jerry plays offline and updates himself automatically.</p>
      <button class="btn" data-close>Got it</button>`);
  }

  /* ------------------------------------------------------------ */
  /* Layout                                                        */
  /* ------------------------------------------------------------ */

  private build() {
    this.root.innerHTML = `${DEFS}<div class="park">${PARK_SCENE}</div>
    <div class="game jhb" data-mode="base">
      <header class="top">
        <div class="hdr-left"><button class="icon-btn home-btn" data-act="home" aria-label="Home: choose a game">${HOME_ICON}</button><button class="icon-btn" data-act="info" aria-label="Paytable and rules">i</button></div>
        <h1 class="logo"><span class="l1">Jerry has</span><span class="l2">BILLS</span></h1>
        <button class="icon-btn" data-act="sound" aria-label="Sound on or off"></button>
      </header>
      <div class="jackpots" aria-label="Jackpots">
        ${JACKPOTS.tiers.map((t, i) => `<div class="jp jp${i}"><span>${t.name[0] + t.name.slice(1).toLowerCase()}</span><b data-jp="${i}">0.00</b></div>`).join('')}
      </div>
      <section class="stage">
        <div class="feature-bar"></div>
        <div class="mascot">${jerrySitting('joy')}</div>
        <div class="bubble hide"></div>
        <div class="peek" aria-hidden="true"><div class="peek-head">${jerryPeek()}</div></div>
        <div class="call" aria-live="polite"><span>Jers!</span><small>Mama</small></div>
        <button class="install-chip" data-act="install" hidden>Install app</button>
        <div class="portraits">
          <div class="portrait jerry">${svgWrap(jerryFace('happy'))}</div>
          <div class="track-wrap"><div class="track"><i></i></div><div class="label">Run to Mama!</div><div class="track-note"><span class="long">Fill the bar to guarantee a Mama multiplier!</span><span class="short">Full bar = guaranteed Mama!</span></div></div>
          <div class="portrait mama">${svgWrap(mamaFace())}</div>
        </div>
      </section>
      <section class="machine">
        <div class="mailbox" aria-hidden="true">${MAILBOX}</div>
        <div class="roof" aria-hidden="true">${DOGHOUSE_ROOF}</div>
        <div class="trigger-hint" aria-live="polite">
          <div class="th-slide on"><span class="th-num">3</span><span class="th-sym">${cachedArt(S.PAW)}</span><span>= <b>Doggy Park Bonus</b></span></div>
          <div class="th-slide"><span class="th-sym">${cachedArt(S.JBONUS)}</span><span>+</span><span class="th-sym">${cachedArt(S.MBONUS)}</span><span>= <b>Heart Link Bonus</b></span></div>
        </div>
        <div class="food-meter" aria-label="Foodie Parade meter">
          <div class="fm-top"><span class="fm-art">${cachedArt(S.PLATE, { dish: 'burrito' })}</span><span class="fm-num"><b data-fm>0</b>/${FOODIE.target}</span></div>
          <div class="fm-bar"><i></i></div>
          <div class="fm-label">FOODIE PARADE</div>
        </div>
      </section>
      <div class="winbar" aria-live="polite">Spin to help Jerry pay his bills!</div>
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
      <div class="runner">${jerryRunning()}</div>
      <div class="banner"></div>
      <div class="modal" role="dialog" aria-modal="true"><div class="card"></div></div>
      <div class="toast" role="status" aria-live="polite"></div>
    </div>`;
    const q = <T extends HTMLElement>(sel: string) => this.root.querySelector(sel) as T;
    this.$ = {
      balance: q('[data-el=balance]'), bet: q('[data-el=bet]'), win: q('.winbar'), spin: q('[data-act=spin]'),
      auto: q('[data-act=auto]'), speedBtn: q('[data-act=speed]'), betDown: q('[data-act="bet-"]'), betUp: q('[data-act="bet+"]'),
      bubble: q('.bubble'), mascot: q('.mascot'), modal: q('.modal'), runner: q('.runner'), banner: q('.banner'), peek: q('.peek'), call: q('.call'),
      fbar: q('.feature-bar'), machine: q('.machine'), sound: q('[data-act=sound]'), track: q('.portraits .track i'),
      trackLabel: q('.portraits .label'),
    };
    this.reels = new Reels(this.$.machine);
    this.reels.edgeStrips = baseStrips;
    // Tapping the reels while they spin stops them, like tapping the spin button.
    this.reels.root.addEventListener('pointerdown', () => { if (this.reels.spinning) { speed.hurry = true; this.reels.hurry(); } });
    const refit = () => { this.fit(); this.reels.relayout(); };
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
    // The help chip on the reel box switches between the two bonus triggers every 5 seconds.
    const slides = this.root.querySelectorAll<HTMLElement>('.trigger-hint .th-slide');
    let slide = 0;
    const slideTimer = setInterval(() => {
      slides[slide].classList.remove('on');
      slide = (slide + 1) % slides.length;
      slides[slide].classList.add('on');
    }, 5000);
    this.cleanups.push(() => clearInterval(slideTimer));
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
      case 'bet-': if (!this.busy) { this.betIndex = Math.max(0, this.betIndex - 1); sound.click(); this.updateHud(); this.repaintValues(); } break;
      case 'bet+': if (!this.busy) { this.betIndex = Math.min(BET_STEPS.length - 1, this.betIndex + 1); sound.click(); this.updateHud(); this.repaintValues(); } break;
      case 'speed': speed.chosen = (speed.chosen % 3 + 1) as 1 | 2 | 3; save('jhb-speed', speed.chosen); this.renderSpeedBtn(); sound.click(); break;
      case 'auto':
        if (this.inBonus) {
          this.bonusAuto = !this.bonusAuto;
          sound.click();
          this.updateHud();
          if (this.bonusAuto && this.bonusWaiter) { const go = this.bonusWaiter; this.bonusWaiter = null; go(); }
        } else if (!this.busy) this.openAutoplay();
        break;
      case 'buy': if (!this.busy && this.autoLeft === 0) void this.openBuy(); break;
      case 'info': if (!this.busy) this.openPaytable(); break;
      case 'sound': sound.setMuted(!sound.muted); this.renderSoundBtn(); break;
      case 'install': void this.onInstall?.(); break;
      case 'home': if (this.canLeave()) { sound.click(); this.onHome?.(); } else this.toast('Finish the spin first!', 1800); break;
    }
  }

  /** SPEED with one, two or three arrows. */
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
    (this.root.querySelector('[data-act=buy]') as HTMLButtonElement).disabled = this.busy || this.autoLeft > 0;
    (this.root.querySelector('[data-act=auto]') as HTMLButtonElement).disabled = this.busy && this.autoLeft === 0 && !this.inBonus;
    this.$.spin.classList.toggle('stop', this.autoLeft > 0);
    this.$.spin.classList.toggle('busy', this.busy && !this.bonusWaiter);
    this.$.spin.classList.toggle('ready', !!this.bonusWaiter);
    this.$.spin.setAttribute('aria-label', this.bonusWaiter ? 'Spin' : this.autoLeft > 0 ? 'Stop autoplay' : this.busy ? 'Stop reels' : 'Spin');
    save('jhb-balance', this.balance);
    save('jhb-bet', this.betIndex);
    this.renderFood();
    this.renderJackpots();
  }

  /**
   * Size the reels to the space that is really left once the header, jackpots, message bar
   * and controls are placed, so nothing is ever cut off at the bottom of the screen.
   */
  private fit() {
    const game = this.root.querySelector('.game') as HTMLElement;
    if (!game) return;
    const h = (sel: string) => (this.root.querySelector(sel) as HTMLElement | null)?.getBoundingClientRect().height ?? 0;
    const cs = getComputedStyle(game);
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const gap = parseFloat(cs.rowGap || cs.gap || '8') || 8;
    const fixed = h('.top') + h('.jackpots') + h('.winbar') + h('.controls');
    // Space above the reels: Jerry in the base game; counters in the Walk; counters + portraits in Heart Link.
    const mode = game.dataset.mode;
    const stageMin = mode === 'heart' ? 130 : mode === 'walk' ? 54 : game.clientHeight < 620 ? 72 : 84;
    const machineExtra = 16 + 10; // frame padding + its drop shadow
    const gaps = gap * 5;
    const byHeight = (game.clientHeight - pad - fixed - stageMin - machineExtra - gaps) / 4;
    const byWidth = (game.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 16) / 5;
    const cell = Math.max(44, Math.floor(Math.min(byHeight, byWidth, 92)));
    game.style.setProperty('--cell', `${cell}px`);
  }

  private refit() { this.fit(); this.reels.relayout(); }

  /** Show each pot at the current bet. */
  private renderJackpots(pulse = -1) {
    this.root.querySelectorAll<HTMLElement>('[data-jp]').forEach((n) => {
      const i = Number(n.dataset.jp);
      n.textContent = '$' + this.jackpotDollars(i).toLocaleString('en-US');
      if (i === pulse) { const box = n.parentElement!; box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit'); }
    });
    save('jhb-pots', this.pots.values);
  }

  private jackpotLabel(tier: number) { return JACKPOTS.tiers[tier].name; }

  /** A pot at the current bet, rounded to whole dollars (never below 1). */
  private jackpotDollars(tier: number, bet = this.bet) { return Math.max(1, Math.round(this.pots.values[tier] * bet)); }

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

  private plateLabel(value: number) { return fmt(value * this.bet); }

  /** A plate shows its value, or a jackpot tag (which becomes a jackpot heart in Heart Link). */
  private plateInfo(value: number): CellInfo {
    const jp = plateJackpot(value);
    if (jp >= 0) return { dish: 'filet', label: this.jackpotLabel(jp), cls: `jpc jpc${jp}` };
    return { dish: dishFor(value), label: this.plateLabel(value) };
  }

  /** Cell info for base-game cells (plate values, dishes). */
  private baseInfo(values: number[]) {
    return (i: number, sym: number): CellInfo => {
      if (sym === S.PLATE) return this.plateInfo(values[i]);
      return {};
    };
  }

  /** Passing strip symbols: a plate's value is tied to its strip position so it never flickers. */
  private fillerInfo = (sym: number, idx: number): CellInfo => {
    if (sym === S.PLATE) {
      const h = hash(idx);
      const total = PLATES.weights.reduce((a, b) => a + b, 0);
      let r = h * total, k = 0;
      while (k < PLATES.weights.length - 1 && (r -= PLATES.weights[k]) >= 0) k++;
      const v = PLATES.values[k];
      return { dish: dishFor(v), label: this.plateLabel(v) };
    }
    if (sym === S.FOOD) return { variant: idx % 4 };
    return {};
  };

  private idleGrid() {
    const g = [S.JERRY, S.BONE, S.BALL, S.MAMA, S.BOWL, S.HYDRANT, S.OOH, S.LEASH, S.VEST, S.PAW, S.HYDRANT, S.BONE, S.BALL, S.MAMA, S.BONE, S.BOWL, S.LEASH, S.OOH, S.JERRY, S.HYDRANT];
    this.lastBaseGrid = g;
    this.lastPlateValues = [];
    this.reels.render(g);
  }

  /** Re-label plates showing on the reels after a bet change. */
  private repaintValues() {
    if (this.lastPlateValues.length) this.restoreBase();
  }

  /* ------------------------------------------------------------ */
  /* One paid spin                                                 */
  /* ------------------------------------------------------------ */

  private async spin(buy?: BuyKind, parade = false) {
    const bet = this.bet;
    const cost = parade ? 0 : buy ? cents(BUY[buy] * bet) : bet;
    if (this.balance + 1e-9 < cost) {
      // Not enough credits: Mama pays Jerry's bills and adds 1,000, then the spin goes ahead.
      this.autoLeft = 0;
      if (this.busy) return;
      await this.slowly(() => this.mamaBailout());
      if (this.balance + 1e-9 < cost) { this.updateHud(); return; }
    }
    this.busy = true;
    speed.hurry = false;
    this.balance = cents(this.balance - cost);
    this.roundJackpot = 0;
    if (!parade) this.pots.contribute(buy ? BUY[buy] : 1);
    this.spins++;
    this.updateHud();
    this.reels.clearWins();
    this.setWinbar('Good luck, Jerry!');
    sound.spinStart();

    const result = buy ? playBuyRound(buy, rng) : this.nextRound();
    if (buy) this.setWinbar(parade ? `Foodie Parade: ${buy === 'walk' ? 'Doggy Park' : 'Heart Link'}!` : buy === 'walk' ? 'Bought: Doggy Park!' : 'Bought: Heart Link!');
    const info = this.baseInfo(result.plateValues);
    // On a Lucky Run the reels keep spinning while the dog-park pack runs through.
    let releaseHold = () => {};
    // Luck has arrived: always on a Lucky Run (with its wilds), and on about 1 in 3 bonus
    // triggers as a teaser (no wilds). Jerry's dog-park dash or Mama popping up, 50/50.
    const bonusComing = !!(result.walk || result.heart);
    // Lucky moments only ever play on a regular (not bought) spin that triggers a bonus, about 1 in 3.
    const luckStyle: 'jerry' | 'mama' | null = bonusComing && !buy && (this.forcedLuck || Math.random() < 1 / 3)
      ? (this.forcedLuck ?? (Math.random() < 0.5 ? 'jerry' : 'mama')) : null;
    this.forcedLuck = null;
    const hold = luckStyle ? new Promise<void>((res) => { releaseHold = res; }) : undefined;
    // A lucky moment and the spin it rides on always play at normal speed.
    if (luckStyle) speed.slow++;
    const spinning = this.reels.spin({
      grid: result.landedGrid, strips: baseStrips, stops: result.stops, info, fillerInfo: this.fillerInfo, hold,
      onStop: (r) => {
        sound.reelStop(r);
        for (let row = 0; row < ROWS; row++) {
          const sym = result.landedGrid[r * ROWS + row];
          if (sym === S.PAW || sym === S.JBONUS || sym === S.MBONUS) sound.special();
        }
      },
      onTease: () => sound.tease(),
    });
    if (luckStyle) {
      await wait(350);
      const cells = result.lucky?.wildCells ?? [];
      // The whole show plays out (and clears away) while the reels keep spinning, with the
      // reel box glowing until it's done.
      this.$.machine.classList.add('lucky-glow');
      if (luckStyle === 'jerry') {
        await this.packRun(cells);
        await this.jersPeek();
      } else await this.mamaPop(cells);
      this.$.machine.classList.remove('lucky-glow');
      releaseHold();
    }
    await spinning;
    speed.hurry = false;
    if (luckStyle) speed.slow--;
    for (let i = 0; i < CELLS; i++) {
      const sym = result.landedGrid[i];
      if (sym === S.PAW || sym === S.PLATE || sym === S.JBONUS || sym === S.MBONUS) this.reels.cell(i).classList.add('landed-special');
    }
    if (result.lucky) {
      // The dropped wilds become part of the reels.
      for (const c of result.lucky.wildCells) this.reels.setCell(c, S.WILD);
      this.reels.fx.querySelectorAll('.wild-drop').forEach((n) => n.remove());
    }
    this.lastBaseGrid = result.grid.slice();
    this.lastPlateValues = result.plateValues.slice();

    if (result.baseWin > 0) await this.presentBaseWin(result, bet);
    const bonusTriggered = !!(result.walk || result.heart);
    // Foodie Parade meter: every plate on a spin without a bonus adds 1 for this bet size.
    let paradeDue = false;
    if (!bonusTriggered && !buy) paradeDue = await this.addFood(result.landedGrid, bet);
    if (bonusTriggered) {
      this.reels.clearWins();
      const trigCells = [...Array(CELLS).keys()].filter((i) => (result.walk && result.grid[i] === S.PAW) || (result.heart && (result.grid[i] === S.JBONUS || result.grid[i] === S.MBONUS || (result.grid[i] === S.PLATE && i >= ROWS && i < CELLS - ROWS))));
      this.reels.showWins(trigCells);
      sound.special();
      await this.slowly(() => this.victoryLap(result.walk ? 'TO THE DOG PARK!' : 'MAMA’S HERE!'));
      this.reels.clearWins();
    }
    if (bonusTriggered) {
      // Autoplay stops at a bonus: its spins wait for a tap unless AUTO is toggled on inside it.
      this.autoLeft = 0;
      this.inBonus = true;
      this.bonusAuto = false;
      this.updateHud();
    }
    if (result.walk) await this.walkBonus(result.walk, bet);
    if (result.heart) await this.heartBonus(result.heart, bet);
    if (bonusTriggered) { this.inBonus = false; this.bonusAuto = false; this.bonusWaiter = null; }

    const total = cents(result.total * bet + this.roundJackpot);
    if (result.capped) this.say(`Max win reached: ${LIMITS.roundCap}x!`, 3500);
    this.balance = cents(this.balance + total);
    if (total > 0) {
      this.setWinbar(`WIN ${fmt(total)}${bonusTriggered && result.baseWin > 0 ? `<span class="small">includes ${fmt(cents(result.baseWin * bet))} from the reels</span>` : ''}`, true);
      if (!bonusTriggered && result.total >= 15) await this.slowly(() => this.bigWin(result.total, total));
      else if (Math.random() < 0.45) this.say(pick(QUIPS_WIN));
    } else {
      this.setWinbar(this.spins % 9 === 0 ? 'So close! Jerry believes in you.' : '&nbsp;');
      if (this.spins % 7 === 0) this.say(pick(QUIPS_IDLE), 3000);
    }
    if (bonusTriggered && this.autoLeft > 0) this.autoLeft = 0; // autoplay stops after a bonus
    this.busy = false;
    speed.hurry = false;
    this.updateHud();
    this.flushIdle();

    if (paradeDue) {
      // The meter is full: the parade plays and a free bonus starts right away (autoplay stops).
      this.autoLeft = 0;
      this.busy = true;
      this.updateHud();
      const kind = await this.slowly(() => this.foodieParade());
      this.busy = false;
      void this.spin(kind, true);
      return;
    }

    if (this.autoLeft > 0) {
      await sleep(500 * speed.factor);
      // The player may have stopped autoplay during the pause.
      if (this.autoLeft > 0 && !this.busy) {
        this.autoLeft--;
        void this.spin();
      }
    }
  }

  private foodKey(bet: number) { return bet.toFixed(2); }

  /** Show the Foodie Parade meter for the current bet. */
  private renderFood(bump = false) {
    const meter = this.root.querySelector('.food-meter') as HTMLElement | null;
    if (!meter) return;
    const n = Math.min(FOODIE.target, this.food[this.foodKey(this.bet)] ?? 0);
    (meter.querySelector('[data-fm]') as HTMLElement).textContent = String(n);
    (meter.querySelector('.fm-bar i') as HTMLElement).style.width = `${(n / FOODIE.target) * 100}%`;
    meter.classList.toggle('near', n >= FOODIE.target * 0.9);
    if (bump) { meter.classList.remove('bump'); void meter.offsetWidth; meter.classList.add('bump'); }
  }

  /**
   * Plates from a spin without a bonus fly into the meter, +1 each. Returns true when the
   * meter fills: it goes back to 0 for this bet and the parade is due.
   */
  private async addFood(grid: number[], bet: number): Promise<boolean> {
    const cells = [...Array(CELLS).keys()].filter((i) => grid[i] === S.PLATE);
    if (!cells.length) return false;
    const key = this.foodKey(bet);
    const meter = this.root.querySelector('.food-meter') as HTMLElement;
    const to = meter.querySelector('.fm-art')!.getBoundingClientRect();
    const game = this.root.querySelector('.game') as HTMLElement;
    const flights = cells.map((c, k) => {
      const from = this.reels.cell(c).getBoundingClientRect();
      const fly = el('div', 'food-fly', cachedArt(S.PLATE, { dish: dishFor(this.lastPlateValues[c] || PLATES.values[0]) }));
      const size = from.width * 0.7;
      Object.assign(fly.style, { left: `${from.left + (from.width - size) / 2}px`, top: `${from.top + (from.height - size) / 2}px`, width: `${size}px`, height: `${size}px` });
      game.appendChild(fly);
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const anim = fly.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 30}px) scale(.8)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(.35)`, opacity: 0.9 },
      ], { duration: 520 * Math.max(0.5, speed.factor), delay: k * 90 * speed.factor, easing: 'ease-in', fill: 'forwards' });
      return anim.finished.then(() => {
        fly.remove();
        this.food[key] = Math.min(FOODIE.target, (this.food[key] ?? 0) + 1);
        sound.plate();
        this.renderFood(true);
      });
    });
    await Promise.all(flights);
    const full = (this.food[key] ?? 0) >= FOODIE.target;
    if (full) await wait(400);
    if (full) this.food[key] = 0;
    save('jhb-food', this.food);
    if (full) this.renderFood();
    return full;
  }

  /** The meter is full: food rains down and the parade picks a free bonus. */
  private async foodieParade(): Promise<BuyKind> {
    const game = this.root.querySelector('.game') as HTMLElement;
    this.$.machine.classList.add('parade-glow');
    sound.win('big');
    sound.munch();
    const dishes = PLATES.dishes;
    for (let i = 0; i < 46; i++) {
      const f = el('div', 'food-rain', cachedArt(S.PLATE, { dish: dishes[i % dishes.length] }));
      const size = 38 + Math.random() * 34;
      Object.assign(f.style, { left: `${Math.random() * 96 - 4}%`, width: `${size}px`, height: `${size}px`, animationDuration: `${2.2 + Math.random() * 1.8}s`, animationDelay: `${Math.random() * 1.4}s` });
      game.appendChild(f);
      setTimeout(() => f.remove(), 5600);
    }
    this.confetti(30);
    this.setWinbar('FOODIES FOR EVERYONE!');
    // Big, bouncy text in front of the falling food.
    this.$.banner.classList.add('parade-banner');
    await this.banner('<span>FOODIES</span><span>FOR</span><span>EVERYONE!</span>', 2800);
    this.$.banner.classList.remove('parade-banner');
    const kind: BuyKind = Math.random() < FOODIE.walkChance ? 'walk' : 'heart';
    sound.special();
    await this.banner(`FREE ${kind === 'walk' ? 'DOGGY PARK' : 'HEART LINK'}!<small>On the house from the parade</small>`, 2000);
    this.$.machine.classList.remove('parade-glow');
    return kind;
  }

  /** Before each bonus spin: wait for a tap on SPIN, unless AUTO is toggled on for the bonus. */
  private bonusGate(hint: string): Promise<void> {
    if (this.bonusAuto) return wait(450);
    return new Promise<void>((resolve) => {
      this.bonusWaiter = () => { clearTimeout(t); this.updateHud(); resolve(); };
      this.updateHud();
      // Leave the last message up for a moment, then prompt.
      const t = setTimeout(() => { if (this.bonusWaiter) this.setWinbar(hint); }, 900);
    });
  }

  private nextRound(): RoundResult {
    let want = this.demo.shift();
    if (!want) return playRound(rng);
    // luckmama / luckjerry / mamabonus: a bonus that arrives with that lucky moment.
    if (want === 'luckmama' || want === 'mamabonus') { this.forcedLuck = 'mama'; want = 'heart'; }
    if (want === 'luckjerry') { this.forcedLuck = 'jerry'; want = 'walk'; }
    const ok = (r: RoundResult) =>
      want === 'walk' ? !!r.walk : want === 'jerry' ? !!r.walk && r.walk.spins.some((w) => w.jerryWilds.length > 0) : want === 'heart' ? !!r.heart && !r.walk : want === 'mama' ? !!r.heart && !r.walk && r.heart.mamaCount >= 2 : want === 'jackpot' ? !!r.heart && !r.walk && r.heart.wonJackpots.length > 0 : want === 'love' ? !!r.heart && !r.walk && r.heart.total >= 100 && r.heart.total < 130 : want === 'full' ? !!r.heart && !r.walk && r.heart.steps.some((st) => st.boardFull) : want === 'lucky' ? !!r.lucky && !r.walk && !r.heart : want === 'big' ? !r.walk && !r.heart && r.total >= 15 : want === 'food' ? !r.walk && !r.heart && r.landedGrid.includes(S.PLATE) : want === 'zoomies' ? !!r.walk && !r.heart && r.walk.total >= 100 && r.walk.total < 150 : want === 'fullearly' ? !!r.heart && !r.walk && r.heart.steps.findIndex((st) => st.boardFull) >= 0 && r.heart.steps.findIndex((st) => st.boardFull) <= 4 : true;
    for (let i = 0; i < 2_000_000; i++) { const r = playRound(rng); if (ok(r)) return r; }
    return playRound(rng);
  }

  private async presentBaseWin(result: RoundResult, bet: number) {
    const cells = new Set<number>();
    for (const w of result.wins) w.cells.forEach((c) => cells.add(c));
    this.reels.showWins(cells);
    const amount = result.baseWin * bet;
    const mult = result.baseWin;
    sound.win(mult >= 5 ? 'big' : mult >= 1 ? 'medium' : 'small');
    const best = result.wins.reduce((a, b) => (b.pay > a.pay ? b : a), result.wins[0]);
    this.setWinbar(`WIN <span data-c>0.00</span><span class="small">${best.length} × ${SYMBOL_NAMES[best.symbol]}${best.ways > 1 ? ` · ${best.ways} ways` : ''}${result.wins.length > 1 ? ` + ${result.wins.length - 1} more` : ''}</span>`, true);
    await countUp(this.$.win.querySelector('[data-c]') as HTMLElement, 0, amount, Math.min(1500, 400 + mult * 120), fmt, () => sound.tick());
    await wait(mult >= 1 ? 900 : 600);
  }

  /* ------------------------------------------------------------ */
  /* Jerry runs across: Lucky Run and victory laps                 */
  /* ------------------------------------------------------------ */

  /** Jerry gallops across the reels. `atFraction` callbacks fire as he passes points (0..1). */
  private async runAcross(duration: number, events: { at: number; fn: () => void }[] = [], dust = true, reverse = false) {
    const runner = this.$.runner;
    const game = this.root.querySelector('.game') as HTMLElement;
    const gRect = game.getBoundingClientRect();
    const mRect = this.$.machine.getBoundingClientRect();
    runner.classList.add('go');
    runner.classList.toggle('flip', reverse);
    const rw = runner.getBoundingClientRect().width;
    const top = mRect.top - gRect.top + mRect.height * 0.5 - rw * 0.4;
    runner.style.top = `${top}px`;
    const from = reverse ? gRect.width + 10 : -rw;
    const to = reverse ? -rw : gRect.width + 10;
    const dur = speed.hurry ? 300 : duration * Math.max(0.45, speed.factor);
    sound.bark(); sound.bark(0.22);
    const anim = runner.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: dur, easing: 'linear', fill: 'forwards' });
    const timers = events.map((e) => setTimeout(e.fn, e.at * dur));
    let dustTimer = 0;
    if (dust) {
      dustTimer = window.setInterval(() => {
        const m = new DOMMatrix(getComputedStyle(runner).transform);
        const d = el('div', 'dust');
        d.style.left = `${m.m41 + rw * (reverse ? 0.8 : 0.2)}px`;
        d.style.top = `${top + rw * 0.55}px`;
        game.appendChild(d);
        setTimeout(() => d.remove(), 650);
      }, 90);
    }
    await anim.finished;
    timers.forEach(clearTimeout);
    clearInterval(dustTimer);
    anim.cancel();
    runner.classList.remove('go', 'flip');
  }

  /** Heart Link 100x+: giant "MEGA LOVE WIN!" over a beating heart while hearts pour down behind it. */
  private async megaLove(mult: number) {
    const game = this.root.querySelector('.game') as HTMLElement;
    const burst = el('div', 'love-burst', '\u2665');
    game.appendChild(burst);
    sound.win('big');
    sound.heart();
    sound.call();
    this.confetti(70);
    this.heartRain(40);
    const second = setTimeout(() => { this.heartRain(30); sound.heart(); }, 1300);
    // Always plays in full, whatever the spin speed.
    const b = this.$.banner;
    b.classList.add('megalove-banner');
    b.innerHTML = `<span class="ml-top">MEGA</span><span class="ml-main">LOVE WIN!</span><span class="ml-x">${mult}x your bet!</span>`;
    b.classList.add('show');
    await sleep(3400);
    clearTimeout(second);
    b.classList.remove('show');
    burst.classList.add('leave');
    await sleep(300);
    b.classList.remove('megalove-banner');
    burst.remove();
  }

  /** Doggy Park 100x+: giant "YOU GOT THE ZOOMIES!" while Jerry tears back and forth across the screen. */
  private async zoomies(mult: number) {
    const game = this.root.querySelector('.game') as HTMLElement;
    const lines = el('div', 'zoom-lines');
    for (let i = 0; i < 14; i++) {
      const l = el('i');
      l.style.top = `${4 + Math.random() * 92}%`;
      l.style.animationDelay = `${Math.random() * 0.8}s`;
      l.style.animationDuration = `${0.45 + Math.random() * 0.4}s`;
      lines.appendChild(l);
    }
    game.appendChild(lines);
    sound.win('big');
    sound.bark(0, 1.2); sound.bark(0.18, 1.35);
    this.confetti(70);
    this.$.banner.classList.add('zoom-banner');
    const runs = (async () => {
      await wait(250);
      await this.runAcross(950, [], true);
      await this.runAcross(800, [], true, true);
      await this.runAcross(700, [], true);
    })();
    // Always plays in full, whatever the spin speed.
    const b = this.$.banner;
    b.innerHTML = `<span class="zb-top">YOU GOT THE</span><span class="zb-main">ZOOMIES!</span><span class="zb-x">${mult}x your bet!</span>`;
    b.classList.add('show');
    await Promise.all([sleep(3400), runs]);
    b.classList.remove('show');
    await sleep(300);
    this.$.banner.classList.remove('zoom-banner');
    lines.remove();
  }

  /** Run an animation at normal speed whatever the SPEED setting, then go back to it. */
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

  /**
   * Luck has arrived: Jerry tears across the screen with a random pack from the dog park
   * chasing him, dropping wilds onto the still-spinning reels as he passes.
   */
  /** A teaser for the luck show: never names it, just says something good is about to happen. */
  private luckTeaser(who: 'jerry' | 'mama'): string {
    const lines = who === 'jerry'
      ? ['SOMETHING GOOD IS COMING!<small>The dog park is on the move...</small>', 'OOH, WHAT\u2019S THIS?<small>Here comes the whole pack!</small>', 'GET READY!<small>Jerry\u2019s up to something!</small>']
      : ['SOMETHING GOOD IS COMING!<small>Mama\u2019s on her way...</small>', 'OOH, WHAT\u2019S THIS?<small>Mama\u2019s got a feeling...</small>', 'GET READY!<small>Mama\u2019s got a surprise!</small>'];
    return pick(lines);
  }

  private async packRun(wildCells: number[]) {
    const game = this.root.querySelector('.game') as HTMLElement;
    const g = game.getBoundingClientRect();
    const m = this.$.machine.getBoundingClientRect();
    const bannerDone = this.banner(this.luckTeaser('jerry'), 1500);
    const dogW = Math.min(150, g.width * 0.34);
    const breeds = shuffle(BREEDS.slice()).slice(0, 3 + Math.floor(Math.random() * 3));
    const pack = el('div', 'pack');
    // Jerry leads; the pack trails behind him in a loose, bouncing bunch.
    const gap = dogW * 0.62;
    const packW = dogW * 1.1 + breeds.length * gap + dogW;
    pack.style.width = `${packW}px`;
    const jerry = el('div', 'pack-dog lead', jerryRunning());
    jerry.style.width = `${dogW * 1.05}px`;
    jerry.style.left = `${packW - dogW * 1.05}px`;
    jerry.style.top = '0px';
    pack.appendChild(jerry);
    breeds.forEach((b, k) => {
      const d = el('div', 'pack-dog', dogRunning(b));
      const scale = 0.78 + Math.random() * 0.3;
      d.style.width = `${dogW * scale}px`;
      d.style.left = `${packW - dogW * 1.05 - (k + 1) * gap - Math.random() * gap * 0.35}px`;
      d.style.top = `${(k % 2 ? -1 : 1) * (8 + Math.random() * 30)}px`;
      d.style.zIndex = String(k % 2 ? 1 : 3);
      d.style.setProperty('--gait', `${0.2 + Math.random() * 0.1}s`);
      pack.appendChild(d);
    });
    const top = m.top - g.top + m.height * 0.42 - dogW * 0.35;
    pack.style.top = `${top}px`;
    game.appendChild(pack);
    const from = -packW;
    const to = g.width + 20;
    const dur = speed.hurry ? 500 : [2700, 1700, 1200][speed.level - 1];
    sound.bark(0, 1); sound.bark(0.2, 1.05);
    breeds.forEach((_, k) => { sound.bark(0.5 + k * 0.28 + Math.random() * 0.2, 0.62 + Math.random() * 0.5); });
    const anim = pack.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: dur, easing: 'linear', fill: 'forwards' });
    // Drop each wild when Jerry's head is over its reel.
    const jerryCenter = packW - dogW * 0.45;
    const timers = wildCells.map((c) => {
      const reel = Math.floor(c / ROWS);
      const x = m.left - g.left + (reel + 0.5) * (m.width / 5);
      const at = Math.min(0.97, Math.max(0.02, (x - from - jerryCenter) / (to - from)));
      return setTimeout(() => {
        const p = Reels.slotPos(c);
        const drop = el('div', 'slot wild-drop', wildSymbol());
        drop.style.left = `${p.left}%`;
        drop.style.top = `${p.top}%`;
        this.reels.fx.appendChild(drop);
        sound.special();
      }, at * dur);
    });
    const dust = window.setInterval(() => {
      const mtx = new DOMMatrix(getComputedStyle(pack).transform);
      const d = el('div', 'dust');
      d.style.left = `${mtx.m41 + Math.random() * packW * 0.8}px`;
      d.style.top = `${top + dogW * 0.55 + Math.random() * 20}px`;
      game.appendChild(d);
      setTimeout(() => d.remove(), 650);
    }, 70);
    await anim.finished;
    clearInterval(dust);
    timers.forEach(clearTimeout);
    // Any wild not yet dropped (when hurried) lands now.
    for (const c of wildCells) {
      const p = Reels.slotPos(c);
      const exists = [...this.reels.fx.querySelectorAll<HTMLElement>('.wild-drop')].some((n) => n.style.left === `${p.left}%` && n.style.top === `${p.top}%`);
      if (!exists) {
        const drop = el('div', 'slot wild-drop', wildSymbol());
        drop.style.left = `${p.left}%`; drop.style.top = `${p.top}%`;
        this.reels.fx.appendChild(drop);
      }
    }
    pack.remove();
    await bannerDone;
  }

  /** Drop a lucky wild onto a (still spinning) reel square. */
  private dropWild(c: number) {
    const p = Reels.slotPos(c);
    const exists = [...this.reels.fx.querySelectorAll<HTMLElement>('.wild-drop')].some((n) => n.style.left === `${p.left}%` && n.style.top === `${p.top}%`);
    if (exists) return;
    const drop = el('div', 'slot wild-drop', wildSymbol());
    drop.style.left = `${p.left}%`;
    drop.style.top = `${p.top}%`;
    this.reels.fx.appendChild(drop);
  }

  /**
   * Luck has arrived, Mama's version: she pops up in the middle of the reels calling
   * "Where's my poodle at?", and lucky wilds drop in while she looks around for Jerry.
   */
  private async mamaPop(wildCells: number[]) {
    const game = this.root.querySelector('.game') as HTMLElement;
    const g = game.getBoundingClientRect();
    const m = this.$.machine.getBoundingClientRect();
    // The banner first, then Mama pops up where it was.
    await this.banner(this.luckTeaser('mama'), 1200);
    const pop = el('div', 'mama-pop', `<div class="say">Where\u2019s my poodle at?</div><div class="face">${svgWrap(mamaFace())}</div>`);
    pop.style.left = `${m.left - g.left + m.width / 2}px`;
    pop.style.top = `${m.top - g.top + m.height * 0.56}px`;
    game.appendChild(pop);
    const fast = speed.hurry ? 0.3 : Math.max(0.45, speed.factor);
    const T = (sc: number, r: number) => `translate(-50%, -50%) scale(${sc}) rotate(${r}deg)`;
    sound.link();
    await pop.animate([{ transform: T(0, -25) }, { transform: T(1.12, 6), offset: 0.7 }, { transform: T(1, 0) }],
      { duration: 520 * fast, easing: 'ease-out', fill: 'forwards' }).finished;
    pop.classList.add('talk');
    sound.call();
    // She looks one way, then the other, for her poodle.
    const face = pop.querySelector('.face') as HTMLElement;
    const look = face.animate([
      { transform: 'rotate(0deg)' }, { transform: 'rotate(-12deg)', offset: 0.25 }, { transform: 'rotate(-12deg)', offset: 0.45 },
      { transform: 'rotate(12deg)', offset: 0.7 }, { transform: 'rotate(12deg)', offset: 0.85 }, { transform: 'rotate(0deg)' },
    ], { duration: 1900 * fast, easing: 'ease-in-out' });
    for (const c of wildCells) {
      await sleep(300 * fast);
      this.dropWild(c);
      sound.special();
    }
    await look.finished;
    pop.classList.remove('talk');
    await pop.animate([{ transform: T(1, 0) }, { transform: T(1.08, -4), offset: 0.3 }, { transform: T(0, 20) }],
      { duration: 340 * fast, easing: 'ease-in', fill: 'forwards' }).finished;
    for (const c of wildCells) this.dropWild(c);
    pop.remove();
  }

  /** Jerry pops his head up, Mama calls "Jers!" from offscreen, and he does his head tilt. */
  private async jersPeek() {
    const peek = this.$.peek;
    const head = peek.querySelector('.peek-head') as HTMLElement;
    const call = this.$.call;
    this.$.mascot.classList.add('away');
    this.$.bubble.classList.add('hide');
    peek.classList.add('show');
    const fast = speed.hurry ? 0.2 : Math.max(0.45, speed.factor);
    await peek.animate([{ transform: 'translate(-50%, 92%)' }, { transform: 'translate(-50%, -26%)', offset: 0.75 }, { transform: 'translate(-50%, -18%)' }],
      { duration: 480 * fast, easing: 'ease-out', fill: 'forwards' }).finished;
    await sleep(220 * fast);
    (call.querySelector('span') as HTMLElement).textContent = 'Jerry with a vest!';
    call.classList.add('show');
    sound.call();
    await sleep(380 * fast);
    // The signature head tilt: one way, hold, a little the other way, then back.
    await head.animate([
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(-19deg)', offset: 0.18 },
      { transform: 'rotate(-17deg)', offset: 0.55 },
      { transform: 'rotate(11deg)', offset: 0.72 },
      { transform: 'rotate(9deg)', offset: 0.9 },
      { transform: 'rotate(0deg)' },
    ], { duration: 2000 * fast, easing: 'ease-in-out' }).finished;
    call.classList.remove('show');
    await peek.animate([{ transform: 'translate(-50%, -18%)' }, { transform: 'translate(-50%, 92%)' }], { duration: 380 * fast, easing: 'ease-in', fill: 'forwards' }).finished;
    peek.classList.remove('show');
    this.$.mascot.classList.remove('away');
  }

  private async victoryLap(text: string) {
    void this.banner(text, 1500);
    this.confetti(26);
    await this.runAcross(1300, [], true);
  }

  private confetti(n: number) {
    const game = this.root.querySelector('.game') as HTMLElement;
    const colors = ['#ffcf3f', '#ff8fb1', '#3fbf6a', '#7fb8f0', '#ff5a5f', '#fff'];
    for (let i = 0; i < n; i++) {
      const c = el('div', 'confetti');
      c.style.left = `${Math.random() * 100}%`;
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = `${1.6 + Math.random() * 1.6}s`;
      c.style.animationDelay = `${Math.random() * 0.4}s`;
      game.appendChild(c);
      setTimeout(() => c.remove(), 3800);
    }
  }

  private async bigWin(mult: number, amount: number) {
    const [top, main] = mult >= 100 ? ['ALL BILLS', 'PAID!'] : [mult >= 40 ? 'HUGE' : 'BIG', 'WIN!'];
    this.confetti(40);
    sound.win('big');
    await this.modal(showcase({ theme: 'jerry', scene: PAID_SCENE, top, main, hero: jerryOptD(), front: COIN_PILE, mult, button: 'Woof!' }),
      async (card) => { await countUp(card.querySelector('[data-c]') as HTMLElement, 0, amount, 1800, fmt, () => sound.tick()); },
      this.autoLeft > 0 ? 3000 : 0);
  }

  /* ------------------------------------------------------------ */
  /* Bonus 1: Doggy Park (internally "walk")                      */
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

  private floatText(cell: number, text: string) {
    const p = Reels.slotPos(cell);
    const f = el('div', 'float-text', text);
    f.style.left = `${p.left + 10}%`;
    f.style.top = `${p.top + 12}%`;
    this.reels.fx.appendChild(f);
    setTimeout(() => f.remove(), 1200);
  }

  /** The Dog Park bonus (internally "walk"): Jerry roams the park leaving up to 2 sticky wilds a spin. */
  private async walkBonus(walk: WalkResult, bet: number): Promise<number> {
    await this.modal(`
      <div class="art">${wildSymbol()}</div>
      <h2>DOGGY PARK</h2>
      <p><b>${walk.startSpins} free spins!</b></p>
      <p>Jerry is off the leash and roaming the dog park as a wild. Each spin he can romp <b>up to 2 spaces</b> in a random direction, and every square he leaves becomes a <b>sticky wild that stays for the whole bonus</b>. Every Jerry that lands on the reels is wild too.</p>
      <button class="btn" data-close>Off the leash!</button>`);

    const game = this.root.querySelector('.game') as HTMLElement;
    game.dataset.mode = 'walk';
    this.refit();
    sound.startMusic('walk');
    let total = 0;
    this.featureBar([
      { k: 'Free spin', v: `0 / ${walk.startSpins}`, id: 'spin' },
      { k: 'Park wilds', v: '0', id: 'crumbs' },
      { k: 'Bonus win', v: fmt(0), id: 'win' },
    ]);
    this.setWinbar('Jerry is off the leash!');
    // Neutral starting reels from the free-spin strips.
    this.reels.edgeStrips = walkStrips;
    const startGrid = walk.spins[0].grid.map((_, i) => walkStrips[Math.floor(i / ROWS)][(i * 7) % walkStrips[0].length]);
    this.reels.render(startGrid.map((s) => (s === S.PAW ? S.BONE : s)), (i, sym) => (sym === S.FOOD ? { variant: i % 4 } : {}));

    const fx = this.reels.fx;
    fx.innerHTML = '';
    const token = el('div', 'slot jerry-token');
    fx.appendChild(token);
    const place = (cell: number) => {
      const p = Reels.slotPos(cell);
      token.style.left = `${p.left}%`;
      token.style.top = `${p.top}%`;
      token.innerHTML = wildSymbol();
    };
    place(walk.startCell);
    await wait(700);
    let shownSpins = walk.startSpins;
    // Spins played out of the total, shown above the reel box.
    const counter = el('div', 'spin-count');
    this.$.machine.appendChild(counter);
    const showCount = (done: number, pulse = false) => {
      counter.innerHTML = `<span>SPINS PLAYED <b>${done}</b> / ${shownSpins}</span><span class="sc-div"></span><span>WON <b class="sc-won">${fmt(total)}</b></span>`;
      if (pulse) { counter.classList.remove('bump'); void counter.offsetWidth; counter.classList.add('bump'); }
    };
    showCount(0);

    for (let k = 0; k < walk.spins.length; k++) {
      const s = walk.spins[k];
      await this.bonusGate(`Tap SPIN for free spin ${k + 1}`);
      speed.hurry = false;
      this.fb('spin', `${k + 1} / ${shownSpins}`);
      this.reels.clearWins();
      fx.querySelectorAll('.sticky-wild.win').forEach((n) => n.classList.remove('win'));
      const info = (i: number, sym: number): CellInfo => (sym === S.FOOD ? { variant: (i + k) % 4 } : {});
      sound.spinStart();
      await this.reels.spin({ grid: s.grid, strips: walkStrips, stops: s.stops, info, fillerInfo: this.fillerInfo, onStop: (r) => sound.reelStop(r), onTease: () => {}, speed: 0.5 });
      speed.hurry = false;
      await wait(250);

      // Jerry romps up to 2 squares; each square he leaves becomes a sticky park wild.
      const hops = [...s.path.slice(1), ...(s.to !== s.from ? [s.to] : [])];
      for (const cell of hops) {
        sound.step();
        token.classList.remove('hop'); void token.offsetWidth; token.classList.add('hop');
        place(cell);
        await wait(460);
      }
      const added = s.path.length;
      this.syncCrumbs(s.crumbs);
      if (added > 0) {
        sound.special();
        if (added === 2) sound.bark(0.1, 1.15);
        this.floatText(s.from, added === 2 ? '+2 WILDS!' : '+1 WILD');
      }
      // The square under Jerry is his wild.
      this.reels.setCell(s.to, -1);
      // Every Jerry that landed is wild for this spin.
      if (s.jerryWilds.length) {
        for (const c of s.jerryWilds) {
          this.reels.setCell(c, S.WILD);
          const cell = this.reels.cell(c);
          cell.classList.remove('jerry-pop'); void cell.offsetWidth; cell.classList.add('jerry-pop');
          this.floatText(c, 'WILD!');
        }
        sound.special();
        await wait(450);
      }

      if (s.win > 0) {
        const cells = new Set<number>();
        s.wins.forEach((w) => w.cells.forEach((c) => cells.add(c)));
        this.reels.showWins(cells);
        fx.querySelectorAll<HTMLElement>('.sticky-wild').forEach((n) => n.classList.toggle('win', cells.has(Number(n.dataset.cell))));
        sound.win(s.win >= 5 ? 'big' : s.win >= 1 ? 'medium' : 'small');
        this.floatText(s.to, `+${fmt(s.win * bet)}`);
        const before = total;
        total += s.win * bet;
        this.setWinbar(`SPIN WIN ${fmt(s.win * bet)}`, true);
        await countUp(this.$.fbar.querySelector('[data-fb="win"]') as HTMLElement, before, total, 600);
        await wait(700);
      } else {
        this.setWinbar(s.jerryWilds.length ? 'Jerry spotted! Wild!' : added === 2 ? 'Zoomies! Two new wilds!' : added === 1 ? 'Jerry trotted off. New wild!' : 'Jerry stops to sniff the grass...');
        await wait(350);
      }
      showCount(k + 1, true);
      if (s.extraSpins > 0) {
        shownSpins += s.extraSpins;
        showCount(k + 1, true);
        this.fb('spin', `${k + 1} / ${shownSpins}`, true);
        sound.special();
        await this.banner(`+${s.extraSpins} SPINS!`, 1100);
      }
    }
    await wait(700); // let the final count (e.g. 6 / 6) show
    sound.stopMusic();
    this.reels.clearWins();
    counter.remove();
    const final = cents(walk.total * bet);
    const capped = walk.rawTotal > LIMITS.bonusCap;
    const wildsLeft = walk.spins[walk.spins.length - 1].crumbs.length;
    // 100x or more: Jerry gets the zoomies before the result card.
    const zoomies = walk.total >= 100;
    speed.slow++; // the result scene plays at normal speed
    if (zoomies) await this.zoomies(Math.floor(walk.total + 1e-9));
    await this.modal(`
      <div class="art">${svgWrap(jerryFace('happy'))}</div>
      <h2>${zoomies ? 'YOU GOT THE ZOOMIES!' : final >= 1 * bet ? 'WHAT A ROMP!' : 'BACK ON THE LEASH...'}</h2>
      <p>Jerry left <b>${wildsLeft}</b> wild${wildsLeft === 1 ? '' : 's'} around the dog park.</p>
      <div class="bigwin" data-c>0.00</div>
      ${zoomies ? `<div class="love-x zoom-x">${Math.floor(walk.total + 1e-9)}x YOUR BET!</div>` : ''}
      ${capped ? `<p>Bonus maximum of ${LIMITS.bonusCap}x reached!</p>` : ''}
      <button class="btn" data-close>Collect</button>`,
      async (card) => {
        if (zoomies) card.classList.add('zoom-card');
        sound.win('big');
        await countUp(card.querySelector('[data-c]') as HTMLElement, 0, final, zoomies ? 2400 : 1500, fmt, () => sound.tick());
        if (zoomies) {
          card.querySelector('.zoom-x')?.classList.add('show');
          sound.bark(0.2, 1.2); sound.bark(0.25, 1.4);
          this.confetti(40);
          await sleep(1200);
        }
      },
      this.bonusAuto ? 3000 : 0);
    speed.slow--;
    fx.innerHTML = '';
    game.dataset.mode = 'base';
    this.refit();
    this.reels.edgeStrips = baseStrips;
    this.restoreBase();
    return final;
  }

  /** Show exactly these park wilds (they float above the reels and stay through every spin). */
  private syncCrumbs(cells: number[]) {
    const fx = this.reels.fx;
    const want = new Set(cells);
    fx.querySelectorAll<HTMLElement>('.sticky-wild').forEach((n) => { if (!want.has(Number(n.dataset.cell))) n.remove(); });
    for (const c of cells) {
      if (fx.querySelector(`.sticky-wild[data-cell="${c}"]`)) continue;
      const p = Reels.slotPos(c);
      const n = el('div', 'slot sticky-wild new', wildSymbol() + `<div class="crumbs">${pawPrintsOverlay()}</div>`);
      n.dataset.cell = String(c);
      n.addEventListener('animationend', () => n.classList.remove('new'), { once: true });
      n.style.left = `${p.left}%`; n.style.top = `${p.top}%`;
      fx.insertBefore(n, fx.firstChild);
    }
    this.fb('crumbs', String(cells.length), cells.length > 0);
  }

  private restoreBase() {
    const vals = this.lastPlateValues;
    this.reels.render(this.lastBaseGrid, (i, sym) => (sym === S.PLATE && vals[i] ? this.plateInfo(vals[i]) : {}));
  }

  /* ------------------------------------------------------------ */
  /* Bonus 2: Heart Link                                           */
  /* ------------------------------------------------------------ */

  /* Heart Link board drawing ------------------------------------------------ */

  /** Draw one Heart Link square (reel 1 is covered by tall Jerry). */
  private drawHeartCell(i: number, types: number[], values: number[], bet: number, cls = '', jackpots: number[] = []) {
    const cell = this.reels.cell(i);
    const reel = Math.floor(i / ROWS);
    const t = types[i];
    cell.className = `cell hl ${cls}`;
    if (reel === 0) { cell.innerHTML = ''; return; }
    if (t === HL_HEART) {
      const jp = jackpots[i] ?? -1;
      if (jp >= 0) cell.classList.add('jpc', `jpc${jp}`);
      cell.innerHTML = `${oohLaLaHeart(true)}<span class="val">${jp >= 0 ? this.jackpotLabel(jp) : fmt(values[i] * bet)}</span>`;
    } else if (t === HL_MAMA) {
      cell.innerHTML = mamaTile(values[i]);
    } else {
      cell.classList.add(reel === REELS - 1 ? 'hl-mama-slot' : 'hl-empty');
      cell.innerHTML = reel === REELS - 1 ? '<span class="slot-label">MAMA?</span>' : '';
    }
  }

  private drawHeartBoard(types: number[], values: number[], bet: number, jackpots: number[] = []) {
    const blank = { above: cellHtml(-1), below: cellHtml(-1) };
    this.reels.render(new Array(CELLS).fill(-1), undefined, new Array(REELS).fill(blank));
    for (let i = 0; i < CELLS; i++) this.drawHeartCell(i, types, values, bet, '', jackpots);
  }

  /** The Jerry-to-Mama track fills as hearts cover reels 2-4. */
  private heartTrack(types: number[]) {
    let filled = 0;
    for (let i = ROWS; i < CELLS - ROWS; i++) if (types[i] === HL_HEART) filled++;
    this.$.track.style.width = `${Math.round((filled / (CELLS - 2 * ROWS)) * 100)}%`;
  }

  /** A spinning strip for one empty square: hearts on reels 2-4, Mama on reel 5. */
  private miniReel(reel: number): string {
    const pics = reel === REELS - 1 ? [mamaTile(2), '', '', mamaTile(3), '', '', '', mamaTile(5), '', ''] : [oohLaLaHeart(true), '', oohLaLaHeart(true), '', '', oohLaLaHeart(true)];
    const html = shuffle(pics).map((t) => `<div>${t}</div>`).join('');
    return `<div class="mini" style="animation-delay:-${(Math.random() * 0.4).toFixed(2)}s">${html}${html}</div>`;
  }

  private async heartBonus(heart: HeartResult, bet: number): Promise<number> {
    await this.modal(`
      <div class="art pair"><div>${svgWrap(jerryFace('happy'))}</div><div>${svgWrap(mamaFace())}</div></div>
      <h2>HEART LINK</h2>
      <p><b>Mama's here, and she's bringing the love!</b></p>
      <p>Jerry fills reel 1. Ooh La La hearts with values land on reels 2, 3 and 4 and stick. On any spin Mama may land on reel 5: she expands and <b>multiplies every heart on screen</b> by x${HEART.mamaValues.join(', x')}, and she can land again and again! After ${HEART.spins} spins, every heart pays.</p>
      <p>Every heart moves Jerry closer to Mama. <b>Fill the bar with hearts and Mama\u2019s bonus multiplier is guaranteed after the last spin!</b></p>
      <p class="fineprint">${HEART.spins} spins, no matter what lands.</p>
      <button class="btn" data-close>Bring on the love!</button>`);

    const game = this.root.querySelector('.game') as HTMLElement;
    game.dataset.mode = 'heart';
    this.refit();
    game.classList.remove('linked');
    this.$.trackLabel.textContent = 'Waiting for Mama...';
    sound.startMusic('heart');
    const types = new Array<number>(CELLS).fill(HL_EMPTY);
    const values = new Array<number>(CELLS).fill(0);
    for (let row = 0; row < ROWS; row++) types[row] = HL_JERRY;
    const jackpots = new Array<number>(CELLS).fill(-1);
    for (const p of heart.initial) { types[p.cell] = HL_HEART; values[p.cell] = p.value; jackpots[p.cell] = p.jackpot; }
    const sum = () => values.reduce((t, v, i) => t + (types[i] === HL_HEART ? v : 0), 0);
    this.featureBar([
      { k: 'Spin', v: `0 / ${HEART.spins}`, id: 'rs' },
      { k: 'Hearts', v: fmt(sum() * bet), id: 'sum' },
      { k: 'Mama', v: '—', id: 'mama' },
    ]);

    // Tall Jerry fills reel 1.
    const fx = this.reels.fx;
    fx.innerHTML = '';
    fx.insertAdjacentHTML('beforeend', `<div class="tall-jerry">${jerryTall()}</div>`);
    this.drawHeartBoard(types, values, bet, jackpots);
    // The plates turn into hearts.
    for (const p of heart.initial) this.reels.cell(p.cell).classList.add('hl-new');
    sound.heart();
    this.heartTrack(types);
    this.setWinbar(heart.initial.length ? 'Your plates turned into hearts!' : 'Hearts are on the way!');
    await wait(1000);
    let mamaVisits = 0;
    // The Mama Bonus that started it counts as her first landing.
    if (heart.initialMama) await this.slowly(() => this.mamaLands(heart.initialMama!, heart.startValues, ++mamaVisits, types, values, jackpots, bet));

    for (const [k, step] of heart.steps.entries()) {
      await this.bonusGate(`Tap SPIN for spin ${k + 1} of ${HEART.spins}`);
      this.fb('rs', `${k + 1} / ${HEART.spins}`, true);
      speed.hurry = false;
      const empties = [...Array(CELLS).keys()].filter((i) => i >= ROWS && types[i] === HL_EMPTY);
      for (const i of empties) {
        const cell = this.reels.cell(i);
        cell.className = 'cell hl hl-spin';
        cell.innerHTML = this.miniReel(Math.floor(i / ROWS));
      }
      // Board already full: the spin is only for Mama, so her slots on reel 5 light up.
      const huntOnly = !empties.some((i) => i < CELLS - ROWS); // no open squares left on reels 2-4
      const mamaSlots = [...Array(ROWS).keys()].map((r) => this.reels.cell((REELS - 1) * ROWS + r));
      if (huntOnly) { this.setWinbar('All hearts in! Spinning for Mama...'); mamaSlots.forEach((c) => c.classList.add('hunt')); }
      sound.spinStart();
      await wait(huntOnly ? 1300 : 900);
      if (huntOnly) mamaSlots.forEach((c) => c.classList.remove('hunt'));
      const landedAt = new Map(step.landed.map((l) => [l.cell, l]));
      for (const i of shuffle(empties)) {
        await wait(110 + Math.random() * 110);
        const l = landedAt.get(i);
        if (l) { types[i] = l.type; values[i] = l.value; jackpots[i] = l.jackpot; }
        this.drawHeartCell(i, types, values, bet, l ? 'hl-new' : 'hl-stop', jackpots);
        if (l && l.jackpot >= 0) this.floatText(i, `${this.jackpotLabel(l.jackpot)}!`);
        // Every heart moves Jerry along the track toward Mama.
        if (l) { sound.heart(); this.heartTrack(types); } else sound.tick();
      }
      this.fb('sum', fmt(sum() * bet), step.landed.length > 0);
      if (step.boardFull) {
        // Every square of reels 2-4 has a heart: Jerry reaches Mama, and her bonus multiplier comes after the last spin.
        const game = this.root.querySelector('.game') as HTMLElement;
        game.classList.add('linked');
        this.$.trackLabel.textContent = 'Jerry made it to Mama!';
        sound.link();
        this.confetti(30);
        await this.banner(`ALL HEARTS!<small>${step.spinsLeft ? 'Mama\u2019s bonus comes after the last spin' : 'Here comes Mama\u2019s bonus!'}</small>`, 1600);
      }
      if (step.mama) {
        { const m = step.mama; await this.slowly(() => this.mamaLands(m, step.values, ++mamaVisits, types, values, jackpots, bet)); }
      } else {
        this.setWinbar(huntOnly ? (step.spinsLeft ? `No Mama this time. Spins left: ${step.spinsLeft}` : 'Last spin!') : step.landed.length ? 'Love is landing!' : step.spinsLeft ? `Spins left: ${step.spinsLeft}` : 'Last spin!');
        await wait(450);
      }
    }

    // Full board: after the last spin Mama pops up on reel 5 with her bonus multiplier.
    if (heart.fullBoardMama) {
      const fb = heart.fullBoardMama;
      this.$.trackLabel.textContent = 'Mama\u2019s bonus!';
      await this.banner('MAMA\u2019S BONUS!<small>For filling every square</small>', 1600);
      await this.slowly(() => this.mamaLands(fb.mama, fb.values, ++mamaVisits, types, values, jackpots, bet, true));
    }

    // Payout: every heart on the board pays its value, left to right.
    sound.stopMusic();
    const winEl = this.$.fbar.querySelector('[data-fb="sum"]') as HTMLElement;
    (winEl.previousElementSibling as HTMLElement).textContent = 'Bonus win';
    this.setWinbar(heart.collected.length ? 'Adding up the hearts...' : 'No hearts landed this time.');
    let running = 0;
    winEl.textContent = fmt(0);
    let jpWon = 0;
    for (const c of heart.collected) {
      this.reels.cell(c).classList.add('win');
      const before = running;
      if (jackpots[c] >= 0) {
        // A jackpot heart: pay that pot and reset it.
        const tier = jackpots[c];
        const amount = this.jackpotDollars(tier, bet);
        this.pots.award(tier);
        jpWon += amount;
        this.roundJackpot = cents(this.roundJackpot + amount);
        this.renderJackpots(tier);
        sound.win('big'); sound.bark(0.2, 1.1);
        this.confetti(36);
        await this.banner(`${this.jackpotLabel(tier)} JACKPOT!<small>${fmt(amount)}</small>`, 1800);
        running += amount;
        await countUp(winEl, before, running, 900, fmt, () => sound.tick());
      } else {
        this.floatText(c, fmt(values[c] * bet));
        sound.plate();
        running += values[c] * bet;
        await countUp(winEl, before, running, 200);
      }
      await wait(90);
    }
    const final = cents(heart.total * bet);
    const toppedUp = heart.rawTotal < LIMITS.heartFloor;
    const capped = heart.rawTotal > LIMITS.bonusCap;
    await wait(500);
    const bigLove = heart.total >= 100;
    speed.slow++; // the result scene plays at normal speed
    const loveX = Math.floor((final + jpWon) / bet + 1e-9);
    if (bigLove) {
      // An extra big Heart Link win gets its own fanfare before the result card.
      await this.megaLove(loveX);
    }
    await this.modal(`
      <div class="art pair${bigLove ? ' love' : ''}"><div>${svgWrap(jerryFace('happy'))}</div><div>${svgWrap(mamaFace())}</div></div>
      ${bigLove ? '<div class="love-say">Mama loves you very much</div>' : ''}
      <h2>${bigLove ? 'MEGA LOVE WIN!' : heart.mamaCount >= 2 ? 'SO MUCH LOVE!' : heart.mamaCount === 1 ? 'LOVE YOU, JERS!' : 'HEARTS FOR JERRY!'}</h2>
      <p>${heart.mamaCount > 0 ? `Mama showed up <b>${heart.mamaCount}</b> time${heart.mamaCount === 1 ? '' : 's'} and multiplied the hearts.` : 'Mama didn\u2019t make it this time, but every heart still pays.'}</p>
      <div class="bigwin" data-c>0.00</div>
      ${bigLove ? `<div class="love-x">${loveX}x YOUR BET!</div>` : ''}
      ${toppedUp ? `<p>Mama topped it up to the ${LIMITS.heartFloor}x minimum!</p>` : ''}
      ${capped ? `<p>Bonus maximum of ${LIMITS.bonusCap}x reached!</p>` : ''}
      ${jpWon > 0 ? `<p>Includes <b>${fmt(jpWon)}</b> in jackpots!</p>` : ''}
      <button class="btn" data-close>Collect</button>`,
      async (card) => {
        if (bigLove) card.classList.add('love-card');
        sound.win('big');
        // Mama tells Jerry she loves him while the win counts up, so it can't be missed.
        const love = bigLove ? this.mamaLovesYou(card) : null;
        await countUp(card.querySelector('[data-c]') as HTMLElement, 0, cents(final + jpWon), bigLove ? 2400 : 1500, fmt, () => sound.tick());
        if (bigLove) card.querySelector('.love-x')?.classList.add('show');
        if (love) await love;
      },
      this.bonusAuto ? 3000 : 0);
    speed.slow--;
    fx.innerHTML = '';
    game.dataset.mode = 'base';
    this.refit();
    game.classList.remove('linked');
    this.$.track.style.width = '';
    this.restoreBase();
    return final;
  }

  /** Over 100x: Mama leans in to Jerry, hearts float up, and she tells him she loves him very much. */
  private async mamaLovesYou(card: HTMLElement) {
    const pair = card.querySelector('.art.pair') as HTMLElement | null;
    const say = card.querySelector('.love-say') as HTMLElement | null;
    if (!pair || !say) return;
    pair.classList.add('show');
    await sleep(350);
    say.classList.add('show');
    sound.call();
    sound.heart();
    this.confetti(50);
    this.heartRain(30);
    for (let i = 0; i < 18; i++) {
      const h = el('span', 'love-heart', '\u2665');
      h.style.left = `${10 + Math.random() * 80}%`;
      h.style.animationDelay = `${i * 0.12}s`;
      h.style.fontSize = `${20 + Math.random() * 22}px`;
      pair.appendChild(h);
      setTimeout(() => h.remove(), 2600 + i * 120);
    }
    await sleep(2200);
  }

  /** Hearts fall across the whole screen. */
  private heartRain(n: number) {
    const game = this.root.querySelector('.game') as HTMLElement;
    const colors = ['#ff4f86', '#ff8fb1', '#e0336e', '#ffd23a', '#fff'];
    for (let i = 0; i < n; i++) {
      const h = el('div', 'heart-rain', '\u2665');
      h.style.left = `${Math.random() * 100}%`;
      h.style.color = colors[i % colors.length];
      h.style.fontSize = `${22 + Math.random() * 30}px`;
      h.style.animationDuration = `${2 + Math.random() * 1.6}s`;
      h.style.animationDelay = `${Math.random() * 0.8}s`;
      game.appendChild(h);
      setTimeout(() => h.remove(), 4600);
    }
  }

  /** Mama lands on reel 5: she expands over the reel, shows her multiplier and multiplies every heart. */
  private async mamaLands(m: MamaLanding, after: number[], visit: number, types: number[], values: number[], jackpots: number[], bet: number, bonus = false) {
    const game = this.root.querySelector('.game') as HTMLElement;
    const fx = this.reels.fx;
    const row = m.cell % ROWS;
    const tall = el('div', 'tall-mama', mamaTallPx(m.mult));
    tall.style.setProperty('--from', `${(row + 0.5) * 25}%`);
    fx.appendChild(tall);
    game.classList.add('linked');
    this.$.trackLabel.textContent = visit > 1 ? `Mama's back! x${m.mult}` : `Mama x${m.mult}!`;
    this.fb('mama', `x${m.mult}`, true);
    sound.link();
    sound.bark(0.3, 1.1);
    if (m.mult >= 5) this.confetti(24);
    await wait(700); // let her expand and settle before the banner
    await this.banner(`MAMA x${m.mult}!<small>${bonus ? 'Her bonus for filling every square!' : `${visit > 1 ? 'She’s back! ' : ''}Every heart is multiplied`}</small>`, 1900);
    const cells = [...Array(CELLS).keys()].filter((i) => types[i] === HL_HEART && jackpots[i] < 0);
    if (!cells.length) this.setWinbar('No hearts yet... Mama will be back!');
    else this.setWinbar(`Every heart x${m.mult}!`);
    await wait(400);
    const sumEl = this.$.fbar.querySelector('[data-fb="sum"]') as HTMLElement | null;
    let shown = values.reduce((t, v, i) => t + (types[i] === HL_HEART ? v : 0), 0);
    // One heart at a time: it pops, shows the multiplier, and the hearts total counts up.
    for (const c of cells) {
      const before = values[c];
      values[c] = after[c];
      this.drawHeartCell(c, types, values, bet, 'hl-mult', jackpots);
      this.floatText(c, `x${m.mult}`);
      sound.plate();
      const from = shown;
      shown += values[c] - before;
      if (sumEl) void countUp(sumEl, from * bet, shown * bet, 260);
      await wait(300);
    }
    this.fb('sum', fmt(shown * bet), cells.length > 0);
    if (cells.length) { sound.win('medium'); this.setWinbar(`Hearts now worth ${fmt(shown * bet)}!`); }
    await wait(1400);
    tall.classList.add('leave');
    await wait(450);
    tall.remove();
    game.classList.remove('linked');
    this.$.trackLabel.textContent = 'Waiting for Mama...';
  }

  /* ------------------------------------------------------------ */
  /* Modals                                                        */
  /* ------------------------------------------------------------ */

  /** Show a modal card; resolves when a [data-close] button is pressed (or after autoMs). */
  private modal(html: string, onOpen?: (card: HTMLElement) => Promise<void> | void, autoMs = 0): Promise<string> {
    const modal = this.$.modal;
    const card = modal.querySelector('.card') as HTMLElement;
    card.innerHTML = html;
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
      <p>How many spins? Autoplay stops when a bonus is triggered or when you tap the spin button. Inside a bonus, tap SPIN for each spin, or toggle AUTO to let the bonus play itself.</p>
      <div class="btn-row">${[10, 25, 50, 100].map((n) => `<button class="btn" data-close="${n}">${n}</button>`).join('')}</div>
      <button class="btn alt" data-close="0">Cancel</button>`);
    const n = Number(choice);
    if (n > 0) { this.autoLeft = n - 1; void this.spin(); }
  }

  /** Not enough credits to spin: Mama swoops in, bills rain down, and she adds 1,000 to the balance. */
  private async mamaBailout() {
    this.busy = true;
    this.updateHud();
    const game = this.root.querySelector('.game') as HTMLElement;
    const ov = el('div', 'bailout', `
      <div class="bo-bubble">Don\u2019t worry, Jers.<br><b>Mama\u2019s got your bills!</b></div>
      <div class="bo-mama">${svgWrap(mamaFace())}</div>
      <div class="bo-jerry">${svgWrap(jerryFace('worried'))}</div>
      <div class="bo-title">BILLS PAID!<small>+${fmt(STARTING_BALANCE)}</small></div>`);
    game.appendChild(ov);
    const jerry = ov.querySelector('.bo-jerry') as HTMLElement;
    sound.call();
    await sleep(900);
    // Money rain.
    sound.win('big');
    for (let i = 0; i < 34; i++) {
      const b = el('div', 'bill-fall', '<span>$</span>');
      b.style.left = `${Math.random() * 92}%`;
      b.style.animationDuration = `${1.4 + Math.random() * 1.4}s`;
      b.style.animationDelay = `${Math.random() * 0.9}s`;
      b.style.setProperty('--spin', `${(Math.random() * 2 - 1) * 540}deg`);
      ov.appendChild(b);
    }
    jerry.innerHTML = svgWrap(jerryFace('happy'));
    jerry.classList.add('wiggle');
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
    this.setWinbar(`Mama added ${fmt(STARTING_BALANCE)}. Back to it, Jerry!`);
  }

  private async openBuy() {
    const bet = this.bet;
    const option = (kind: BuyKind, title: string, art: string, text: string) => {
      const cost = cents(BUY[kind] * bet);
      const ok = this.balance + 1e-9 >= cost;
      // Short on credits? It can still be bought: Mama pays Jerry's bills (adds 1,000) first.
      return `<button class="buy-option" data-close="${kind}">
        <div class="bo-art">${art}</div>
        <div class="bo-text"><b>${title}</b><span>${text}</span><em>${fmt(cost)}</em>${ok ? '' : '<small>Mama will chip in!</small>'}</div>
      </button>`;
    };
    const pick = await this.modal(`
      <h2>BUY A BONUS</h2>
      <p class="fineprint">Skip the wait. You get one real spin that lands the bonus you pick. Prices are set so the buy returns 95%, the same as the game.</p>
      <div class="buy-list">
        ${option('walk', 'Doggy Park', wildSymbol(), `${WALK.spinsForPaws[TRIGGERS.walkPaws]} free spins \u00b7 ${BUY.walk}x bet \u00b7 big swings`)}
        ${option('heart', 'Heart Link', oohLaLaHeart(), `Mama multiplies the hearts \u00b7 ${BUY.heart}x bet \u00b7 x${HEART.mamaValues.join('/x')}`)}
      </div>
      <button class="btn alt" data-close="0">Cancel</button>`);
    if (pick === 'walk' || pick === 'heart') void this.spin(pick);
  }

  private openPaytable() {
    const bet = this.bet;
    const pays = (sym: number, table: Record<number, [number, number, number]>) => table[sym].map((p, i) => `${5 - (2 - i)}× <b>${fmt(p * bet)}</b>`).reverse().join('<br>');
    const item = (sym: number, art: string, table = BASE_PAYTABLE) => `
      <div class="pay-item"><div class="pi-art">${art}</div><div><div class="pi-name">${SYMBOL_NAMES[sym]}</div><div class="pi-pays">${pays(sym, table)}</div></div></div>`;
    const plateList = PLATES.values.map((v) => `<b>${fmt(v * bet)}</b>`).join(', ');
    void this.modal(`
      <h2>PAYTABLE</h2>
      <button class="btn share-btn" data-close="share">${SHARE_ICON} Share the game</button>
      <p class="fineprint">Pays shown for your current bet of ${fmt(bet)}. Each pay is per way.</p>
      <h3>Regular spin pays</h3>
      <div class="pay-grid">
        ${PAYING.filter((s) => !PARK_ONLY.includes(s)).map((s) => item(s, cachedArt(s))).join('')}
      </div>
      <h3>Doggy Park pays</h3>
      <p class="fineprint">In the Doggy Park every symbol pays more. Trees, bushes, tulips and daisies only land there.</p>
      <div class="pay-grid">
        ${PAYING.map((s) => item(s, cachedArt(s), PAYTABLE)).join('')}
      </div>
      <div class="rules">
        <h3>Wild Jerry</h3>
        <div class="pay-item"><div class="pi-art">${cachedArt(S.WILD)}</div><div class="pi-pays">Jerry in his red vest stands in for every symbol except paws, plates and bonus symbols. He never lands on the reels in regular spins: he only appears in the bonuses (roaming in the Doggy Park and filling reel 1 in Heart Link).</div></div>
        <h3>1024 ways</h3>
        <ul><li>Match symbols on neighbouring reels from the left, in any row. 3, 4 or 5 reels pay.</li>
        <li>Every combination pays: two matching symbols on reel 2 doubles the ways.</li></ul>
        <h3>Lucky moments</h3>
        <ul><li>A lucky moment only happens when a bonus is on its way: the reel box glows and Jerry dashes across the reels with the dog-park pack (then peeks up as Mama calls \u201cJerry with a vest!\u201d), or Mama pops up in the middle of the reels asking \u201cWhere\u2019s my poodle at?\u201d.</li>
        <li>About 1 in 3 bonuses won on regular spins arrive with a lucky moment (bought bonuses don\u2019t).</li></ul>
        <h3>Doggy Park</h3>
        <div class="pay-item"><div class="pi-art">${cachedArt(S.PAW)}</div><div class="pi-pays">Paws land only on reels 2, 3 and 4. A paw on all three gives ${WALK.spinsForPaws[3]} free spins.</div></div>
        <ul><li>Jerry is off the leash and roams the dog park as a wild. Each spin he can romp up to 2 spaces in a random direction (some spins he stays put).</li>
        <li>Every square he leaves becomes a park wild that stays on the reels for the rest of the bonus, so each spin can add up to 2 wilds.</li>
        <li>Every Jerry symbol that lands during the bonus is wild for that spin.</li>
        <li>The park reels also have trees, bushes, tulips and daisies, which pay small amounts (see Doggy Park symbols above).</li>
        <li>This bonus swings and has no minimum: it pays exactly what Jerry wins, from almost nothing to ${LIMITS.bonusCap}x.</li>
        <li>Every Doggy Park is ${WALK.spinsForPaws[3]} spins: no extra spins are added during the bonus.</li></ul>
        <h3>Heart Link</h3>
        <div class="pay-item"><div class="pi-art">${cachedArt(S.JBONUS)}</div><div class="pi-pays">The Jerry Bonus lands only on reel 1.</div></div>
        <div class="pay-item"><div class="pi-art">${cachedArt(S.MBONUS)}</div><div class="pi-pays">The Mama Bonus lands only on reel 5. Land both in the same spin to start Heart Link.</div></div>
        <div class="pay-item"><div class="pi-art">${cachedArt(S.PLATE, { dish: 'filet' })}</div><div class="pi-pays">Food plates land on reels 2\u20134 and show their value: ${plateList}. They become hearts when Heart Link starts.</div></div>
        <ul><li>Jerry fills all of reel 1 as a wild for the whole bonus. Plates on reels 2\u20134 turn into Ooh La La hearts worth their value.</li>
        <li>Hearts worth ${HEART.values.map((v) => fmt(v * bet)).join(' or ')} land on reels 2, 3 and 4 and stick. You get ${HEART.spins} spins, whatever lands.</li>
        <li>The Mama Bonus starts the bonus but doesn\u2019t multiply. During the spins Mama can land on reel 5 (about 1.8 times a bonus on average; about 1 bonus in 8 she doesn\u2019t come at all). Each time, she expands over reel 5, shows a multiplier of x${HEART.mamaValues.join(', x')}, and every heart on screen is multiplied before the next spin. Multipliers stack when she comes back.</li>
        <li>Every heart moves Jerry along the track toward Mama. Fill the bar (every square of reels 2\u20134) and Mama\u2019s bonus is guaranteed: any spins left still play (each one another chance for her to land), then after the last spin she pops up on reel 5 with a bonus multiplier for every heart.</li>
        <li>After the last spin, every heart on the board pays its value.</li>
        <li>Heart Link has no minimum: it pays exactly what the hearts are worth, up to ${LIMITS.bonusCap}x.</li></ul>
        <h3>Jackpots</h3>
        <ul><li>Three fixed jackpots: ${JACKPOTS.tiers.map((t) => `${t.name} ${t.seed}x`).join(', ')} your bet. The amounts at the top of the screen are for your current bet, in whole dollars.</li>
        <li>Food plates and Heart Link hearts can show MINI, MINOR or MAJOR instead of a value. A jackpot plate on reels 2\u20134 becomes a jackpot heart when Heart Link starts.</li>
        <li>A jackpot heart on the board at the end of Heart Link wins that jackpot. Mama doesn\u2019t multiply jackpots.</li></ul>
        <h3>Foodie Parade</h3>
        <div class="pay-item"><div class="pi-art">${cachedArt(S.PLATE, { dish: 'pizza' })}</div><div class="pi-pays">Every food plate that lands on a spin without a bonus adds 1 to the Foodie Parade meter (any value, jackpot plates too).</div></div>
        <ul><li>At ${FOODIE.target} the food rains down and the parade gives you a free bonus: Doggy Park or Heart Link, 50/50.</li>
        <li>Each bet size has its own meter. Change your bet and the meter shows where that bet left off.</li>
        <li>Meters are saved between visits. A meter only goes back to 0 when its parade happens (winning a bonus the regular way doesn’t reset it).</li></ul>
        <h3>Buy a bonus</h3>
        <ul><li>Doggy Park: <b>${fmt(cents(BUY.walk * bet))}</b> (${BUY.walk}x bet) for a spin that lands 3 paws and ${WALK.spinsForPaws[TRIGGERS.walkPaws]} free spins.</li>
        <li>Heart Link: <b>${fmt(cents(BUY.heart * bet))}</b> (${BUY.heart}x bet) for a spin that lands the Jerry Bonus and the Mama Bonus.</li>
        <li>Both are priced to return 95%, the same as regular play.</li></ul>
        <h3>Out of credits?</h3>
        <ul><li>Tap SPIN (or buy a bonus) without enough credits and Mama pays Jerry\u2019s bills: she adds ${fmt(STARTING_BALANCE)} to your balance and the spin goes ahead.</li></ul>
        <h3>Limits</h3>
        <ul><li>Neither bonus has a minimum. Both pay at most ${LIMITS.bonusCap}x.</li>
        <li>No single spin pays more than ${LIMITS.roundCap}x your bet, bonuses included. Jackpots are paid on top.</li>
        <li>Return to player: <b>95.0%</b> (verified over 10 million simulated spins).</li></ul>
      </div>
      <p class="fineprint">Free play for fun. Credits have no cash value and can’t be bought or cashed out.</p>
      <div class="btn-row"><button class="btn alt" data-close="share">Share</button><button class="btn" data-close>Got it</button></div>`)
      .then((r) => { if (r === 'share') void this.openShare(); });
  }

  /** Share the game: a QR code to scan, plus sending the link by text (or the phone's share sheet). */
  private async openShare() {
    const text = `Come play Jerry Has Bills, a free slot starring Jerry the dog! ${SHARE_URL}`;
    const canShare = typeof navigator.share === 'function';
    const choice = await this.modal(`
      <h2>SHARE JERRY</h2>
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
          navigator.share({ title: 'Jerry Has Bills', text, url: SHARE_URL }).catch(() => { /* cancelled */ });
        });
        card.querySelector('[data-share="copy"]')?.addEventListener('click', async (e) => {
          sound.click();
          const btn = e.currentTarget as HTMLButtonElement;
          try { await navigator.clipboard.writeText(SHARE_URL); btn.textContent = 'Link copied!'; }
          catch { btn.textContent = SHARE_URL.replace('https://', ''); }
        });
      });
    void choice;
  }
}

function svgWrap(inner: string): string {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}

/** Stable pseudo-random number in [0, 1) for an integer. */
function hash(n: number): number {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 2246822507) >>> 0; x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
