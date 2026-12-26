// Service worker: makes the site installable and usable offline.
// Bump VERSION whenever pages change so phones pick up the new files.
const VERSION = 'v14-2026-12-26';
const CACHE = `carriere-${VERSION}`;

const PAGES = [
  'index.html', 'dashboard.html', 'orientation.html', 'urgent.html', 'emplois.html', 'bourses.html',
  'masters.html', 'grants.html', 'ecoles.html', 'freelance.html', 'profil.html', 'competences.html',
  'objectifs.html', 'projets.html', 'plan4.html', 'plan.html', 'plateformes.html', 'certifications.html',
  'ressources.html', 'cv.html', 'prospection.html', 'devis.html', 'modeles.html'
];
const PRECACHE = [
  './', ...PAGES, 'dashboard.css', 'app.js', 'prospects.enc.json', 'manifest.webmanifest',
  'assets/profil.webp', 'assets/logo-willydev.png', 'assets/cv-photo.jpg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
  'assets/certificats/saylor-cs302-software-engineering.pdf',
  'https://unpkg.com/lucide@0.469.0/dist/umd/lucide.min.js'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('carriere-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pages and the encrypted list: network first so updates show up when online, cache when offline.
// Everything else (CSS, JS, icons, fonts): cache first, refreshed in the background.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isOwn = url.origin === self.location.origin;
  const isCdn = /^(unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
  if (!isOwn && !isCdn) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('.enc.json')) {
    event.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('dashboard.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      const fresh = fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => cached);
      return cached || fresh;
    })
  );
});
