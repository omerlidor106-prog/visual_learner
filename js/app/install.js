// Makes the site an app that can be installed: registers the offline helper (sw.js).
// Installing is set aside for now (Omer, Dec 12), so the start screen has no install
// button; Chrome's own menu (Install app) still works. With a button given, it shows
// when the browser offers installing.
// Only on the real site (GitHub Pages or a local server), never inside a Claude page
// or another frame, where installing isn't possible.

/** @param {{ button?: HTMLButtonElement }} [o] */
export function initInstall({ button } = {}) {
  let framed = true;
  try { framed = window.top !== window; } catch (e) { /* a frame from another site */ }
  const own = !framed && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
  if (!own || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(() => { /* works without it, just not offline */ });
  if (!button) return;

  let offer = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    offer = e;
    button.hidden = false;
  });
  button.addEventListener('click', async () => {
    if (!offer) return;
    offer.prompt();
    try { await offer.userChoice; } catch (e) { /* closed */ }
    offer = null;
    button.hidden = true;
  });
  window.addEventListener('appinstalled', () => { button.hidden = true; });
}
