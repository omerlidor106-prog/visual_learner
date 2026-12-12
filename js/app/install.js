// Makes the site an app that can be installed (an icon on the phone or computer, opens in
// its own window, works offline for texts already opened): registers the offline helper
// (sw.js), and gives Settings an "Install as an app" row (installRows). Where the browser
// offers installing (Chrome, Edge), the button opens its own install window; elsewhere
// (iPhone, or when the browser hasn't offered it yet) the row says how to do it by hand.
// Only on the real site (GitHub Pages or a local server), never inside another site's frame.

import { el } from '../reader/ui/sheet.js';
import { t } from '../reader/i18n/i18n.js';

let offer = null; // the browser's install offer, kept until used
let installed = false;

const own = () => {
  let framed = true;
  try { framed = window.top !== window; } catch (e) { /* a frame from another site */ }
  return !framed && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
};
const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

export function initInstall() {
  if (!own() || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(() => { /* works without it, just not offline */ });
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; });
  window.addEventListener('appinstalled', () => { installed = true; offer = null; });
}

/** The Settings rows: a button when the browser offers installing, else how to do it by hand. */
export function installRows() {
  if (!own()) return [];
  if (installed || standalone()) return [el('h3', { class: 'label', text: t('installTitle') }), el('p', { class: 'ai-note', text: t('installDone') })];
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const out = el('p', { class: 'ai-note', role: 'status' });
  const rows = [el('h3', { class: 'label', text: t('installTitle') })];
  if (offer) {
    rows.push(el('div', { class: 'row' }, el('button', { class: 'btn primary', text: t('installBtn'), onclick: async (e) => {
      if (!offer) return;
      const btn = e.currentTarget;
      offer.prompt();
      try { const r = await offer.userChoice; if (r && r.outcome === 'accepted') { btn.hidden = true; out.textContent = t('installDone'); } } catch (err) { /* closed */ }
      offer = null;
    } }), out));
  } else {
    rows.push(el('p', { class: 'ai-note', text: t(ios ? 'installIos' : 'installHand') }));
  }
  return rows;
}
