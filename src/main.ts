import './style.css';
import { Game } from './game';

new Game(document.getElementById('app')!);

// Offline support when installed as an app (skipped inside embedded previews).
if ('serviceWorker' in navigator && import.meta.env.PROD && window.top === window.self) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline mode unavailable */ });
  });
}
