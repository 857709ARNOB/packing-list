/* অফলাইন: পেজ + লাইব্রেরি ব্রাউজারে জমা থাকে; নেট থাকলে সবসময় নতুনটা আনে */
const CACHE = 'pl-cache-v1';
const SHELL = ['./', './index.html', './apps.json', './gas-shim.js', './manifest.webmanifest', './icon.svg', './jj/', './jj/index.html'];
const CDN = [
  'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
  'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js',
  'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(u => c.add(u)).concat(CDN.map(u => fetch(u, { mode: 'cors' }).then(r => r.ok && c.put(u, r)))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/script\.google(usercontent)?\.com$/.test(url.hostname)) return;
  const isPage = req.mode === 'navigate' || (url.origin === location.origin && /(\/|\.html|\.js|\.webmanifest)$/.test(url.pathname));
  if (isPage) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(url.origin + url.pathname, cp)); } return r; })
      .catch(() => caches.match(url.origin + url.pathname).then(r => r || caches.match(req, { ignoreSearch: true })).then(r => r || caches.match(url.origin + url.pathname + 'index.html'))));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: false }).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; })));
});
