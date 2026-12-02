/**
 * Jerry's Slots: the home screen. Pick Jerry Has Bills or When Jerry Met Sandy; each game loads
 * on demand (and stays cached for offline play), runs full screen with its own balance, and
 * its home button brings you back here. The address shows #jerry or #sandy while a game is
 * open, so the phone's back button returns to the lobby and a link can open a game directly.
 */
import { DEFS } from './art/art';
import { PARK_SCENE } from './art/park';
import { jerryHead34, jerrySitting } from './art/pixar';
import { sound } from './audio';
import { STARTING_BALANCE } from './math/config';
import { el, fmt, load } from './ui/dom';
import { SANDY_DEFS, sandySitting } from '../sandy/src/art/sandy';

type GameId = 'jerry' | 'sandy';


/** What the lobby needs from a game. */
interface SlotGame {
  onInstall: (() => void | Promise<void>) | null;
  onHome: (() => void) | null;
  setInstallable(on: boolean): void;
  whenIdle(fn: () => void): void;
  toast(text: string, ms?: number): void;
  showInstallHelp(ios: boolean): void;
  canLeave(): boolean;
  destroy(): void;
}

const loaders: Record<GameId, () => Promise<{ Game: new (root: HTMLElement) => SlotGame }>> = {
  jerry: () => import('./game'),
  sandy: () => import('../sandy/src/index'),
};

