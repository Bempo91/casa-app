/* Hace que la app instalada se abra sin internet. La app: primero la de internet (así se actualiza sola) y, si no hay o tarda,
   la última guardada. Las piezas de otros sitios (lector de Excel, de PDF y de fotos, letras) se guardan la primera vez.
   Con Google (los datos) no se mete: van siempre directos. */
const V = 'gastos-ef11ddd85ff9', LIB = 'gastos-librerias', PROPIOS = ['./', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(PROPIOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('gastos-') && k !== V && k !== LIB).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    if (!u.href.startsWith(self.registration.scope)) return;
    const clave = e.request.mode === 'navigate' ? './' : e.request;
    e.respondWith((async () => {
      const c = await caches.open(V), red = fetch(e.request.mode === 'navigate' ? new Request('./', { cache: 'no-cache' }) : e.request).then(r => { if (r.ok) c.put(clave, r.clone()); return r; });
      red.catch(() => {});
      const guardada = await c.match(clave); if (!guardada) return red;
      return Promise.race([red.then(r => r.ok ? r : guardada, () => guardada), new Promise(ok => setTimeout(() => ok(guardada), 4000))]);
    })());
  } else if (/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.gstatic\.com|fonts\.googleapis\.com)$/.test(u.host)) {
    e.respondWith(caches.open(LIB).then(async c => await c.match(e.request) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  }
});
