/* Sanni service worker: app shell offline, network first so updates arrive. */
const C = 'sanni-v15';
const SHELL = ['./', 'index.html', 'img/av4.jpg', 'img/av5.jpg', 'img/av6.jpg', 'img/av7.jpg', 'img/av0-big.jpg', 'img/logo.webp', 'img/load-bg.jpg', 'img/menu-bg.jpg', 'img/av0.jpg', 'img/av1.jpg', 'img/av2.jpg', 'img/av3.jpg', ...['square', 'fire', 'path', 'storm', 'shrine', 'fog'].map(e => 'img/env-' + e + '.jpg'), 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', ...['maru', 'amukku', 'gulma', 'kana', 'kora', 'golu', 'bihiri', 'vatha', 'pith', 'sem', 'gini', 'naga', 'deva', 'butha', 'abutha', 'pissu', 'jala', 'vedi'].flatMap(d => ['img/' + d + '-face.jpg', 'img/' + d + '-body.jpg'])];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === location.origin;
  e.respondWith((same ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (r.ok && (new URL(e.request.url).origin === location.origin || /unpkg|gstatic|googleapis/.test(e.request.url))) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request)));
});
