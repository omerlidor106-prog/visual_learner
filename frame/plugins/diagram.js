// Picture type "diagram": a flat (2D) drawing made of simple shapes, described as a list.
// When the next step changes a shape (same id), it moves or grows smoothly instead of
// jumping; new shapes fade in and removed ones fade out. Also used by graph.js.
//
// visual = { kind: 'diagram', view: [width, height], items: [
//   { id, shape: 'rect',    x, y, w, h, r?,            fill?, stroke?, sw?, opacity? }
//   { id, shape: 'circle',  x, y, r }
//   { id, shape: 'line' | 'arrow', x1, y1, x2, y2, head? }
//   { id, shape: 'polygon', points: [[x, y], ...] }      { id, shape: 'path', d }
//   { id, shape: 'text',    x, y, text, size?, weight?, anchor?: 'middle' | 'start' (left edge at x) | 'end' (right edge at x), color? }
//   { id, shape: 'tex',     x, y, w, h, tex, size? }     (a formula centred in its box; x, y = the box's top-left
//                                                         corner, like rect: Gemini always writes it so, Omer Dec 19;
//                                                         anchor: 'middle' = x, y is the centre)
//   { id, shape: 'icon',    x, y, name, size? }          (an illustration from the icon library,
//                                                          frame/icon-kit.js, centred on x, y; Dec 13)
//   common extras: dash: true, flow: true (moving dashes: something travels along it; a number
//                  is the speed, 1 normal, 0 still: a slider "=I" stops the current at 0),
//                  dots: true (round dots instead of dashes, with flow: charges moving along a wire),
//                  glow: true (lit up), blink: true,
//                  along: [[x, y], ...] + dur? (seconds, default 3): the shape keeps
//                  travelling through these points (its x, y is where the trip is measured
//                  from), back to the start and again ] }
// Level 1 ("still") pictures show no movement at all. Level 4 pictures can be zoomed and
// dragged (zoom), and change instantly while a slider moves (update(v, { instant })).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const NUM = ['x', 'y', 'w', 'h', 'r', 'x1', 'y1', 'x2', 'y2', 'opacity', 'size', 'sw', 'points', 'head'];
  const TAG = { rect: 'rect', circle: 'circle', line: 'line', arrow: 'g', polygon: 'polygon', path: 'path', text: 'text', tex: 'foreignObject', icon: 'g' };

  const svgEl = (tag) => document.createElementNS(NS, tag);
  const set = (n, attrs) => { for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]); };

  // Where a formula's box is: x, y its top-left corner (like rect), or its centre with anchor 'middle'.
  function texBox(it) {
    const size = +it.size || 18;
    const w = +it.w > 0 ? +it.w : Math.max(50, String(it.tex || '').length * size * 0.55 + 20);
    const h = +it.h > 0 ? +it.h : size * 2.3;
    const mid = it.anchor === 'middle' || it.center === true;
    return { x: (+it.x || 0) - (mid ? w / 2 : 0), y: (+it.y || 0) - (mid ? h / 2 : 0), w, h };
  }

  function paint(node, it) {
    // colours written as is (not by name) are turned round on a dark page when they would vanish (VL.adapt)
    const fill = it.fill == null ? (it.shape === 'text' ? VL.adapt(it.color || 'ink', 'ink') : 'none') : VL.adapt(it.fill, it.shape === 'text' ? 'ink' : 'fill');
    const stroke = it.stroke == null ? (['line', 'arrow', 'path'].includes(it.shape) ? VL.adapt(it.color || 'ink', 'ink') : 'none') : VL.adapt(it.stroke, 'ink');
    const sw = it.sw != null ? it.sw : 2;
    node.setAttribute('opacity', it.opacity == null ? 1 : it.opacity);
    node.classList.toggle('glow', !!it.glow);
    node.classList.toggle('blink', !!it.blink);
    switch (it.shape) {
      case 'rect': set(node, { x: it.x, y: it.y, width: Math.max(0, it.w), height: Math.max(0, it.h), rx: it.r || 0, fill, stroke, 'stroke-width': sw }); break;
      case 'circle': set(node, { cx: it.x, cy: it.y, r: Math.max(0, it.r), fill, stroke, 'stroke-width': sw }); break;
      case 'line': set(node, { x1: it.x1, y1: it.y1, x2: it.x2, y2: it.y2, stroke, 'stroke-width': sw, 'stroke-linecap': 'round' }); dashes(node, it); break;
      case 'polygon': set(node, { points: (it.points || []).map((p) => p.join(',')).join(' '), fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }); break;
      case 'path': set(node, { d: it.d, fill, stroke, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); dashes(node, it); break;
      case 'arrow': arrow(node, it, stroke, sw); break;
      case 'text': {
        // 'start' always means "the text's left edge is at x" (and 'end' its right edge),
        // also for Hebrew, where SVG would otherwise flip them.
        const rtl = VL.isHeb(it.text);
        const flip = { start: 'end', end: 'start' };
        const anchor = it.anchor || 'middle';
        set(node, { x: it.x, y: it.y, fill, 'font-size': it.size || 16, 'font-weight': it.weight || 500, 'text-anchor': rtl ? (flip[anchor] || anchor) : anchor, 'dominant-baseline': 'middle' });
        node.setAttribute('direction', rtl ? 'rtl' : 'ltr');
        if (node.textContent !== String(it.text)) node.textContent = it.text;
        break;
      }
      case 'icon': {
        const sz = Math.max(4, +it.size || +it.w || 40);
        set(node, { transform: `translate(${it.x - sz / 2},${it.y - sz / 2}) scale(${sz / 32})`, opacity: it.opacity });
        const name = VL.icons ? VL.icons.nameOf(it.name || it.icon) : '';
        if (node.getAttribute('data-name') !== name) {
          node.textContent = '';
          node.setAttribute('data-name', name);
          if (name) VL.icons.into(node, name, [0, 0, 32]);
        }
        break;
      }
      case 'tex': {
        const b = texBox(it);
        set(node, { x: b.x, y: b.y, width: b.w, height: b.h });
        let box = node.firstChild;
        if (!box) { box = document.createElement('div'); box.className = 'vl-tex'; node.appendChild(box); }
        box.style.fontSize = (it.size || 18) + 'px';
        box.style.color = it.color || it.fill ? VL.adapt(it.color || it.fill, 'ink') : '';
        if (box.dataset.tex !== it.tex) { box.dataset.tex = it.tex; VL.tex(box, it.tex, false); }
        break;
      }
    }
  }

  function dashes(node, it) {
    // flow: true, or a number = how fast (1 normal, 0 standing still: a slider "=I" stops the current at 0)
    const sp = typeof it.flow === 'number' ? Math.max(0, it.flow) : it.flow ? 1 : null;
    node.classList.toggle('flow', sp != null && sp > 0.001);
    node.style.animationDuration = sp > 0.001 ? (1 / Math.min(sp, 8)).toFixed(3) + 's' : '';
    if (sp != null && sp <= 0.001) node.setAttribute('stroke-dasharray', '7 9');
    else if (it.dash && sp == null) node.setAttribute('stroke-dasharray', '6 6');
    else node.removeAttribute('stroke-dasharray');
    // dots: true = round dots instead of dashes (charges moving along a wire, circuit.js)
    node.style.strokeDasharray = it.dots ? '0.01 16' : '';
    node.style.strokeLinecap = it.dots ? 'round' : '';
  }

  function arrow(g, it, stroke, sw) {
    if (!g.firstChild) { g.appendChild(svgEl('line')); g.appendChild(svgEl('polygon')); }
    const [line, head] = g.childNodes;
    const dx = it.x2 - it.x1, dy = it.y2 - it.y1;
    const len = Math.hypot(dx, dy) || 1;
    const hl = Math.min(it.head || 10, len * 0.6);
    const ux = dx / len, uy = dy / len;
    const bx = it.x2 - ux * hl, by = it.y2 - uy * hl;
    set(line, { x1: it.x1, y1: it.y1, x2: bx, y2: by, stroke, 'stroke-width': sw, 'stroke-linecap': 'round' });
    dashes(line, it);
    const w = hl * 0.55;
    set(head, { points: `${it.x2},${it.y2} ${bx - uy * w},${by + ux * w} ${bx + uy * w},${by - ux * w}`, fill: stroke });
  }

  function create(svg, it) {
    const node = svgEl(TAG[it.shape] || 'g');
    svg.appendChild(node);
    return node;
  }

  // Where a travelling shape is `sec` seconds into its trip (an offset from its own x, y).
  function travel(it, sec) {
    const pts = it.along;
    const origin = it.x != null && it.y != null ? [it.x, it.y] : pts[0];
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(L); total += L; }
    if (!total) return [pts[0][0] - origin[0], pts[0][1] - origin[1]];
    let d = ((sec / (it.dur > 0 ? it.dur : 3)) % 1) * total;
    let k = 0;
    while (k < segs.length - 1 && d > segs[k]) { d -= segs[k]; k++; }
    const u = segs[k] ? d / segs[k] : 0;
    return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u - origin[0], pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u - origin[1]];
  }
  const moving = (it) => Array.isArray(it.along) && it.along.length >= 2 && it.along.every((p) => Array.isArray(p) && p.length >= 2);

  // Omer, Dec 19: hiding the text should hide only the texts that name a part of the drawing (with an
  // arrow or a line, or standing beside a shape), never the board's own text: a heading, a calculation,
  // the text inside a card. The AI may say so itself with role: 'label' / 'board'.
  function isLabel(t, items, W, H) {
    if (t.role === 'label' || t.label === true) return true;
    if (t.role === 'board' || t.keep) return false;
    const x = +t.x, y = +t.y, text = String(t.text || '');
    if ((+t.size || 16) >= 18) return false;
    if (/=/.test(text) && /\d/.test(text)) return false;
    if (/^(bold|[6-9]00)$/.test(String(t.weight || '')) && y < 0.14 * H) return false;
    for (const r of items) {
      if (r.shape !== 'rect' || !(+r.w > 0 && +r.h > 0)) continue;
      if (+r.w * +r.h > 0.6 * W * H) continue; // a background, not a card
      if (x >= +r.x - 4 && x <= +r.x + +r.w + 4 && y >= +r.y - 4 && y <= +r.y + +r.h + 4) return false;
    }
    return true;
  }

  // The area the shapes really use: an AI sometimes puts them outside its own view, so the
  // picture grows to show them all (with a small margin) instead of cutting them off.
  function extent(items, w, h) {
    let x0 = 0, y0 = 0, x1 = w, y1 = h;
    const add = (x, y) => { if (Number.isFinite(x) && Number.isFinite(y)) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } };
    for (const it of items || []) {
      if (!it || !TAG[it.shape]) continue;
      const r = +it.r || 0;
      if (it.shape === 'rect') { add(+it.x, +it.y); add(+it.x + (+it.w || 0), +it.y + (+it.h || 0)); }
      else if (it.shape === 'circle') { add(+it.x - r, +it.y - r); add(+it.x + r, +it.y + r); }
      else if (it.shape === 'line' || it.shape === 'arrow') { add(+it.x1, +it.y1); add(+it.x2, +it.y2); }
      else if (it.shape === 'polygon') for (const p of it.points || []) if (Array.isArray(p)) add(+p[0], +p[1]);
      else if (it.shape === 'tex') { const b = texBox(it); add(b.x, b.y); add(b.x + b.w, b.y + b.h); }
      else if (it.shape === 'text') add(+it.x, +it.y);
      else if (it.shape === 'icon') { const z = (+it.size || +it.w || 40) / 2; add(+it.x - z, +it.y - z); add(+it.x + z, +it.y + z); }
    }
    const m = 0.04 * Math.max(w, h);
    if (x0 >= 0 && y0 >= 0 && x1 <= w && y1 <= h) return [0, 0, w, h];
    return [Math.min(0, x0 - m), Math.min(0, y0 - m), Math.max(w, x1 + m) - Math.min(0, x0 - m), Math.max(h, y1 + m) - Math.min(0, y0 - m)];
  }

  function mount(el, visual) {
    const svg = svgEl('svg');
    svg.classList.add('vl-svg');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    el.appendChild(svg);
    // No panel of its own behind the shapes: the picture sits on the app's own background
    // (Omer, Dec 12). Light or dark colours still follow the page's real text colour (VL.dark).
    const paintPanel = () => {};
    const nodes = new Map(); // id → { node, item }

    // Paint a shape and remember what is on screen, so an interrupted move continues from there.
    const show = (rec, it) => { rec.shown = it; paint(rec.node, it); };
    const animate = (rec, ms, step, done) => {
      if (rec.stop) rec.stop();
      rec.stop = VL.tween(ms, step, done);
    };

    // ---- zoom and drag (level 4) ----
    let view = [400, 300];
    let org = [0, 0]; // the view's top-left corner (below 0 when shapes reach past the AI's view)
    const zoom = { z: 1, cx: 200, cy: 150 };
    const setView = () => {
      const [w, h] = view;
      const vw = w / zoom.z, vh = h / zoom.z;
      zoom.cx = Math.min(w - vw / 2, Math.max(vw / 2, zoom.cx));
      zoom.cy = Math.min(h - vh / 2, Math.max(vh / 2, zoom.cy));
      svg.setAttribute('viewBox', `${org[0] + zoom.cx - vw / 2} ${org[1] + zoom.cy - vh / 2} ${vw} ${vh}`);
      paintPanel();
    };
    let pan = null;
    svg.addEventListener('pointerdown', (e) => {
      if (zoom.z <= 1) return;
      pan = { x: e.clientX, y: e.clientY };
      if (svg.setPointerCapture) svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove', (e) => {
      if (!pan) return;
      const r = svg.getBoundingClientRect ? svg.getBoundingClientRect() : { width: 400 };
      const k = view[0] / zoom.z / (r.width || 400);
      zoom.cx -= (e.clientX - pan.x) * k;
      zoom.cy -= (e.clientY - pan.y) * k;
      pan = { x: e.clientX, y: e.clientY };
      setView();
    });
    const endPan = () => { pan = null; };
    svg.addEventListener('pointerup', endPan);
    svg.addEventListener('pointercancel', endPan);

    // ---- travelling shapes ----
    let alive = true;
    const t0 = performance.now();
    function tick(now) {
      if (!alive) return;
      for (const rec of nodes.values()) {
        const it = rec.shown;
        if (!it || !moving(it) || VL.still) { if (rec.moved) { rec.node.removeAttribute('transform'); rec.moved = false; } continue; }
        const [dx, dy] = travel(it, (now - t0) / 1000);
        rec.node.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
        rec.moved = true;
      }
      VL.raf(tick);
    }
    VL.raf(tick);

    function draw(v, opt) {
      const instant = !!(opt && opt.instant);
      const [vw0, vh0] = Array.isArray(v.view) && v.view[0] > 0 && v.view[1] > 0 ? v.view : [400, 300];
      const [ox, oy, w, h] = extent(v.items, vw0, vh0);
      org = [ox, oy];
      if (view[0] !== w || view[1] !== h) { view = [w, h]; zoom.cx = w / 2; zoom.cy = h / 2; }
      setView();
      const seen = new Set();
      (v.items || []).forEach((raw, i) => {
        if (!TAG[raw.shape]) return;
        const it = { ...raw, id: raw.id != null ? String(raw.id) : 'i' + i };
        seen.add(it.id);
        let rec = nodes.get(it.id);
        if (rec && rec.item.shape === it.shape) {
          svg.appendChild(rec.node); // keep the list's drawing order
          const from = rec.shown;
          rec.item = it;
          if (instant) { if (rec.stop) rec.stop(); show(rec, it); return; }
          animate(rec, 600, (u) => {
            const mid = { ...it };
            for (const k of NUM) if (k in from && k in it) mid[k] = VL.mix(from[k], it[k], u);
            show(rec, mid);
          });
        } else {
          if (rec) { if (rec.stop) rec.stop(); rec.node.remove(); }
          rec = { node: create(svg, it), item: it };
          nodes.set(it.id, rec);
          const full = it.opacity == null ? 1 : it.opacity;
          if (instant) { show(rec, it); return; }
          show(rec, { ...it, opacity: 0 });
          animate(rec, 450, (u) => show(rec, { ...it, opacity: full * u }));
        }
      });
      // which texts are labels (hidden by the "no text" mode) and which are the board's own text (kept)
      const items = (v.items || []).filter((x) => x && TAG[x.shape]);
      for (const rec of nodes.values()) if (rec.item.shape === 'text') rec.node.classList.toggle('lab', isLabel(rec.item, items, w, h));
      for (const [id, rec] of nodes) {
        if (seen.has(id)) continue;
        nodes.delete(id);
        const from = rec.shown;
        const full = from.opacity == null ? 1 : from.opacity;
        animate(rec, 350, (u) => show(rec, { ...from, opacity: full * (1 - u) }), () => rec.node.remove());
      }
    }

    draw(visual);
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    const repaint = () => { paintPanel(); for (const rec of nodes.values()) paint(rec.node, rec.shown); };
    scheme.addEventListener('change', repaint);
    addEventListener('vl-theme', repaint);
    return {
      update: draw,
      zoom(z) { zoom.z = Math.max(1, z); setView(); },
      destroy() {
        alive = false;
        for (const rec of nodes.values()) if (rec.stop) rec.stop();
        scheme.removeEventListener('change', repaint);
        removeEventListener('vl-theme', repaint);
      },
    };
  }

  VL.register('diagram', { mount });
})();
