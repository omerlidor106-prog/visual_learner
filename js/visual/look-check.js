// A closer look at a picture that was drawn in the page but may not be seen (the Claude copy,
// Dec 12: every size and see-through check passed, yet Omer saw an empty picture half).
// It looks at what is actually inside the picture (how many shapes, their colours, whether
// the 3D canvas has anything painted on it), at every element above the picture's middle
// (also those a tap goes through, which a normal check misses), and at the chain of boxes
// that hold the picture (any of them hidden, see-through, cut off or shifted). Only reads;
// the result goes into the troubleshooting report (js/app/diag.js). Used by stage.js.

const short = (n) => {
  if (!n || !n.tagName) return String(n);
  const c = n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
  return n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + c;
};
const seeThrough = (c) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);

/** Inside the picture: shapes and their colours, text, painted canvas pixels. */
function inside(root) {
  const out = [];
  const svgs = root.querySelectorAll('svg');
  svgs.forEach((svg, i) => {
    const shapes = svg.querySelectorAll('rect, circle, ellipse, line, path, polyline, polygon, text');
    const colours = new Map();
    let seen = 0;
    shapes.forEach((s) => {
      const cs = getComputedStyle(s);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return;
      seen++;
      for (const v of [cs.fill, cs.stroke]) if (v && v !== 'none') colours.set(v, (colours.get(v) || 0) + 1);
    });
    const r = svg.getBoundingClientRect();
    const vb = svg.getAttribute('viewBox') || 'none';
    let bb = 'none';
    try { const b = svg.getBBox(); bb = Math.round(b.x) + ',' + Math.round(b.y) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height); } catch (e) { bb = 'error'; }
    const top = [...colours.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, n]) => c + ' x' + n).join(', ');
    out.push('svg ' + (i + 1) + ': ' + Math.round(r.width) + 'x' + Math.round(r.height) + ', viewBox ' + vb + ', drawn area ' + bb +
      ', shapes ' + shapes.length + ' (' + seen + ' visible), colours: ' + (top || 'none'));
  });
  root.querySelectorAll('canvas').forEach((cv, i) => {
    let line = 'canvas ' + (i + 1) + ': ' + cv.width + 'x' + cv.height + ' pixels, on screen ' + Math.round(cv.getBoundingClientRect().width) + 'x' + Math.round(cv.getBoundingClientRect().height);
    try {
      const ctx = cv.getContext('2d');
      if (cv.width && cv.height && ctx) {
        const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let painted = 0, total = 0;
        const step = Math.max(4, Math.floor(d.length / 4 / 20000) * 4);
        for (let p = 3; p < d.length; p += step) { total++; if (d[p] > 20) painted++; }
        line += ', painted ' + Math.round((painted / Math.max(1, total)) * 100) + '%';
      }
    } catch (e) { line += ', could not read (' + e.message + ')'; }
    out.push(line);
  });
  const text = (root.textContent || '').replace(/\s+/g, ' ').trim();
  out.push('text inside: ' + (text ? text.length + ' characters' : 'none'));
  return out;
}

/** Everything painted over a point of the page that is not the picture itself or what holds it. */
function above(box, x, y) {
  const holders = new Set();
  for (let n = box; n; n = n.parentElement) holders.add(n);
  const found = [];
  for (const n of document.body.querySelectorAll('*')) {
    if (holders.has(n) || box.contains(n) || n.closest('script, style, link, .sheet')) continue; // the check window itself doesn't count
    const r = n.getBoundingClientRect();
    if (!r.width || !r.height || x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
    const cs = getComputedStyle(n);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    const painted = !seeThrough(cs.backgroundColor) || cs.backgroundImage !== 'none' || n.tagName === 'IFRAME' || n.tagName === 'IMG' || n.tagName === 'CANVAS';
    if (!painted) continue;
    // only what comes after the picture in the page or is raised above it can cover it
    const after = box.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING;
    if (!after && cs.position === 'static') continue;
    found.push(short(n) + ' (' + cs.position + ', z ' + cs.zIndex + ', taps ' + cs.pointerEvents + ', bg ' + cs.backgroundColor + ')');
    if (found.length >= 6) break;
  }
  return found;
}

/** The boxes that hold the picture, up to the page: anything that could hide it. */
function holders(box) {
  const out = [];
  for (let n = box; n && n !== document.documentElement; n = n.parentElement) {
    const cs = getComputedStyle(n);
    const odd = [];
    if (+cs.opacity < 1) odd.push('opacity ' + cs.opacity);
    if (cs.visibility !== 'visible') odd.push(cs.visibility);
    if (cs.transform !== 'none') odd.push('transform ' + cs.transform);
    if (cs.filter !== 'none') odd.push('filter ' + cs.filter);
    if (cs.clipPath && cs.clipPath !== 'none') odd.push('clip ' + cs.clipPath);
    if (cs.contentVisibility && cs.contentVisibility !== 'visible') odd.push('content-visibility ' + cs.contentVisibility);
    if (cs.mixBlendMode && cs.mixBlendMode !== 'normal') odd.push('blend ' + cs.mixBlendMode);
    if (odd.length) out.push(short(n) + ': ' + odd.join(', '));
  }
  return out.length ? out : ['nothing unusual'];
}

/**
 * @param {HTMLElement} box   the picture box (#framePage, with its shadow root)
 * @returns {string[]} lines for the report
 */
export function deepCheck(box) {
  const lines = [];
  try {
    const root = box.shadowRoot ? box.shadowRoot.getElementById('root') : null;
    const r = box.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const pane = document.getElementById('visualPane');
    const dark = matchMedia('(prefers-color-scheme: dark)').matches;
    lines.push('look: system dark ' + (dark ? 'yes' : 'no') + ', drawer theme ' + (window.VL && window.VL.theme) + ', drawer dark ' + (window.VL && window.VL.dark ? (window.VL.dark() ? 'yes' : 'no') : '?') +
      ', picture half background ' + (pane ? getComputedStyle(pane).backgroundColor : '?') + ', ink ' + (root ? getComputedStyle(root).color : '?'));
    if (root) lines.push(...inside(root));
    if (box.shadowRoot) {
      const top = box.shadowRoot.elementFromPoint ? box.shadowRoot.elementFromPoint(x, y) : null;
      lines.push('inside the picture, on top at the middle: ' + short(top));
    }
    const cover = above(box, x, y);
    lines.push('painted over the middle: ' + (cover.length ? cover.join('; ') : 'nothing'));
    lines.push('holders: ' + holders(box).join('; '));
  } catch (e) {
    lines.push('closer look failed: ' + e.message);
  }
  return lines;
}
