// Offline cache for the app shell. deploy.sh stamps VERSION; a new value makes iOS install fresh files.
const VERSION = '20261216-0923';
const CACHE = 'ika-deutsch-' + VERSION;
const ASSETS = [
  './', 'index.html', 'manifest.json', 'css/app.css',
  'js/app.js', 'js/session.js', 'js/store.js', 'js/sync.js', 'js/game.js', 'js/version.js',
  'js/drill.js', 'js/cards.js', 'js/speak.js', 'js/content/themen.js', 'js/reading.js', 'js/aloud.js', 'js/syn.js', 'js/esel.js', 'js/content/esel.js', 'js/content/synonyme.js', 'js/content/texte.js', 'js/content/texte/psychologie.js', 'js/content/texte/marketing.js', 'js/content/texte/ki.js', 'js/content/texte/philosophie.js', 'js/content/texte/gesetze.js', 'js/content/lang/teil1.js', 'js/content/lang/teil2.js', 'js/content/w1.js', 'js/content/w2.js', 'js/content/w3.js', 'js/content/w4.js', 'js/content/w5.js', 'js/content/w6.js', 'js/content/wissen.js',
  'fonts/archivo-latin.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => {
  // cache: 'reload' skips the HTTP cache so a new version never stores stale files.
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('ika-deutsch-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Only app-shell files come from the cache; everything else (test page, APIs) goes to the network.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const scope = new URL(self.registration.scope);
  const rel = url.pathname.slice(scope.pathname.length) || './';
  if (!ASSETS.includes(rel)) return;
  e.respondWith(caches.match(rel === './' ? './' : rel, { ignoreSearch: true })
    .then(hit => hit || fetch(e.request)));
});

// Daily reminder (GitHub job "Erinnerung" in IKA-Deutsch-Daten sends it). iOS requires every push
// to show a notification, so there is always a fallback text.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Zeit für Deutsch', {
    body: d.body || 'Eine Runde, und der Tag zählt.',
    icon: 'icons/icon-192.png',
    data: { url: d.url || './' },
  }));
});

// Tapping the notification opens the home-screen app, or brings it to the front if it is open.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus() : self.clients.openWindow(url);
  }));
});
