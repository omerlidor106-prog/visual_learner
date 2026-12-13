// Picture type "labelled": an object drawn flat with its parts named, like a textbook figure
// (a plant cell, the heart, a volcano, a castle, an eye). Each part is a simple shape with a
// label card beside the drawing and a line to it (a numbered badge on a narrow screen). The
// part being read glows and its label is lit; the others dim.
//
// visual = { kind: 'labelled', view?: [w, h] (default [300, 300]),
//   parts: [{ id, shape: 'rect'|'circle'|'ellipse'|'polygon'|'path'|'line', (rect x,y,w,h,r?;
//     circle x,y,r; ellipse x,y,rx,ry; polygon points; path d; line x1,y1,x2,y2),
//     tone? (fill colour), text?, note?, at?: [x, y] (where the label line ends) }],
//   active?: id, reveal?: n }
// A part without a text is only drawn (an outline, a background); a part with one is labelled.
// Since Dec 13 a figure can also be an illustration from the icon library (frame/icon-kit.js):
//   art?: icon name, drawn large as the whole figure; its parts are then { id, x, y, text, note }
//     (a point on the illustration, shape "spot", drawn as a dot that glows when it is read);
//   a part may itself be an illustration: { shape: 'icon', name, x, y (its centre), size }, so a
//     figure can be put together from pictures (a sun, a cloud and a drop for the water cycle).
(function () {
  const C = VL.concept;
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (t) => document.createElementNS(NS, t);
  const set = (n, a) => { for (const k in a) if (a[k] != null) n.setAttribute(k, a[k]); return n; };
  const n0 = (x, d) => (Number.isFinite(+x) ? +x : d);

  function shapeOf(p) {
    switch (p.shape) {
      case 'rect': return set(svgEl('rect'), { x: n0(p.x, 0), y: n0(p.y, 0), width: Math.max(0, n0(p.w, 10)), height: Math.max(0, n0(p.h, 10)), rx: n0(p.r, 6) });
      case 'circle': return set(svgEl('circle'), { cx: n0(p.x, 0), cy: n0(p.y, 0), r: Math.max(0, n0(p.r, 10)) });
      case 'ellipse': return set(svgEl('ellipse'), { cx: n0(p.x, 0), cy: n0(p.y, 0), rx: Math.max(0, n0(p.rx, n0(p.r, 10))), ry: Math.max(0, n0(p.ry, n0(p.r, 10))) });
      case 'polygon': return set(svgEl('polygon'), { points: (Array.isArray(p.points) ? p.points : []).filter(Array.isArray).map((q) => q.join(',')).join(' ') });
      case 'path': return set(svgEl('path'), { d: String(p.d || '') });
      case 'line': return set(svgEl('line'), { x1: n0(p.x1, 0), y1: n0(p.y1, 0), x2: n0(p.x2, 0), y2: n0(p.y2, 0) });
      case 'spot': return set(svgEl('circle'), { cx: n0(p.x, 0), cy: n0(p.y, 0), r: Math.max(2, n0(p.r, 7)) });
      case 'icon': {
        const g = svgEl('g'), sz = Math.max(4, n0(p.size, n0(p.r, 30) * 2));
        return VL.icons && VL.icons.into(g, p.name || p.icon, [n0(p.x, 0) - sz / 2, n0(p.y, 0) - sz / 2, sz]) ? g : null;
      }
      default: return null;
    }
  }
  /** Where a part's label line ends: as given, or the middle of its shape. */
  function anchor(p) {
    if (Array.isArray(p.at) && p.at.length >= 2) return [n0(p.at[0], 0), n0(p.at[1], 0)];
    if (p.shape === 'rect') return [n0(p.x, 0) + n0(p.w, 0) / 2, n0(p.y, 0) + n0(p.h, 0) / 2];
    if (p.shape === 'line') return [(n0(p.x1, 0) + n0(p.x2, 0)) / 2, (n0(p.y1, 0) + n0(p.y2, 0)) / 2];
    if (p.shape === 'polygon' && Array.isArray(p.points) && p.points.length) {
      const q = p.points.filter(Array.isArray);
      return [q.reduce((s, a) => s + n0(a[0], 0), 0) / q.length, q.reduce((s, a) => s + n0(a[1], 0), 0) / q.length];
    }
    if (p.shape === 'path') { const m = /(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(String(p.d || '')); return m ? [+m[1], +m[2]] : [0, 0]; }
    return [n0(p.x, 0), n0(p.y, 0)];
  }
  /** Other places inside a part for its badge and line end, nearest the middle first. */
  function spots(p) {
    const out = [anchor(p)];
    if (Array.isArray(p.at)) return out;
    let cx, cy, rx, ry;
    if (p.shape === 'circle' || p.shape === 'ellipse') {
      cx = n0(p.x, 0); cy = n0(p.y, 0);
      rx = n0(p.rx, n0(p.r, 10)); ry = n0(p.ry, n0(p.r, 10));
    } else if (p.shape === 'rect') {
      rx = n0(p.w, 0) / 2; ry = n0(p.h, 0) / 2; cx = n0(p.x, 0) + rx; cy = n0(p.y, 0) + ry;
    } else return out;
    for (const f of [0.45, 0.7, 0.85]) {
      for (let a = 0; a < 8; a++) {
        const t = (a * Math.PI) / 4 - Math.PI / 4; // start upper right
        out.push([cx + Math.cos(t) * rx * f, cy + Math.sin(t) * ry * f]);
      }
    }
    return out;
  }
  /** One place per named part, so that no two badges sit on each other (a cell and its nucleus). */
  function placeAll(named, gap) {
    const placed = [];
    return named.map((x) => {
      const cand = spots(x.p);
      const ok = cand.find((q) => placed.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) >= gap)) || cand[0];
      placed.push(ok);
      return ok;
    });
  }

  function mount(el, v) {
    const box = VL.el('div', 'vl-cx vl-labelled');
    el.appendChild(box);
    const colA = VL.el('div', 'labels a'), mid = VL.el('div', 'figure'), colB = VL.el('div', 'labels b');
    box.append(colA, mid, colB);
    const svg = set(svgEl('svg'), { class: 'vl-svg', preserveAspectRatio: 'xMidYMid meet' });
    mid.appendChild(svg);
    const links = C.links(box);
    let cur = v, labels = [];

    // narrow: the cards go in one list under the drawing; short: notes hidden so a column of cards fits
    const layout = () => {
      const w = el.clientWidth || 400, h = el.clientHeight || 300;
      return { narrow: w < 520 || h > w * 1.15, short: h < 360 };
    };
    let shape = '';
    function lines() {
      const now = layout();
      if (JSON.stringify(now) !== shape) { draw(cur); return; }
      if (now.narrow) { links.draw([]); return; }
      const [vw, vh] = view(cur);
      const f = C.pos(mid, box);
      const s = Math.min(f.w / vw, f.h / vh) || 1;
      const ox = f.x + (f.w - vw * s) / 2, oy = f.y + (f.h - vh * s) / 2;
      links.draw(labels.map((l) => {
        const r = C.pos(l.el, box);
        const a = [ox + l.at[0] * s, oy + l.at[1] * s];
        const leftSide = r.cx < a[0];
        const start = [leftSide ? r.x + r.w + 2 : r.x - 2, r.cy];
        return { id: l.id, d: `M${start[0]},${start[1]} L${a[0]},${a[1]}`, end: a, dir: [0, 0], head: false, state: l.state };
      }));
    }

    function draw(nv) {
      cur = nv;
      const parts = (Array.isArray(nv.parts) ? nv.parts : []).filter((p) => p && typeof p === 'object').map((p) => {
        if (p.shape) return p;
        if ((p.name || p.icon) && VL.icons && VL.icons.has(p.name || p.icon)) return { ...p, shape: 'icon' };
        if (p.x != null && p.y != null && p.r == null && p.w == null) return { ...p, shape: 'spot' };
        return p;
      });
      const [vw, vh] = view(nv);
      set(svg, { viewBox: `0 0 ${vw} ${vh}` });
      const named = parts.map((p, i) => ({ p, i, id: C.idOf(p, i) })).filter((x) => x.p.text);
      const st = C.states(nv, named.map((x) => x.id));
      const stOf = new Map(named.map((x, k) => [x.id, st[k]]));
      const act = new Set(C.active(nv));
      box.setAttribute('dir', C.rtl(parts) ? 'rtl' : 'ltr');
      box.classList.toggle('has-active', act.size > 0);
      const lay = layout();
      shape = JSON.stringify(lay);
      box.classList.toggle('narrow', lay.narrow);
      box.classList.toggle('short', lay.short);
      svg.textContent = '';
      if (nv.art && VL.icons) {
        const pad = Math.min(vw, vh) * 0.04, size = Math.min(vw, vh) - pad * 2;
        const g = set(svgEl('g'), { class: 'art' });
        if (VL.icons.into(g, nv.art, [(vw - size) / 2, (vh - size) / 2, size])) svg.appendChild(g);
      }
      parts.forEach((p, i) => {
        const node = shapeOf(p);
        if (!node) return;
        const id = C.idOf(p, i);
        const col = C.tone(p.tone, i);
        const lineish = p.shape === 'line' || (p.shape === 'path' && p.fill === 'none');
        const kind = p.shape === 'icon' ? ' pic' : p.shape === 'spot' ? ' spot' : '';
        set(node, { class: 'part' + kind + ' ' + (stOf.get(id) || 'on') + (act.has(id) ? ' lit' : ''),
          fill: lineish ? 'none' : kind === ' pic' ? null : col, stroke: lineish ? col : null });
        node.style.setProperty('--c', col);
        svg.appendChild(node);
      });
      // numbered badges on the drawing (used on a narrow screen, where no lines are drawn)
      const br = Math.max(7, vw / 32);
      const at = placeAll(named, br * 2.6);
      named.forEach((x, k) => {
        const [ax, ay] = at[k];
        const g = set(svgEl('g'), { class: 'badge ' + st[k] });
        const num = set(svgEl('text'), { x: ax, y: ay, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': Math.max(8, vw / 30) });
        num.textContent = String(k + 1);
        g.append(set(svgEl('circle'), { cx: ax, cy: ay, r: br }), num);
        svg.appendChild(g);
      });
      // label cards: on the side of the drawing nearer each part, from top to bottom
      colA.textContent = ''; colB.textContent = '';
      const narrow = box.classList.contains('narrow');
      labels = named.map((x, k) => ({ ...x, k, at: at[k], state: st[k] }))
        .sort((a, b) => (narrow ? a.k - b.k : a.at[1] - b.at[1]));
      const rtl = box.getAttribute('dir') === 'rtl';
      // which side each card goes: the side nearer its part, but no side gets more than half (rounded up),
      // so a tall column never runs off the picture; the parts nearest the middle move first
      const half = Math.ceil(labels.length / 2);
      labels.forEach((l) => { l.leftSide = l.at[0] < vw / 2; });
      for (const side of [true, false]) {
        const mine = labels.filter((l) => l.leftSide === side);
        mine.sort((a, b) => Math.abs(a.at[0] - vw / 2) - Math.abs(b.at[0] - vw / 2));
        for (let n = mine.length; n > half; n--) mine[mine.length - n].leftSide = !side;
      }
      for (const l of labels) {
        const card = VL.el('div', 'vl-node small');
        C.fillNode(card, { text: l.p.text, note: l.p.note, icon: String(l.k + 1), tone: l.p.tone }, l.i);
        C.setState(card, l.state);
        l.el = card;
        const left = l.leftSide;
        // colA is the left column on screen; on a narrow screen all cards go in one list by number
        (narrow || left !== rtl ? colA : colB).appendChild(card);
      }
      watch.soon();
    }
    const view = (nv) => (Array.isArray(nv.view) && +nv.view[0] > 0 && +nv.view[1] > 0 ? [+nv.view[0], +nv.view[1]] : [300, 300]);
    const watch = C.watch(box, lines);
    draw(v);
    return {
      update: draw,
      report: () => ({ parts: (cur.parts || []).length, active: C.active(cur) }),
      destroy() { watch.stop(); links.destroy(); },
    };
  }
  VL.register('labelled', { mount });
})();
