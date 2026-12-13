// Keeps the screen on while the pictures are being made (Omer, Dec 13: on his phone the
// build stopped halfway; the screen most likely went off while he waited, and a phone cuts a
// hidden page's connections). Uses the browser's screen wake lock where it exists; the
// browser drops the lock when the page is hidden, so it is taken again when the page shows.
// Several users can ask at once (the builder, the reading): the lock stays while any holds it.

const holders = new Set();
let lock = null;

async function take() {
  if (lock || !holders.size || typeof document === 'undefined' || document.hidden || !('wakeLock' in navigator)) return;
  try {
    lock = await navigator.wakeLock.request('screen');
    lock.addEventListener('release', () => { lock = null; });
    if (!holders.size) drop();
  } catch { lock = null; } // not allowed here (no user gesture yet, battery saver): nothing to do
}

function drop() {
  const l = lock;
  lock = null;
  if (l) l.release().catch(() => {});
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) take(); });

/** Keep the screen on for `who` (any string) until release(who). */
export function keepAwake(who) {
  holders.add(who);
  take();
}

export function release(who) {
  holders.delete(who);
  if (!holders.size) drop();
}
