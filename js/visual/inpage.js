// Draws the pictures straight in the app's page, for places where the sealed-off picture
// frame can't start: inside the Claude copy the frame never answered, so the AI's pictures
// were made but never drawn (blank picture area, Dec 11). Here the same picture drawer
// (frame/host.js and the picture types in frame/plugins/) runs in the page itself, inside a
// "shadow" box so its look can't mix with the app's. The pictures are only data the drawer
// reads (no code from the AI runs), so this stays safe. Used by stage.js.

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
  if (!loading) {
    loading = (async () => {
      const list = ['kit.js', 'plugins/diagram.js', 'plugins/graph.js', 'plugins/scene3d.js', 'plugins/cards.js', 'plugins/formula.js', 'host.js'];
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
    return { text: css.replace(/:root\s*\{/, ':host {').replace(/html,\s*body\s*\{/, ':host {') + '\n:host { display: block; position: relative; }' };
  } catch (e) {
    return { link: new URL('frame.css', BASE).href }; // older look rules only; still draws
  }
}

/**
 * Put a picture area in place of `frame` and start the drawer in it.
 * @param {HTMLElement} frame  the iframe it replaces (hidden, kept for its place)
 * @param {(m: object) => void} post  receives "shown" / "failed" like the frame sends
 * @returns {Promise<(m: object) => void>} send: hands the drawer a message
 */
export async function startInPage(frame, post) {
  const [, css] = await Promise.all([loadDrawer(), drawerCss()]);
  const box = document.createElement('div');
  box.id = 'framePage';
  box.className = 'frame-page';
  const sr = box.attachShadow({ mode: 'open' });
  const kx = document.createElement('link');
  kx.rel = 'stylesheet';
  kx.href = new URL('../vendor/katex/katex.min.css', BASE).href;
  sr.appendChild(kx);
  if (css.text) { const st = document.createElement('style'); st.textContent = css.text; sr.appendChild(st); }
  else { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = css.link; sr.appendChild(l); }
  const root = document.createElement('div');
  root.id = 'root';
  sr.appendChild(root);
  frame.hidden = true;
  frame.after(box);
  const host = window.VL.host(root, (m) => post(m), { schemeEl: box });
  // A picture that breaks later (while moving) still reports itself.
  addEventListener('error', (e) => { if (e.filename && e.filename.includes('/frame/')) host.fail(e.error || e.message); });
  return (m) => { try { host.receive(m); } catch (err) { host.fail(err); } };
}
