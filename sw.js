// sw.js — AR Management
// Strategi "network-first": selalu ambil versi terbaru dari GitHub.
// Cache hanya dipakai kalau sedang offline. Cache versi lama dihapus otomatis,
// jadi setiap update index.html langsung tampil tanpa perlu bersihkan cache.
const CACHE = 'ar-dpm-v2';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // POST ke Apps Script tidak disentuh
  if (new URL(req.url).origin !== self.location.origin) return; // CDN, Google, dll. tidak disentuh
  e.respondWith((async () => {
    try {
      const fresh = await fetch(req, { cache: 'no-store' });
      if (fresh && fresh.ok) {
        const c = await caches.open(CACHE);
        c.put(req, fresh.clone());
      }
      return fresh;
    } catch (err) {
      const hit = await caches.match(req);
      if (hit) return hit;
      throw err;
    }
  })());
});
