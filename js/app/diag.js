// The troubleshooting log: a short, time-stamped list of what happened on the way to a
// picture (which way the picture drawer started, every picture sent and drawn, every AI
// request and its answer or error, storage that was refused, any script error). Inside the
// Claude copy nothing can be checked from outside, so the log is shown in the app
// (js/app/diag-sheet.js) and Omer can copy it and send it. It holds no text of the lesson
// and no keys: only steps, sizes and error messages.

const lines = [];
const t0 = Date.now();
const listeners = new Set();

const stamp = () => ((Date.now() - t0) / 1000).toFixed(1).padStart(6) + 's';

/** Add one line, e.g. log('stage', 'drawer ready (page)'). */
export function log(area, msg) {
  lines.push(stamp() + '  ' + area + ': ' + String(msg).slice(0, 400));
  if (lines.length > 400) lines.splice(0, lines.length - 400);
  for (const f of listeners) { try { f(); } catch (e) { /* a closed sheet */ } }
}

export const onLog = (f) => { listeners.add(f); return () => listeners.delete(f); };

const errText = (e) => (e && (e.stack || e.message)) || String(e);

addEventListener('error', (e) => {
  if (e.target && e.target !== window && (e.target.src || e.target.href)) log('error', 'could not load ' + (e.target.src || e.target.href).split('/').slice(-2).join('/'));
  else log('error', (e.message || '') + (e.filename ? ' @ ' + e.filename.split('/').slice(-2).join('/') + ':' + e.lineno : ''));
}, true);
addEventListener('unhandledrejection', (e) => log('error', 'unhandled: ' + errText(e.reason)));

// How many screen updates the page gets per second (about 60 when all is well). If this is
// near 0 while the page is on screen, pictures that fade in or move can stay invisible.
let ticks = 0;
let rate = 'not measured yet';
const count = () => { ticks++; requestAnimationFrame(count); };
requestAnimationFrame(count);
setInterval(() => { rate = Math.round(ticks / 5) + ' per second (' + document.visibilityState + ')'; ticks = 0; }, 5000);

function storage() {
  const out = [];
  try { localStorage.setItem('vl-probe', '1'); localStorage.removeItem('vl-probe'); out.push('localStorage ok'); }
  catch (e) { out.push('localStorage blocked'); }
  try { out.push(typeof indexedDB === 'undefined' || !indexedDB ? 'indexedDB missing' : 'indexedDB present'); }
  catch (e) { out.push('indexedDB blocked'); }
  return out.join(', ');
}

const box = (el) => {
  if (!el) return 'none';
  const r = el.getBoundingClientRect();
  return Math.round(r.width) + 'x' + Math.round(r.height) + (el.hidden ? ' (hidden)' : '');
};

/**
 * The whole report: what this page runs in, then the log.
 * @param {() => object} [more]  extra facts from the app (mode, settings, problems)
 */
export function report(more) {
  let framed = true;
  try { framed = window.top !== window; } catch (e) { /* another site's frame */ }
  const facts = {
    when: new Date().toISOString(),
    page: location.host + location.pathname,
    framed: framed ? 'yes' : 'no',
    claude: window.claude ? 'window.claude present' + (window.claude.use ? ' (use)' : '') : 'no window.claude',
    storage: storage(),
    browser: navigator.userAgent,
    window: innerWidth + 'x' + innerHeight,
    screenUpdates: rate,
    visualPane: box(document.getElementById('visualPane')),
    pictureBox: box(document.getElementById('framePage') || document.getElementById('frame')),
  };
  const page = document.getElementById('framePage');
  if (page && page.shadowRoot) {
    const root = page.shadowRoot.getElementById('root');
    facts.drawn = root ? root.childElementCount + ' element(s), ' + (root.querySelector('svg, canvas') ? 'has drawing' : 'no drawing') : 'no root';
  }
  if (window.__lastPictureCheck) facts.lastCheck = window.__lastPictureCheck();
  if (page && page.shadowRoot && window.__deepCheck) facts.closerLookNow = '\n  ' + window.__deepCheck(page).join('\n  ');
  try { Object.assign(facts, more ? more() : {}); } catch (e) { facts.more = 'failed: ' + e.message; }
  const head = Object.entries(facts).map(([k, v]) => k + ': ' + v).join('\n');
  return 'Visual Learner check\n' + head + '\n---\n' + (lines.join('\n') || '(nothing logged yet)');
}
