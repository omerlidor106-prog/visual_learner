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
//   { id, shape: 'tex',     x, y, w, h, tex, size? }     (a formula, centred in its box)
//   common extras: dash: true, flow: true (moving dashes: something travels along it),
//                  glow: true (lit up), blink: true ] }
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const NUM = ['x', 'y', 'w', 'h', 'r', 'x1', 'y1', 'x2', 'y2', 'opacity', 'size', 'sw', 'points', 'head'];
  const TAG = { rect: 'rect', circle: 'circle', line: 'line', arrow: 'g', polygon: 'polygon', path: 'path', text: 'text', tex: 'foreignObject' };

  const svgEl = (tag) => document.createElementNS(NS, tag);
  const set = (n, attrs) => { for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]); };

  function paint(node, it) {
    const fill = it.fill == null ? (it.shape === 'text' ? VL.color(it.color || 'ink') : 'none') : VL.color(it.fill);
    const stroke = it.stroke == null ? (['line', 'arrow', 'path'].includes(it.shape) ? VL.color(it.color || 'ink') : 'none') : VL.color(it.stroke);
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
      case 'tex': {
        set(node, { x: it.x - it.w / 2, y: it.y - it.h / 2, width: it.w, height: it.h });
        let box = node.firstChild;
        if (!box) { box = document.createElement('div'); box.className = 'vl-tex'; node.appendChild(box); }
        box.style.fontSize = (it.size || 18) + 'px';
        if (box.dataset.tex !== it.tex) { box.dataset.tex = it.tex; VL.tex(box, it.tex, false); }
        break;
      }
    }
  }

  function dashes(node, it) {
    node.classList.toggle('flow', !!it.flow);
    if (it.dash && !it.flow) node.setAttribute('stroke-dasharray', '6 6');
    else node.removeAttribute('stroke-dasharray');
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

  function mount(el, visual) {
    const svg = svgEl('svg');
    svg.classList.add('vl-svg');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    el.appendChild(svg);
    const nodes = new Map(); // id → { node, item }

    // Paint a shape and remember what is on screen, so an interrupted move continues from there.
    const show = (rec, it) => { rec.shown = it; paint(rec.node, it); };
    const animate = (rec, ms, step, done) => {
      if (rec.stop) rec.stop();
      rec.stop = VL.tween(ms, step, done);
    };

    function draw(v) {
      const [w, h] = v.view || [400, 300];
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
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
          show(rec, { ...it, opacity: 0 });
          animate(rec, 450, (u) => show(rec, { ...it, opacity: full * u }));
        }
      });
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
    const repaint = () => { for (const rec of nodes.values()) paint(rec.node, rec.shown); };
    scheme.addEventListener('change', repaint);
    return {
      update: draw,
      destroy() { for (const rec of nodes.values()) if (rec.stop) rec.stop(); scheme.removeEventListener('change', repaint); },
    };
  }

  VL.register('diagram', { mount });
})();
