import {
  DEFS, crumbsOverlay, jerryFace, jerryRunning, mamaFace, oohLaLaHeart, pawIcon, wildSymbol,
} from './art/art';
import { sound } from './audio';
import { BET_STEPS, HEART, LIMITS, PAYTABLE, PLATES, STARTING_BALANCE, TRIGGERS, WALK } from './math/config';
import {
  HL_EMPTY, HL_HEART, HL_PLATE, HeartResult, RoundResult, WalkResult, baseStrips, playRound, rollPlateValue, walkStrips,
} from './math/engine';
import { cryptoRng } from './math/rng';
import { CELLS, PAYING, ROWS, S, SYMBOL_NAMES } from './math/symbols';
import { cachedArt } from './art/art';
import { countUp, cents, el, fmt, load, save, sleep, speed, wait } from './ui/dom';
import { CellInfo, Reels, dishFor } from './ui/reels';

const rng = cryptoRng();

const QUIPS_IDLE = [
  'Jerry has bills to pay!',
  'Rent is due. Spin?',
  'Treats aren’t free, you know.',
  'Mama says I’m a good boy.',
  'Find my Ooh La La!',
  'Three paws = snack time.',
  'Six plates and Mama comes!',
];
const QUIPS_WIN = ['Bills: paid!', 'Kibble money!', 'Good boy points!', 'Wag wag wag!', 'Ooh la la!'];

export class Game {
  private root: HTMLElement;
  private reels!: Reels;
  private balance = load<number>('jhb-balance', STARTING_BALANCE);
  private betIndex = load<number>('jhb-bet', 2);
  private busy = false;
  private autoLeft = 0;
  private spins = 0;
  private lastBaseGrid: number[] = [];
  private lastPlateValues: number[] = [];
  /** Demo mode (?demo=walk|heart|lucky|big): the next spins show that feature. */
  private demo: string[] = (new URLSearchParams(location.search).get('demo') ?? '').split(',').filter(Boolean);

  private $ = {} as {
    balance: HTMLElement; bet: HTMLElement; win: HTMLElement; spin: HTMLButtonElement; auto: HTMLButtonElement; turbo: HTMLButtonElement;
    betDown: HTMLButtonElement; betUp: HTMLButtonElement; bubble: HTMLElement; mascot: HTMLElement; modal: HTMLElement; runner: HTMLElement;
    banner: HTMLElement; fbar: HTMLElement; machine: HTMLElement; sound: HTMLButtonElement; track: HTMLElement; trackLabel: HTMLElement;
  };

  constructor(root: HTMLElement) {
    this.root = root;
    if (!(this.betIndex >= 0 && this.betIndex < BET_STEPS.length)) this.betIndex = 2;
    if (!(this.balance >= 0)) this.balance = STARTING_BALANCE;
    speed.turbo = load<boolean>('jhb-turbo', false);
    this.build();
    this.idleGrid();
    this.updateHud();
    this.say(QUIPS_IDLE[0], 4000);
  }

  private get bet() { return BET_STEPS[this.betIndex]; }

  /* ------------------------------------------------------------ */
  /* Layout                                                        */
  /* ------------------------------------------------------------ */

