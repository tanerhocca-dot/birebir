// BireBir · çevrimdışı önbellek
// Anında açılış: sayfa ve uygulama dosyaları önce önbellekten verilir, aynı anda internetten tazelenir.
// Sayfanın yeni bir sürümü indiyse açık sekmelere 'bb-update' iletisi gider; sayfa "Yeni sürüm hazır · Yenile" der.
// Önbellekte yoksa (ilk açılış) doğrudan internetten alınır.
const V = 'bb-v23';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/birebir-192.png', 'icons/birebir-512.png', 'icons/birebir-apple.png', 'icons/birebir-maskable.png'];
const CDN = /^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com)$/;
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Başlıklar (etag, boyut) aynı sayfada değişebildiği için içerik karşılaştırılır.
async function farkli(a, b) { const x = new Uint8Array(await a.arrayBuffer()), y = new Uint8Array(await b.arrayBuffer()); if (x.length !== y.length) return true; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return true; return false; }
function notify(key) { self.clients.matchAll({ type: 'window' }).then(L => L.forEach(c => c.postMessage({ t: 'bb-update', k: key }))); }
/* önce önbellek, arkada tazele (stale-while-revalidate) */
function swr(e, req, key, nav) {
  const k = key || req;
  const net = fetch(req, { cache: 'no-cache' }).then(res => {
    if (res && res.ok && res.type === 'basic') {
      const cp = res.clone(), cp2 = nav ? res.clone() : null;
      e.waitUntil(caches.open(V).then(c => c.match(k, { ignoreSearch: !!nav }).then(old => c.put(k, cp).then(() => nav && old ? farkli(old, cp2) : false).then(f => { if (f) notify(String(key || '')); }))));
    }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  return caches.match(k, { ignoreSearch: !!nav }).then(hit => hit || net.catch(() => caches.match(nav ? (key === 'birebir.html' ? 'birebir.html' : 'index.html') : k)));
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  if (r.mode !== 'navigate' && (r.cache === 'no-store' || r.cache === 'reload')) return; // sürüm denetimi doğrudan internete gider
  const u = new URL(r.url);
  if (r.mode === 'navigate' && /\/(anket|gizlilik)\.html$/.test(u.pathname)) return; // bağımsız sayfalar uygulamaya yönlendirilmez
  if (r.mode === 'navigate') { e.respondWith(swr(e, r, /\/kaynak(\/|\/index\.html)?$/.test(u.pathname) ? 'kaynak/index.html' : /birebir(\.html)?\/?$/.test(u.pathname) ? 'birebir.html' : 'index.html', true)); return; }
  if (u.origin === location.origin) { e.respondWith(swr(e, r)); return; }
  if (CDN.test(u.hostname)) {
    // kütüphaneler ve yazı tipleri değişmez: önce önbellek
    e.respondWith(caches.open(V).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }))));
  }
});

// ---- bildirimler (Web Push) ----
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Sınıf Pusulası', body: e.data ? e.data.text() : '' }; }
  const t = d.title || 'Sınıf Pusulası';
  e.waitUntil(self.registration.showNotification(t, {
    body: d.body || '', icon: d.icon || 'icons/birebir-192.png', badge: 'icons/birebir-192.png',
    tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const same = L.find(c => c.url.split('#')[0].split('?')[0] === url.split('#')[0].split('?')[0]);
    if (same) return same.focus();
    const any = L.find(c => c.url.startsWith(self.registration.scope));
    if (any && any.navigate) return any.navigate(url).then(c => c && c.focus());
    return self.clients.openWindow(url);
  }));
});
