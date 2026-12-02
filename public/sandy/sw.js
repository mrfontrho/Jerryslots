/* When Jerry Met Sandy used to install here on its own. This replacement removes that old
   offline copy and sends open pages to the shared app (../#sandy). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('when-jerry-met-sandy-')).map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((c) => c.navigate(new URL('../#sandy', self.registration.scope).href).catch(() => {}));
  })());
});
