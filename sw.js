// Lets the site be installed as an app and open without internet.
// Network first: every visit with a connection gets the newest files (so nothing here
// needs a list of files or a version number), and each file fetched is kept as a copy
// for the next visit without a connection. Only this site's own files are kept.
// Files are always checked with the site (no-cache), so right after an update the browser
// never mixes new files with older ones it kept for a few minutes (seen Dec 11).

const CACHE = 'visual-learner';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'index.html'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    (req.mode === 'navigate' ? fetch(req) : fetch(req, { cache: 'no-cache' }))
      .then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' })
        .then((hit) => hit || (req.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
