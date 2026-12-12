// Pictures the AI already made, kept on this device so the same section is never paid
// for twice (also after closing the app). Keyed by what was asked and the exact section
// text, not by which AI made it. Falls back to memory only where storage is not allowed.

const DB = 'visual-learner-pictures';
const STORE = 'scenes';
const mem = new Map();
let dbp = null;

function open() {
  if (!dbp) {
    dbp = new Promise((resolve) => {
      // Some places (a sealed-off page) never answer: after 2.5 s, memory only.
      setTimeout(() => resolve(null), 2500);
      try {
        const req = indexedDB.open(DB, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }
  return dbp;
}

function tx(mode, fn) {
  return open().then((db) => new Promise((resolve) => {
    if (!db) return resolve(undefined);
    setTimeout(() => resolve(undefined), 2500);
    try {
      const t = db.transaction(STORE, mode);
      const r = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(r && r.result);
      t.onerror = t.onabort = () => resolve(undefined);
    } catch (e) { resolve(undefined); }
  }));
}

/** A short fingerprint of the request (SHA-256 where available). */
export async function cacheKey(request, text) {
  const s = (request.mode === 'exactly' ? 'exactly ' : 'up to ') + request.level + '\n' + text;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return 'f' + (h >>> 0).toString(16) + s.length;
  }
}

export async function getCached(key) {
  if (mem.has(key)) return mem.get(key);
  const v = await tx('readonly', (st) => st.get(key));
  if (v) mem.set(key, v);
  return v || null;
}

export async function putCached(key, scene) {
  mem.set(key, scene);
  await tx('readwrite', (st) => st.put(scene, key));
}

export async function clearCache() {
  mem.clear();
  await tx('readwrite', (st) => st.clear());
}
