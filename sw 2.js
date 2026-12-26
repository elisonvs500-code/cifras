/* Cifário: deixa o aplicativo disponível sem internet. As músicas ficam no banco local, não aqui. */
const VERSAO = 'cifario-v5';
const NUCLEO = './index.html';
const EXTRAS = ['./manifest.webmanifest', './icon-180.png', './icon-512.png', './ocr-lib.js', './ocr-worker.js', './ocr-core.wasm.js', './por.traineddata'];
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(VERSAO);
  await c.add(new Request(NUCLEO, { cache: 'reload' }));
  await Promise.all(EXTRAS.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  /* só apaga versões antigas do próprio Cifário; outros apps do mesmo endereço não são tocados */
  for (const k of await caches.keys()) if (k.startsWith('cifario-') && k !== VERSAO) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => { if (e.data === 'atualizar') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSAO);
    const hit = await c.match(e.request.mode === 'navigate' ? NUCLEO : e.request, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok && e.request.mode !== 'navigate') c.put(e.request, r.clone());
    return r;
  })());
});
