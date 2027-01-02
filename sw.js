// Macht das Spiel ohne Internet spielbar: erst das Netz, sonst der gemerkte Stand.
const C = 'flossenreich-2', F = ['./', 'css/style.css', 'fonts/fredoka.woff2', 'icon.png', 'manifest.webmanifest', ...['data', 'save', 'art', 'audio', 'net', 'world', 'city', 'ui', 'main'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))); });
