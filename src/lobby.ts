/**
 * Jerry's Slots: the home screen. Pick Jerry Has Bills, When Jerry Met Sandy or Chef Oliver; each game loads
 * on demand (and stays cached for offline play), runs full screen with its own balance, and
 * its home button brings you back here. The address shows #jerry, #sandy or #oliver while a game is
 * open, so the phone's back button returns to the lobby and a link can open a game directly.
 */
import { DEFS } from './art/art';
import { PARK_SCENE } from './art/park';
import { jerryHead34, jerrySitting } from './art/pixar';
import { sound } from './audio';
import { STARTING_BALANCE } from './math/config';
import { el, fmt, load, save } from './ui/dom';
import { SANDY_DEFS, sandySitting } from '../sandy/src/art/sandy';
import { OLIVER_DEFS, oliverFull, oliverHead, pepperIcon } from '../oliver/src/art/oliver';

type GameId = 'jerry' | 'sandy' | 'oliver';

/**
 * Chef Oliver is under construction: it opens only after the dev password is entered
 * (remembered on this device once it's right). This keeps casual players out; it isn't real
 * security, since the password ships with the app.
 */
const OLIVER_PASSWORD = 'spice';
const OLIVER_UNLOCK_KEY = 'cof-unlocked';

/** The Under Construction sign: a hazard diamond with a chili, a barrier, a cone and Oliver peeking. */
const CONSTRUCTION_SIGN = `<svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse cx="120" cy="190" rx="104" ry="8" fill="#2a1404" opacity=".2"/>
  <g transform="translate(184 70) scale(.5)">${oliverHead('wow')}</g>
  <rect x="62" y="96" width="8" height="90" rx="3" fill="#8a8f99"/><rect x="170" y="96" width="8" height="90" rx="3" fill="#8a8f99"/>
  <g transform="rotate(45 120 74)"><rect x="70" y="24" width="100" height="100" rx="12" fill="#ffc21a" stroke="#1d1d1d" stroke-width="6"/></g>
  <g transform="translate(96 48) scale(1.2)">${pepperIcon('#e8342a').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
  <g transform="translate(0 132)">
    <rect x="34" y="0" width="172" height="28" rx="6" fill="#fff" stroke="#1d1d1d" stroke-width="4"/>
    <clipPath id="cofBar"><rect x="36" y="2" width="168" height="24" rx="5"/></clipPath>
    <g clip-path="url(#cofBar)" fill="#ff6a00">${Array.from({ length: 9 }, (_, i) => `<path d="M${30 + i * 24} 28 L${46 + i * 24} 0 L${58 + i * 24} 0 L${42 + i * 24} 28Z"/>`).join('')}</g>
  </g>
  <g transform="translate(14 112)">
    <path d="M22 0 L36 66 L8 66Z" fill="#ff6a00" stroke="#a83a00" stroke-width="3" stroke-linejoin="round"/>
    <path d="M17 22 L27 22 L30 36 L14 36Z" fill="#fff"/><rect x="0" y="64" width="44" height="10" rx="3" fill="#a83a00"/>
  </g>
</svg>`;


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
  oliver: () => import('../oliver/src/index'),
};

