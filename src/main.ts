import '@fontsource/fredoka/latin-500.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/fredoka/latin-700.css';
import './style.css';
import { Game } from './game';

const game = new Game(document.getElementById('app')!);

/* ---------------- Install on the home screen ---------------- */

const standalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

let installEvent: (Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }) | null = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvent = e as typeof installEvent;
  if (window.top === window.self) game.setInstallable(true);
});
window.addEventListener('appinstalled', () => { installEvent = null; game.setInstallable(false); game.toast('Jerry is on your home screen!'); });
game.onInstall = async () => {
  if (installEvent) {
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') { installEvent = null; game.setInstallable(false); }
  } else {
    game.showInstallHelp(isIOS);
  }
};
const embedded = window.top !== window.self;
if (!standalone() && isIOS && !embedded) game.setInstallable(true);

/* ---------------- Offline play and automatic updates ---------------- */

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const wasControlled = !!navigator.serviceWorker.controller;
  try {
    if (sessionStorage.getItem('jhb-updated')) { sessionStorage.removeItem('jhb-updated'); game.toast('Updated to the newest version!'); }
  } catch { /* storage unavailable */ }

  // A new version took over: reload as soon as Jerry isn't mid-spin.
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!wasControlled || reloading) return;
    game.whenIdle(() => {
      reloading = true;
      try { sessionStorage.setItem('jhb-updated', '1'); } catch { /* ignore */ }
      location.reload();
    });
  });

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      const check = () => { if (navigator.onLine) reg.update().catch(() => {}); };
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      window.addEventListener('online', check);
      setInterval(check, 30 * 60 * 1000);
    } catch { /* offline mode unavailable in this browser */ }
  });
}