const svg = (inner: string, viewBox = '0 0 200 200') => `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

const hashGame = (): GameId | null => {
  const h = location.hash.replace('#', '');
  return h === 'jerry' || h === 'sandy' ? h : null;
};

export class Lobby {
  private root: HTMLElement;
  private game: SlotGame | null = null;
  private current: GameId | null = null;
  private installable = false;
  private opening = false;
  /** True when the open game was reached from the lobby (so "home" can just go back). */
  private pushed = false;
  onInstall: (() => void | Promise<void>) | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    window.addEventListener('hashchange', () => this.route());
    this.route();
  }

  /* ---------- app shell hooks (install, updates, toasts) ---------- */

  setInstallable(on: boolean) {
    this.installable = on;
    this.game?.setInstallable(on);
    const chip = this.root.querySelector('.lobby .install-chip') as HTMLElement | null;
    if (chip) chip.hidden = !on;
  }
  whenIdle(fn: () => void) { if (this.game) this.game.whenIdle(fn); else fn(); }
  toast(text: string, ms = 3200) {
    if (this.game) { this.game.toast(text, ms); return; }
    const t = this.root.querySelector('.lobby .toast') as HTMLElement | null;
    if (!t) return;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout((t as unknown as { _t?: number })._t);
    (t as unknown as { _t?: number })._t = window.setTimeout(() => t.classList.remove('show'), ms);
  }
  showInstallHelp(ios: boolean) {
    if (this.game) { this.game.showInstallHelp(ios); return; }
    const m = this.root.querySelector('.lobby .modal') as HTMLElement;
    (m.querySelector('.card') as HTMLElement).innerHTML = `
      <div class="art">${svg(`<g transform="translate(-10 4) scale(.95)">${jerryHead34('joy')}</g>`)}</div>
      <h2>PUT JERRY ON YOUR PHONE</h2>
      ${ios
        ? `<p>In Safari, tap the <b>Share</b> button (the square with an arrow), then <b>Add to Home Screen</b>.</p>`
        : `<p>Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>`}
      <p>Both games play offline and update themselves automatically.</p>
      <button class="btn" data-close>Got it</button>`;
    m.classList.add('open');
  }

  /* ---------- switching ---------- */

  private route() {
    const want = hashGame();
    if (want ? want === this.current : !this.game && this.root.querySelector('.lobby')) return;
    if (this.game && !this.game.canLeave()) {
      // Back button mid-spin: stay in the game.
      history.pushState(null, '', `#${this.current}`);
      this.game.toast('Finish the spin first!', 1800);
      return;
    }
    if (want) void this.open(want); else this.showLobby();
  }

  private leaveGame() {
    this.game?.destroy();
    this.game = null;
    this.current = null;
  }

  private async open(id: GameId) {
    if (this.opening) return;
    this.opening = true;
    this.root.querySelector(`.lobby [data-game="${id}"]`)?.classList.add('loading');
    try {
      const { Game } = await loaders[id]();
      this.leaveGame();
      this.root.innerHTML = '';
      const host = el('div', 'game-host');
      this.root.appendChild(host);
      const game = new Game(host);
      game.onHome = () => this.goHome();
      game.onInstall = () => this.onInstall?.();
      game.setInstallable(this.installable);
      this.game = game;
      this.current = id;
    } catch {
      // Offline and never loaded before: stay in the lobby.
      this.showLobby();
      this.toast('That game needs a connection the first time it loads.');
      if (hashGame()) history.replaceState(null, '', location.pathname + location.search);
    } finally {
      this.opening = false;
    }
  }

  private goHome() {
    if (this.pushed) { this.pushed = false; history.back(); return; }
    history.replaceState(null, '', location.pathname + location.search);
    this.showLobby();
  }

  /* ---------- the lobby ---------- */

  private showLobby() {
    this.leaveGame();
    const bal = (key: string) => {
      const v = load<number>(key, STARTING_BALANCE);
      return fmt(typeof v === 'number' && v >= 0 ? v : STARTING_BALANCE);
    };
    this.root.innerHTML = `${DEFS}${SANDY_DEFS}<div class="park">${PARK_SCENE}</div>
    <div class="lobby">
      <header class="lobby-top">
        <h1 class="logo"><span class="l1">WELCOME TO</span><span class="l2">JERRY’S <span class="bill">SLOTS</span></span></h1>
        <p class="lobby-sub">Pick a game</p>
      </header>
      <div class="lobby-games">
        <button class="game-tile jhb" data-game="jerry" aria-label="Play Jerry Has Bills">
          <div class="gt-art">${svg(jerrySitting('joy').replace(/^<svg[^>]*>|<\/svg>$/g, ''), '0 0 240 320')}</div>
          <div class="gt-text">
            <div class="gt-logo"><span class="l1">JERRY</span><span class="l2">HAS <span class="bill">BILLS</span></span></div>
            <div class="gt-info">5×4 · 1024 ways<br>Doggy Park &amp; Heart Link</div>
            <div class="gt-bal">Balance <b>${bal('jhb-balance')}</b></div>
          </div>
          <span class="gt-play">PLAY</span>
        </button>
        <button class="game-tile wjms-tile" data-game="sandy" aria-label="Play When Jerry Met Sandy">
          <div class="gt-art pair">
            ${svg(jerrySitting('joy').replace(/^<svg[^>]*>|<\/svg>$/g, ''), '0 0 240 320')}
            ${svg(sandySitting('happy').replace(/^<svg[^>]*>|<\/svg>$/g, ''), '0 0 240 320')}
          </div>
          <div class="gt-text">
            <div class="gt-logo"><span class="l1">WHEN JERRY</span><span class="l2">MET <span class="sandy-tag">Sandy</span></span></div>
            <div class="gt-info">6×3 tumbling lines<br>Bark &amp; Snore bonuses</div>
            <div class="gt-bal">Balance <b>${bal('wjms-balance')}</b></div>
          </div>
          <span class="gt-play">PLAY</span>
        </button>
      </div>
      <div class="lobby-foot">
        <button class="install-chip" data-act="install" ${this.installable ? '' : 'hidden'}>Install app</button>
        <p class="fineprint">Free play for fun. Each game keeps its own balance. Credits have no cash value and can’t be bought or cashed out.</p>
      </div>
      <div class="modal" role="dialog" aria-modal="true"><div class="card"></div></div>
      <div class="toast" role="status" aria-live="polite"></div>
    </div>`;
    const lobby = this.root.querySelector('.lobby') as HTMLElement;
    lobby.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      sound.unlock();
      const tile = t.closest('[data-game]') as HTMLElement | null;
      if (tile) {
        sound.click();
        const id = tile.dataset.game as GameId;
        this.pushed = true;
        location.hash = id;
        return;
      }
      if (t.closest('[data-act=install]')) { void this.onInstall?.(); return; }
      if (t.closest('[data-close]')) (lobby.querySelector('.modal') as HTMLElement).classList.remove('open');
    });
  }
}