const svg = (inner: string, viewBox = '0 0 200 200') => `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

const hashGame = (): GameId | null => {
  const h = location.hash.replace('#', '');
  return h === 'jerry' || h === 'sandy' || h === 'oliver' ? h : null;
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
    if (want === 'oliver' && !this.oliverUnlocked()) { void this.gateOliver(); return; }
    if (want) void this.open(want); else this.showLobby();
  }

  private oliverUnlocked() { return load<boolean>(OLIVER_UNLOCK_KEY, false) === true; }

  /** A link straight to Chef Oliver: ask first, and stay in the lobby without the password. */
  private async gateOliver() {
    if (this.game || !this.root.querySelector('.lobby')) this.showLobby();
    if (await this.askPassword()) { void this.open('oliver'); return; }
    if (this.pushed) { this.pushed = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search);
  }

  /** The Under Construction sign with a password box. Resolves true once the right password is in. */
  private askPassword(): Promise<boolean> {
    const lobby = this.root.querySelector('.lobby') as HTMLElement;
    const modal = lobby.querySelector('.modal') as HTMLElement;
    const card = modal.querySelector('.card') as HTMLElement;
    card.innerHTML = `
      <div class="construction">${CONSTRUCTION_SIGN}</div>
      <h2>UNDER CONSTRUCTION</h2>
      <p>Chef Oliver’s kitchen is still being built. Enter the dev password to sneak a taste.</p>
      <form class="pw-form" autocomplete="off">
        <input class="pw-input" type="password" name="pw" aria-label="Dev password" placeholder="Dev password" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" />
        <p class="pw-error" role="alert" hidden>Too mild! That’s not the password.</p>
        <div class="btn-row"><button type="button" class="btn alt" data-pw="cancel">Not now</button><button type="submit" class="btn">Unlock</button></div>
      </form>`;
    modal.classList.add('open');
    const input = card.querySelector('.pw-input') as HTMLInputElement;
    const error = card.querySelector('.pw-error') as HTMLElement;
    setTimeout(() => input.focus(), 50);
    return new Promise((resolve) => {
      const done = (ok: boolean) => {
        modal.classList.remove('open');
        card.innerHTML = '';
        resolve(ok);
      };
      card.querySelector('.pw-form')!.addEventListener('submit', (e) => {
        e.preventDefault();
        sound.unlock();
        if (input.value.trim().toLowerCase() === OLIVER_PASSWORD) {
          save(OLIVER_UNLOCK_KEY, true);
          sound.special();
          done(true);
        } else {
          sound.bark();
          error.hidden = false;
          input.value = '';
          card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
          input.focus();
        }
      });
      card.querySelector('[data-pw=cancel]')!.addEventListener('click', () => { sound.click(); done(false); });
    });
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
    this.root.innerHTML = `${DEFS}${SANDY_DEFS}${OLIVER_DEFS}<div class="park">${PARK_SCENE}</div>
    <div class="lobby">
      <header class="lobby-top">
        <h1 class="logo"><span class="l1">WELCOME TO</span><span class="l2">JERRY’S <span class="bill">SLOTS</span></span></h1>
        <p class="lobby-sub">Pick a game</p>
      </header>
      <div class="lobby-games">
        <button class="game-tile jhb" data-game="jerry" aria-label="Play Jerry Has Bills">
          <div class="gt-art">${svg(jerrySitting('joy').replace(/^<svg[^>]*>|<\/svg>$/g, ''), '0 0 240 320')}</div>
          <div class="gt-text">
            <div class="gt-logo"><span class="l1">Jerry has</span><span class="l2">BILLS</span></div>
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
            <div class="gt-logo"><span class="l1">When Jerry met</span><span class="l2"><span class="sandy-tag">Sandy</span></span></div>
            <div class="gt-info">6×3 tumbling lines<br>Bark &amp; Snore bonuses</div>
            <div class="gt-bal">Balance <b>${bal('wjms-balance')}</b></div>
          </div>
          <span class="gt-play">PLAY</span>
        </button>
        <button class="game-tile cof-tile" data-game="oliver" aria-label="Play Chef Oliver (under construction)">
          <div class="gt-art">${oliverFull('master', 'fierce')}</div>
          <div class="gt-text">
            <div class="gt-logo"><span class="l1">Chef</span><span class="l2">OLIVER</span></div>
            <div class="gt-info">5×3 · 243 ways<br>Spice Bonus: pick your heat</div>
            <div class="gt-bal">Balance <b>${bal('cof-balance')}</b></div>
          </div>
          <span class="gt-play">${this.oliverUnlocked() ? 'PLAY' : '🔒 PLAY'}</span>
          ${this.oliverUnlocked() ? '' : '<span class="gt-ribbon">UNDER CONSTRUCTION</span>'}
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
        if (id === 'oliver' && !this.oliverUnlocked()) {
          void this.askPassword().then((ok) => { if (ok) { this.pushed = true; location.hash = id; } });
          return;
        }
        this.pushed = true;
        location.hash = id;
        return;
      }
      if (t.closest('[data-act=install]')) { void this.onInstall?.(); return; }
      if (t.closest('[data-close]')) (lobby.querySelector('.modal') as HTMLElement).classList.remove('open');
    });
  }
}
