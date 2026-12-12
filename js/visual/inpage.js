// Draws the pictures straight in the app's page, for places where the sealed-off picture
// frame can't start: inside the Claude copy the frame never answered, so the AI's pictures
// were made but never drawn (blank picture area, Dec 11). Here the same picture drawer
// (frame/host.js and the picture types in frame/plugins/) runs in the page itself, inside a
// "shadow" box so its look can't mix with the app's. The pictures are only data the drawer
// reads (no code from the AI runs), so this stays safe. Used by stage.js.
// The drawer's scripts are loaded by index.html itself (plain <script> tags, the safest way
// inside Claude); they are added here only when a page didn't load them. Every step is
// written to the troubleshooting log (js/app/diag.js).

import { log } from '../app/diag.js';

const BASE = new URL('../../frame/', import.meta.url);
let loading = null;

function addScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('could not load ' + src.split('/').slice(-2).join('/')));
    document.head.appendChild(s);
  });
}

/** The drawer's scripts, in the order frame.html lists them (without its own frame.js). */
function loadDrawer() {
  if (window.VL && window.VL.host) { log('drawer', 'scripts already loaded by the page'); return Promise.resolve(); }
  if (!loading) {
    loading = (async () => {
      log('drawer', 'loading the scripts one by one');
      const list = ['kit.js', 'plugins/diagram.js', 'plugins/graph.js', 'plugins/scene3d.js', 'plugins/cards.js', 'plugins/formula.js', 'plugins/pair.js', 'host.js'];
      if (!window.katex) await addScript(new URL('../vendor/katex/katex.min.js', BASE).href).catch(() => {});
      for (const f of list) await addScript(new URL(f, BASE).href);
      if (!window.VL || !window.VL.host) throw new Error('picture drawer missing');
    })();
    loading.catch(() => { loading = null; });
  }
  return loading;
}

/** frame.css made to work inside a shadow box: the page-wide rules become the box's own. */
async function drawerCss() {
  try {
    const r = await fetch(new URL('frame.css', BASE));
    if (!r.ok) throw new Error(String(r.status));
    const css = await r.text();
    log('drawer', 'look rules read (' + css.length + ' characters)');
    return { text: css.replace(/:root\s*\{/, ':host {').replace(/html,\s*body\s*\{/, ':host {') + '\n:host { display: block; position: relative; }\n#root { position: absolute; inset: 0; height: auto; }' };
  } catch (e) {
    log('drawer', 'look rules could not be read (' + e.message + '), using a link');
    return { link: new URL('frame.css', BASE).href }; // older look rules only; still draws
  }
}

/**
 * Make a picture box at the end of `place` and start a drawer in it.
 * @param {HTMLElement} place  where the box goes (appended)
 * @param {(m: object) => void} post  receives "shown" / "failed" like the frame sends
 * @returns {Promise<{ box: HTMLElement, send: (m: object) => void }>}
 */
export async function drawerIn(place, post) {
  const [, css] = await Promise.all([loadDrawer(), drawerCss()]);
  const box = document.createElement('div');
  box.className = 'frame-page';
  const sr = box.attachShadow({ mode: 'open' });
  const kx = document.createElement('link');
  kx.rel = 'stylesheet';
  kx.href = new URL('../vendor/katex/katex.min.css', BASE).href;
  sr.appendChild(kx);
  if (css.text) {
    // A sheet given straight to the box; a <style> inside it only where that isn't supported.
    let done = false;
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css.text);
      sr.adoptedStyleSheets = [sheet];
      done = true;
    } catch (e) { log('drawer', 'adopted look rules failed: ' + e.message); }
    if (!done) { const st = document.createElement('style'); st.textContent = css.text; sr.appendChild(st); }
  } else { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = css.link; sr.appendChild(l); }
  const root = document.createElement('div');
  root.id = 'root';
  sr.appendChild(root);
  place.append(box);
  const host = window.VL.host(root, (m) => post(m), { schemeEl: box });
  return { box, host, send: (m) => { try { host.receive(m); } catch (err) { host.fail(err); } } };
}

/**
 * Put a picture area in place of `frame` and start the drawer in it. The box sits inside a
 * holder of its own and fills it edge to edge (the same way as the test picture in the
 * "check pictures" window, which drew fine inside Claude when the main picture didn't).
 * @param {HTMLElement} frame  the iframe it replaces (hidden, kept for its place)
 * @param {(m: object) => void} post  receives "shown" / "failed" like the frame sends
 * @returns {Promise<{ send: (m: object) => void, host: object }>}
 */
export async function startInPage(frame, post) {
  const slot = document.createElement('div');
  slot.className = 'pic-slot';
  slot.id = 'picSlot';
  frame.hidden = true;
  frame.after(slot);
  // Start the drawer only once its place is on screen with a size, the way the test picture in
  // the "check pictures" window starts (it drew inside Claude; the main picture, started at
  // 0x0 behind the start screen, didn't - Dec 12).
  await hasSize(slot);
  const { box, host, send } = await drawerIn(slot, post);
  box.id = 'framePage';
  const r = box.getBoundingClientRect();
  log('drawer', 'started in the page, picture box ' + Math.round(r.width) + 'x' + Math.round(r.height));
  // A picture that breaks later (while moving) still reports itself.
  addEventListener('error', (e) => { if (e.filename && e.filename.includes('/frame/')) host.fail(e.error || e.message); });
  return { send, host };
}

/** Resolves once `el` takes up room on the screen. */
function hasSize(el) {
  const ok = () => { const r = el.getBoundingClientRect(); return r.width >= 20 && r.height >= 20; };
  if (ok()) return Promise.resolve();
  log('drawer', 'waiting for the picture half to be on screen before starting');
  return new Promise((resolve) => {
    let ro = null, timer = 0;
    const check = () => { if (!ok()) return; if (ro) ro.disconnect(); clearInterval(timer); resolve(); };
    if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(check); ro.observe(el); }
    timer = setInterval(check, 500); // a back-up, in case size changes aren't reported
  });
}
