/* Bear Jump: Service Worker. Seite zuerst aus dem Netz (damit Updates sofort ankommen), sonst aus dem Speicher; feste Dateien aus dem Speicher. */
const VERSION = '8a5ec8bb33';
const CACHE = 'bearjump-' + VERSION;
const FILES = ["./", "datenschutz.html", "fonts/lilita-one-latin-400-normal.woff2", "fonts/nunito-latin-wght-normal.woff2", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-32.png", "icons/icon-512.png", "icons/maskable-512.png", "manifest.webmanifest", "peerjs.min.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bearjump-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate'){
    e.respondWith(fetch(req).then(r => { if (r.ok && url.pathname.replace(/index\.html$/, '').endsWith('/')){ const cp = r.clone(); caches.open(CACHE).then(c => c.put('./', cp)); } return r; }).catch(() => caches.match(req, {ignoreSearch:true}).then(r => r || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