  private build() {
    this.root.innerHTML = `${DEFS}
    <div class="game" data-mode="base">
      <header class="top">
        <button class="icon-btn" data-act="info" aria-label="Paytable and rules">i</button>
        <h1 class="logo"><span class="l1">JERRY</span><span class="l2">HAS <span class="bill">BILLS</span></span></h1>
        <button class="icon-btn" data-act="sound" aria-label="Sound on or off"></button>
      </header>
      <section class="stage">
        <div class="feature-bar"></div>
        <div class="mascot">${svgWrap(jerryFace('worried'))}</div>
        <div class="bubble hide"></div>
        <div class="portraits">
          <div class="portrait mama">${svgWrap(mamaFace())}</div>
          <div class="track-wrap"><div class="track"><i></i></div><div class="label">Reach Mama!</div></div>
          <div class="portrait jerry">${svgWrap(jerryFace('happy'))}</div>
        </div>
      </section>
      <section class="machine">
      </section>
      <div class="winbar" aria-live="polite">Spin to help Jerry pay his bills!</div>
      <footer class="controls">
        <div class="left-col">
          <div class="box"><div class="k">Balance</div><div class="v" data-el="balance"></div></div>
          <div class="small-btns"><button data-act="auto">AUTO</button></div>
        </div>
        <button class="spin-btn" data-act="spin" aria-label="Spin"><span class="paw">${pawIcon('#fff')}</span></button>
        <div class="right-col">
          <div class="box"><div class="k">Bet</div>
            <div class="bet-row"><button data-act="bet-" aria-label="Lower bet">−</button><span class="v" data-el="bet"></span><button data-act="bet+" aria-label="Raise bet">+</button></div>
          </div>
          <div class="small-btns"><button data-act="turbo">TURBO</button></div>
        </div>
      </footer>
      <div class="runner">${jerryRunning()}</div>
      <div class="banner"></div>
      <div class="modal" role="dialog" aria-modal="true"><div class="card"></div></div>
    </div>`;
    const q = <T extends HTMLElement>(sel: string) => this.root.querySelector(sel) as T;
    this.$ = {
      balance: q('[data-el=balance]'), bet: q('[data-el=bet]'), win: q('.winbar'), spin: q('[data-act=spin]'),
      auto: q('[data-act=auto]'), turbo: q('[data-act=turbo]'), betDown: q('[data-act="bet-"]'), betUp: q('[data-act="bet+"]'),
      bubble: q('.bubble'), mascot: q('.mascot'), modal: q('.modal'), runner: q('.runner'), banner: q('.banner'),
      fbar: q('.feature-bar'), machine: q('.machine'), sound: q('[data-act=sound]'), track: q('.portraits .track i'),
      trackLabel: q('.portraits .label'),
    };
    this.reels = new Reels(this.$.machine);
    this.root.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
      if (!btn || (btn as HTMLButtonElement).disabled) return;
      sound.unlock();
      this.onAction(btn.dataset.act!);
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !this.$.modal.classList.contains('open')) { e.preventDefault(); sound.unlock(); this.onAction('spin'); }
    });
    this.$.turbo.classList.toggle('on', speed.turbo);
    this.renderSoundBtn();
  }

  private onAction(act: string) {
    switch (act) {
      case 'spin':
        if (this.autoLeft > 0) { this.autoLeft = 0; this.updateHud(); return; }
        if (this.busy) { speed.hurry = true; this.reels.hurry(); return; }
        void this.spin();
        break;
      case 'bet-': if (!this.busy) { this.betIndex = Math.max(0, this.betIndex - 1); sound.click(); this.updateHud(); this.repaintValues(); } break;
      case 'bet+': if (!this.busy) { this.betIndex = Math.min(BET_STEPS.length - 1, this.betIndex + 1); sound.click(); this.updateHud(); this.repaintValues(); } break;
      case 'turbo': speed.turbo = !speed.turbo; save('jhb-turbo', speed.turbo); this.$.turbo.classList.toggle('on', speed.turbo); sound.click(); break;
      case 'auto': if (!this.busy) this.openAutoplay(); break;
      case 'info': if (!this.busy) this.openPaytable(); break;
      case 'sound': sound.setMuted(!sound.muted); this.renderSoundBtn(); break;
    }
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
    this.$.auto.textContent = this.autoLeft > 0 ? `${this.autoLeft} LEFT` : 'AUTO';
    this.$.auto.classList.toggle('on', this.autoLeft > 0);
    this.$.spin.classList.toggle('stop', this.autoLeft > 0);
    this.$.spin.classList.toggle('busy', this.busy);
    this.$.spin.setAttribute('aria-label', this.autoLeft > 0 ? 'Stop autoplay' : this.busy ? 'Stop reels' : 'Spin');
    save('jhb-balance', this.balance);
    save('jhb-bet', this.betIndex);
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

  private plateLabel(value: number) { return fmt(value * this.bet); }

  /** Cell info for base-game cells (plate values, dishes). */
  private baseInfo(values: number[]) {
    return (i: number, sym: number): CellInfo => {
      if (sym === S.PLATE) return { dish: dishFor(values[i]), label: this.plateLabel(values[i]) };
      return {};
    };
  }

  private fillerInfo = (sym: number): CellInfo => {
    if (sym === S.PLATE) { const v = rollPlateValue(rng); return { dish: dishFor(v), label: this.plateLabel(v) }; }
    if (sym === S.FOOD) return { variant: Math.floor(rng() * 4) };
    return {};
  };

  private idleGrid() {
    const g = [S.JERRY, S.BONE, S.BALL, S.MAMA, S.BOWL, S.WILD, S.OOH, S.LEASH, S.VEST, S.PAW, S.HYDRANT, S.BONE, S.BALL, S.MAMA, S.WILD, S.BOWL, S.LEASH, S.OOH, S.JERRY, S.HYDRANT];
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

  private async spin() {
    const bet = this.bet;
    if (this.balance + 1e-9 < bet) { this.autoLeft = 0; this.updateHud(); void this.openTopUp(); return; }
    this.busy = true;
    speed.hurry = false;
    this.balance = cents(this.balance - bet);
    this.spins++;
    this.updateHud();
    this.reels.clearWins();
    this.setWinbar('Good luck, Jerry!');
    sound.spinStart();

    const result = this.nextRound();
    const info = this.baseInfo(result.plateValues);
    await this.reels.spin(result.landedGrid, baseStrips, result.stops, info, this.fillerInfo,
      (r) => {
        sound.reelStop(r);
        for (let row = 0; row < ROWS; row++) {
          const i = r * ROWS + row;
          const sym = result.landedGrid[i];
          if (sym === S.PAW || sym === S.PLATE) { this.reels.cell(i).classList.add('landed-special'); }
        }
        const reelSyms = result.landedGrid.slice(r * ROWS, r * ROWS + ROWS);
        if (reelSyms.some((s) => s === S.PAW)) sound.special();
      },
      () => sound.tease());
    speed.hurry = false;
    this.lastBaseGrid = result.landedGrid.slice();
    this.lastPlateValues = result.plateValues.slice();

    if (result.lucky) await this.luckyRun(result);

    if (result.baseWin > 0) await this.presentBaseWin(result, bet);
    const bonusTriggered = !!(result.walk || result.heart);
    if (bonusTriggered) {
      this.reels.clearWins();
      const trigCells = [...Array(CELLS).keys()].filter((i) => (result.walk && result.grid[i] === S.PAW) || (result.heart && result.grid[i] === S.PLATE));
      this.reels.showWins(trigCells);
      sound.special();
      await this.victoryLap(result.walk ? 'SNACK TIME!' : 'MAMA’S HERE!');
      this.reels.clearWins();
    }
    if (result.walk) await this.walkBonus(result.walk, bet);
    if (result.heart) await this.heartBonus(result.heart, bet);

    const total = cents(result.total * bet);
    if (result.capped) this.say(`Max win reached: ${LIMITS.roundCap}x!`, 3500);
    this.balance = cents(this.balance + total);
    if (total > 0) {
      this.setWinbar(`WIN ${fmt(total)}${bonusTriggered && result.baseWin > 0 ? `<span class="small">includes ${fmt(cents(result.baseWin * bet))} from the reels</span>` : ''}`, true);
      if (!bonusTriggered && result.total >= 15) await this.bigWin(result.total, total);
      else if (Math.random() < 0.45) this.say(pick(QUIPS_WIN));
    } else {
      this.setWinbar(this.spins % 9 === 0 ? 'So close! Jerry believes in you.' : '&nbsp;');
      if (this.spins % 7 === 0) this.say(pick(QUIPS_IDLE), 3000);
    }
    if (bonusTriggered && this.autoLeft > 0) this.autoLeft = 0; // autoplay stops after a bonus
    this.busy = false;
    speed.hurry = false;
    this.updateHud();

    if (this.autoLeft > 0) {
      await sleep(speed.turbo ? 250 : 500);
      // The player may have stopped autoplay during the pause.
      if (this.autoLeft > 0 && !this.busy) {
        this.autoLeft--;
        if (this.balance + 1e-9 >= this.bet) void this.spin(); else { this.autoLeft = 0; this.updateHud(); void this.openTopUp(); }
      }
    }
  }

  private nextRound(): RoundResult {
    const want = this.demo.shift();
    if (!want) return playRound(rng);
    const ok = (r: RoundResult) =>
      want === 'walk' ? !!r.walk : want === 'heart' ? !!r.heart : want === 'lucky' ? !!r.lucky && !r.walk && !r.heart : want === 'big' ? !r.walk && !r.heart && r.total >= 15 : true;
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
  private async runAcross(duration: number, events: { at: number; fn: () => void }[] = [], dust = true) {
    const runner = this.$.runner;
    const game = this.root.querySelector('.game') as HTMLElement;
    const gRect = game.getBoundingClientRect();
    const mRect = this.$.machine.getBoundingClientRect();
    runner.classList.add('go');
    const rw = runner.getBoundingClientRect().width;
    const top = mRect.top - gRect.top + mRect.height * 0.5 - rw * 0.4;
    runner.style.top = `${top}px`;
    const from = -rw;
    const to = gRect.width + 10;
    const dur = speed.hurry ? 300 : speed.turbo ? duration * 0.6 : duration;
    sound.bark(); sound.bark(0.22);
    const anim = runner.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: dur, easing: 'linear', fill: 'forwards' });
    const timers = events.map((e) => setTimeout(e.fn, e.at * dur));
    let dustTimer = 0;
    if (dust) {
      dustTimer = window.setInterval(() => {
        const m = new DOMMatrix(getComputedStyle(runner).transform);
        const d = el('div', 'dust');
        d.style.left = `${m.m41 + rw * 0.2}px`;
        d.style.top = `${top + rw * 0.55}px`;
        game.appendChild(d);
        setTimeout(() => d.remove(), 650);
      }, 90);
    }
    await anim.finished;
    timers.forEach(clearTimeout);
    clearInterval(dustTimer);
    anim.cancel();
    runner.classList.remove('go');
  }

  private async banner(html: string, ms = 1300) {
    const b = this.$.banner;
    b.innerHTML = html;
    b.classList.add('show');
    await wait(ms);
    b.classList.remove('show');
  }

  private async luckyRun(result: RoundResult) {
    const lucky = result.lucky!;
    void this.banner('LUCK HAS ARRIVED!<small>Jerry is dropping wilds</small>', 1600);
    await wait(500);
    // Fraction of the run at which Jerry is over each reel (the reel window sits in the middle of the screen).
    const game = (this.root.querySelector('.game') as HTMLElement).getBoundingClientRect();
    const m = this.$.machine.getBoundingClientRect();
    const rw = this.$.runner.getBoundingClientRect().width || game.width * 0.46;
    const total = game.width + 10 + rw;
    const events = lucky.wildCells.map((c) => {
      const reel = Math.floor(c / ROWS);
      const x = m.left - game.left + (reel + 0.5) * (m.width / 5);
      const at = Math.min(0.98, Math.max(0, (x + rw * 0.2) / total));
      return { at, fn: () => { this.reels.setCell(c, S.WILD, { cls: 'poof' }); sound.special(); } };
    });
    await this.runAcross(1700, events);
    // Make sure every wild is placed (e.g. when hurried).
    for (const c of lucky.wildCells) if (this.reels.grid[c] !== S.WILD) this.reels.setCell(c, S.WILD, { cls: 'poof' });
    this.lastBaseGrid = result.grid.slice();
    await wait(300);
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
    const title = mult >= 100 ? 'PAWSOME WIN!' : mult >= 40 ? 'HUGE WIN!' : 'BIG WIN!';
    this.confetti(40);
    sound.win('big');
    void this.runAcross(1400, [], true);
    await this.modal(`
      <div class="art">${svgWrap(jerryFace('happy'))}</div>
      <h2>${title}</h2>
      <div class="bigwin" data-c>0.00</div>
      <p>Jerry’s bills are paid for the month!</p>
      <button class="btn" data-close>Woof!</button>`,
      async (card) => { await countUp(card.querySelector('[data-c]') as HTMLElement, 0, amount, 1800, fmt, () => sound.tick()); },
      this.autoLeft > 0 ? 3000 : 0);
  }

  /* ------------------------------------------------------------ */
  /* Bonus 1: Hungry Jerry Walk                                    */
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

  private async walkBonus(walk: WalkResult, bet: number): Promise<number> {
    await this.modal(`
      <div class="art">${wildSymbol()}</div>
      <h2>HUNGRY JERRY WALK</h2>
      <p><b>${walk.startSpins} free spins!</b></p>
      <p>Jerry is a walking wild. Each spin he trots one square toward the nearest treat. Every treat he eats adds <b>+1</b> to his multiplier (up to x${WALK.maxMultiplier}). Squares he walks through turn wild.</p>
      <button class="btn" data-close>Let’s eat!</button>`, undefined, this.autoLeft > 0 ? 2500 : 0);

    const game = this.root.querySelector('.game') as HTMLElement;
    game.dataset.mode = 'walk';
    sound.startMusic('walk');
    let total = 0;
    let treats = 0;
    this.featureBar([
      { k: 'Free spin', v: `0 / ${walk.startSpins}`, id: 'spin' },
      { k: 'Multiplier', v: 'x1', id: 'mult' },
      { k: 'Bonus win', v: fmt(0), id: 'win' },
    ]);
    this.setWinbar('Jerry is hungry...');
    // Neutral starting reels from the free-spin strips.
    const startGrid = walk.spins[0].grid.map((_, i) => walkStrips[Math.floor(i / ROWS)][(i * 7) % walkStrips[0].length]);
    this.reels.render(startGrid.map((s) => (s === S.FOOD || s === S.PAW ? S.BONE : s)));

    const fx = this.reels.fx;
    fx.innerHTML = '';
    const token = el('div', 'slot jerry-token');
    fx.appendChild(token);
    const place = (cell: number, mult: number) => {
      const p = Reels.slotPos(cell);
      token.style.left = `${p.left}%`;
      token.style.top = `${p.top}%`;
      token.innerHTML = wildSymbol(mult);
    };
    place(walk.startCell, 1);
    await wait(700);
    let shownSpins = walk.startSpins;

    for (let k = 0; k < walk.spins.length; k++) {
      const s = walk.spins[k];
      speed.hurry = false;
      this.fb('spin', `${k + 1} / ${shownSpins}`);
      fx.querySelectorAll('.crumb').forEach((c) => c.remove());
      this.reels.clearWins();
      const info = (i: number, sym: number): CellInfo => (sym === S.FOOD ? { variant: (i + k) % 4 } : {});
      sound.spinStart();
      await this.reels.spin(s.grid, walkStrips, s.stops, info, this.fillerInfo, (r) => sound.reelStop(r), () => {});
      speed.hurry = false;
      await wait(250);

      // Jerry trots toward the treat.
      for (const c of s.path) {
        const crumb = el('div', 'slot crumb', crumbsOverlay());
        const p = Reels.slotPos(c);
        crumb.style.left = `${p.left}%`; crumb.style.top = `${p.top}%`;
        fx.appendChild(crumb);
        this.reels.setCell(c, S.WILD, { cls: 'poof' });
      }
      if (s.to !== s.from) {
        sound.step();
        token.classList.remove('hop'); void token.offsetWidth; token.classList.add('hop');
        place(s.to, s.ate ? s.multiplier - 1 || 1 : s.multiplier);
        await wait(480);
      }
      if (s.ate) {
        treats++;
        sound.munch();
        token.classList.remove('hop', 'munch'); void token.offsetWidth; token.classList.add('munch');
        await wait(360);
        place(s.to, s.multiplier);
        this.floatText(s.to, `x${s.multiplier}`);
        this.fb('mult', `x${s.multiplier}`, true);
      }
      // The square under Jerry is his wild.
      this.reels.setCell(s.to, -1);

      if (s.win > 0) {
        const cells = new Set<number>();
        s.wins.forEach((w) => w.cells.forEach((c) => cells.add(c)));
        this.reels.showWins(cells);
        sound.win(s.win >= 5 ? 'big' : s.win >= 1 ? 'medium' : 'small');
        this.floatText(s.to, `+${fmt(s.win * bet)}`);
        const before = total;
        total += s.win * bet;
        this.setWinbar(`SPIN WIN ${fmt(s.win * bet)}`, true);
        await countUp(this.$.fbar.querySelector('[data-fb="win"]') as HTMLElement, before, total, 600);
        await wait(700);
      } else {
        this.setWinbar(s.ate ? 'Nom nom nom!' : s.to !== s.from ? 'Sniff sniff...' : 'No treats in sight...');
        await wait(350);
      }
      if (s.extraSpins > 0) {
        shownSpins += s.extraSpins;
        this.fb('spin', `${k + 1} / ${shownSpins}`, true);
        sound.special();
        await this.banner(`+${s.extraSpins} SPINS!`, 1100);
      }
    }
    sound.stopMusic();
    this.reels.clearWins();
    const final = cents(walk.total * bet);
    const toppedUp = walk.rawTotal < LIMITS.bonusFloor;
    const capped = walk.rawTotal > LIMITS.bonusCap;
    await this.modal(`
      <div class="art">${svgWrap(jerryFace('happy'))}</div>
      <h2>JERRY IS STUFFED!</h2>
      <p>He ate <b>${treats}</b> treat${treats === 1 ? '' : 's'} and reached <b>x${walk.spins[walk.spins.length - 1].multiplier}</b>.</p>
      <div class="bigwin" data-c>0.00</div>
      ${toppedUp ? `<p>Mama topped it up to the ${LIMITS.bonusFloor}x minimum!</p>` : ''}
      ${capped ? `<p>Bonus maximum of ${LIMITS.bonusCap}x reached!</p>` : ''}
      <button class="btn" data-close>Collect</button>`,
      async (card) => { sound.win('big'); await countUp(card.querySelector('[data-c]') as HTMLElement, 0, final, 1500, fmt, () => sound.tick()); },
      this.autoLeft > 0 ? 3000 : 0);
    fx.innerHTML = '';
    game.dataset.mode = 'base';
    this.restoreBase();
    return final;
  }

  private restoreBase() {
    const vals = this.lastPlateValues;
    this.reels.render(this.lastBaseGrid, (i, sym) => (sym === S.PLATE && vals[i] ? { dish: dishFor(vals[i]), label: this.plateLabel(vals[i]) } : {}));
  }

  /* ------------------------------------------------------------ */
  /* Bonus 2: Heart Link                                           */
  /* ------------------------------------------------------------ */

  private hlCell(types: number[], values: number[], i: number, extra = ''): CellInfo & { sym: number } {
    if (types[i] === HL_PLATE) return { sym: S.PLATE, dish: dishFor(values[i]), label: this.plateLabel(values[i]), cls: extra };
    if (types[i] === HL_HEART) return { sym: -2, cls: extra };
    return { sym: -1, cls: `hl-empty ${extra}` };
  }

  private renderHeartBoard(types: number[], values: number[], linked: Set<number>, fresh: Set<number> = new Set(), spinning = false) {
    const grid = types.map((t) => (t === HL_PLATE ? S.PLATE : -1));
    this.reels.render(grid, (i) => {
      const c = this.hlCell(types, values, i, `${linked.has(i) ? 'hl-linked' : ''} ${fresh.has(i) ? 'hl-new' : ''} ${spinning && types[i] === HL_EMPTY ? 'hl-spin' : ''}`);
      return c;
    });
    // Hearts and spinning placeholders are drawn here (they are not reel symbols).
    for (let i = 0; i < CELLS; i++) {
      const cell = this.reels.cell(i);
      if (types[i] === HL_HEART) cell.innerHTML = oohLaLaHeart(true);
    }
  }

  private async heartBonus(heart: HeartResult, bet: number): Promise<number> {
    await this.modal(`
      <div class="art pair"><div>${svgWrap(mamaFace())}</div><div>${svgWrap(jerryFace('happy'))}</div></div>
      <h2>HEART LINK</h2>
      <p><b>Help Jerry reach Mama!</b></p>
      <p>Food plates and Ooh La La hearts stick. You have ${HEART.respins} respins, and anything new resets them. Connect Mama’s side (left) to Jerry’s side (right) with touching tiles and every plate on the chain pays <b>double</b>.</p>
      <button class="btn" data-close>Go find Mama!</button>`, undefined, this.autoLeft > 0 ? 2500 : 0);

    const game = this.root.querySelector('.game') as HTMLElement;
    game.dataset.mode = 'heart';
    game.classList.remove('linked');
    this.$.trackLabel.textContent = 'Reach Mama!';
    sound.startMusic('heart');
    const types = new Array<number>(CELLS).fill(HL_EMPTY);
    const values = new Array<number>(CELLS).fill(0);
    for (const p of heart.initial) { types[p.cell] = HL_PLATE; values[p.cell] = p.value; }
    const plateSum = () => types.reduce((s, t, i) => s + (t === HL_PLATE ? values[i] : 0), 0);
    const hearts = (n: number) => '♥'.repeat(n) + '♡'.repeat(HEART.respins - n);
    this.featureBar([
      { k: 'Respins', v: hearts(HEART.respins), id: 'rs' },
      { k: 'Plates', v: fmt(plateSum() * bet), id: 'sum' },
      { k: 'Link', v: 'none', id: 'link' },
    ]);
    this.setWinbar('Mama is on the left, Jerry on the right.');
    let linked = new Set<number>();
    this.renderHeartBoard(types, values, linked);
    await wait(900);
    let wasLinked = false;

    for (const step of heart.steps) {
      speed.hurry = false;
      this.renderHeartBoard(types, values, linked, new Set(), true);
      sound.spinStart();
      await wait(800);
      const fresh = new Set<number>();
      for (const l of step.landed) {
        types[l.cell] = l.type; values[l.cell] = l.value; fresh.add(l.cell);
      }
      linked = new Set(step.linked);
      this.renderHeartBoard(types, values, linked, fresh);
      if (step.landed.some((l) => l.type === HL_PLATE)) sound.plate();
      if (step.landed.some((l) => l.type === HL_HEART)) sound.heart();
      this.fb('rs', hearts(step.respinsLeft), step.landed.length > 0);
      this.fb('sum', fmt(plateSum() * bet), step.landed.some((l) => l.type === HL_PLATE));
      const filledCount = types.filter((t) => t !== HL_EMPTY).length;
      this.$.track.style.width = linked.size ? '100%' : `${Math.round((filledCount / CELLS) * 80)}%`;
      if (linked.size && !wasLinked) {
        wasLinked = true;
        game.classList.add('linked');
        this.$.trackLabel.textContent = 'Together!';
        this.fb('link', 'x2 ON', true);
        sound.link();
        this.confetti(20);
        await this.banner('LINKED!<small>Plates on the chain pay double</small>', 1400);
      } else {
        this.setWinbar(step.landed.length ? (step.landed.length > 1 ? 'More love is landing!' : 'Something landed!') : `Respins left: ${step.respinsLeft}`);
        await wait(500);
      }
    }

    // Pay out every plate, doubling the ones on the chain.
    sound.stopMusic();
    this.setWinbar('Serving up the plates...');
    const winEl = this.$.fbar.querySelector('[data-fb="sum"]') as HTMLElement;
    const kEl = winEl.previousElementSibling as HTMLElement;
    kEl.textContent = 'Bonus win';
    let running = 0;
    winEl.textContent = fmt(0);
    const linkedFinal = new Set(heart.linked);
    for (let i = 0; i < CELLS; i++) {
      if (types[i] !== HL_PLATE) continue;
      const m = linkedFinal.has(i) ? HEART.linkMultiplier : 1;
      const v = values[i] * m * bet;
      this.reels.cell(i).classList.add('win');
      this.floatText(i, m > 1 ? `x2 ${fmt(v)}` : fmt(v));
      sound.plate();
      const before = running;
      running += v;
      await countUp(winEl, before, running, 220);
      await wait(120);
    }
    const final = cents(heart.total * bet);
    const toppedUp = heart.rawTotal < LIMITS.bonusFloor;
    await wait(400);
    await this.modal(`
      <div class="art pair"><div>${svgWrap(mamaFace())}</div><div>${svgWrap(jerryFace('happy'))}</div></div>
      <h2>${linkedFinal.size ? 'REUNITED!' : 'DINNER IS SERVED!'}</h2>
      <p>${linkedFinal.size ? 'Jerry made it to Mama. Plates on the chain paid double!' : 'Jerry didn’t quite reach Mama this time, but dinner still pays.'}</p>
      <div class="bigwin" data-c>0.00</div>
      ${toppedUp ? `<p>Mama topped it up to the ${LIMITS.bonusFloor}x minimum!</p>` : ''}
      <button class="btn" data-close>Collect</button>`,
      async (card) => { sound.win('big'); await countUp(card.querySelector('[data-c]') as HTMLElement, 0, final, 1500, fmt, () => sound.tick()); },
      this.autoLeft > 0 ? 3000 : 0);
    game.dataset.mode = 'base';
    game.classList.remove('linked');
    this.$.track.style.width = '';
    this.restoreBase();
    return final;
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
      <p>How many spins? Autoplay stops when a bonus is triggered or when you tap the spin button.</p>
      <div class="btn-row">${[10, 25, 50, 100].map((n) => `<button class="btn" data-close="${n}">${n}</button>`).join('')}</div>
      <button class="btn alt" data-close="0">Cancel</button>`);
    const n = Number(choice);
    if (n > 0) { this.autoLeft = n - 1; void this.spin(); }
  }

  private async openTopUp() {
    await this.modal(`
      <div class="art pair"><div>${svgWrap(mamaFace())}</div><div>${svgWrap(jerryFace('worried'))}</div></div>
      <h2>JERRY’S BROKE!</h2>
      <p>Mama covered the bills again. Here are <b>${fmt(STARTING_BALANCE)}</b> free credits.</p>
      <p class="fineprint">Free play only. Credits have no cash value.</p>
      <button class="btn" data-close>Thanks, Mama!</button>`);
    this.balance = cents(this.balance + STARTING_BALANCE);
    this.updateHud();
  }

  private openPaytable() {
    const bet = this.bet;
    const pays = (sym: number) => PAYTABLE[sym].map((p, i) => `${5 - (2 - i)}× <b>${fmt(p * bet)}</b>`).reverse().join('<br>');
    const item = (sym: number, art: string) => `
      <div class="pay-item"><div class="pi-art">${art}</div><div><div class="pi-name">${SYMBOL_NAMES[sym]}</div><div class="pi-pays">${pays(sym)}</div></div></div>`;
    const plateList = PLATES.values.map((v) => `<b>${fmt(v * bet)}</b>`).join(', ');
    void this.modal(`
      <h2>PAYTABLE</h2>
      <p class="fineprint">Pays shown for your current bet of ${fmt(bet)}. Each pay is per way.</p>
      <div class="pay-grid">
        ${PAYING.map((s) => item(s, cachedArt(s))).join('')}
      </div>
      <div class="rules">
        <h3>Wild Jerry</h3>
        <div class="pay-item"><div class="pi-art">${cachedArt(S.WILD)}</div><div class="pi-pays">Jerry in his red sequin vest lands on reels 2, 3 and 4 and stands in for every symbol except paws and plates.</div></div>
        <h3>1024 ways</h3>
        <ul><li>Match symbols on neighbouring reels from the left, in any row. 3, 4 or 5 reels pay.</li>
        <li>Every combination pays: two matching symbols on reel 2 doubles the ways.</li></ul>
        <h3>Luck has arrived!</h3>
        <ul><li>On some spins Jerry dashes across the reels and drops 1–3 wilds. When he shows up, the spin always pays at least your bet.</li></ul>
        <h3>Hungry Jerry Walk</h3>
        <div class="pay-item"><div class="pi-art">${cachedArt(S.PAW)}</div><div class="pi-pays">${TRIGGERS.walkPaws}, 4 or 5 paws anywhere give ${WALK.spinsForPaws[3]}, ${WALK.spinsForPaws[4]} or ${WALK.spinsForPaws[5]} free spins.</div></div>
        <ul><li>Jerry is a walking wild. Each spin he trots one square toward the nearest treat.</li>
        <li>Each treat he eats adds +1 to his multiplier, up to x${WALK.maxMultiplier}. His multiplier applies to every win he is part of.</li>
        <li>Squares he walks through become wild for that spin.</li>
        <li>${WALK.retriggerPaws} or more paws during the bonus add ${WALK.retriggerSpins} more spins.</li></ul>
        <h3>Heart Link</h3>
        <div class="pay-item"><div class="pi-art">${cachedArt(S.PLATE, { dish: 'burger' })}</div><div class="pi-pays">${TRIGGERS.heartPlates} or more food plates anywhere start Heart Link. Plates show their value: ${plateList}.</div></div>
        <ul><li>Plates and Ooh La La hearts stick. You get ${HEART.respins} respins, and anything new resets them.</li>
        <li>Mama waits on the left, Jerry on the right. A chain of touching tiles from reel 1 to reel 5 links them, and every plate on that chain pays double.</li>
        <li>At the end, every plate pays.</li></ul>
        <h3>Limits</h3>
        <ul><li>Every bonus pays at least ${LIMITS.bonusFloor}x and at most ${LIMITS.bonusCap}x your bet.</li>
        <li>No single spin pays more than ${LIMITS.roundCap}x your bet, bonuses included.</li>
        <li>Return to player: <b>95.0%</b> (verified over 10 million simulated spins).</li></ul>
      </div>
      <p class="fineprint">Free play for fun. Credits have no cash value and can’t be bought or cashed out.</p>
      <button class="btn" data-close>Got it</button>`);
  }
}

function svgWrap(inner: string): string {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
