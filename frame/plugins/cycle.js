// Picture type "cycle": stages that repeat in a loop (the water cycle, the cell cycle, the
// business cycle, the four strokes of an engine). The stages sit on a circle joined by
// curved arrows; the stage being read is lit and a dot travels round into it. An optional
// word or emoji sits in the middle.
//
// visual = { kind: 'cycle', nodes: [{ id, text, note?, icon?, tone? }], center?: text,
//   active?: id, reveal?: n }
(function () {
  const C = VL.concept;
  function mount(el, v) {
    const box = VL.el('div', 'vl-cx vl-cycle');
    el.appendChild(box);
    const mid = VL.el('div', 'mid');
    box.appendChild(mid);
    const ring = VL.el('div', 'ring');
    box.appendChild(ring);
    const cards = C.keyed(ring, () => VL.el('div', 'vl-node'), C.fillNode);
    const links = C.links(box);
    let cur = v;

    function layout() {
      const nodes = cur.nodes || [];
      const n = nodes.length || 1;
      const W = box.clientWidth || 400, H = box.clientHeight || 300;
      const cw = Math.max(90, Math.min(170, (Math.min(W, H * 1.3)) / (n > 5 ? 3.1 : 2.6)));
      box.style.setProperty('--cw', cw + 'px');
      // keep the top and bottom cards (with their glow) inside: measure the tallest card
      let ch = 0;
      for (const r of cards.map.values()) ch = Math.max(ch, (r.el && r.el.offsetHeight) || 0);
      const rx = Math.max(40, W / 2 - cw / 2 - 10), ry = Math.max(40, H / 2 - Math.max(48, ch / 2 + 14));
      const rtl = box.getAttribute('dir') === 'rtl';
      const pts = nodes.map((_, i) => {
        const a = -Math.PI / 2 + (rtl ? -1 : 1) * (2 * Math.PI * i) / n; // clockwise from the top (anticlockwise for Hebrew)
        return [W / 2 + rx * Math.cos(a), H / 2 + ry * Math.sin(a), a];
      });
      nodes.forEach((nd, i) => {
        const r = cards.map.get(C.idOf(nd, i));
        if (!r) return;
        r.el.style.left = pts[i][0] + 'px';
        r.el.style.top = pts[i][1] + 'px';
      });
      // arrows: along the ellipse from one stage to the next, between the cards
      const ids = nodes.map((nd, i) => C.idOf(nd, i));
      const st = C.states(cur, ids);
      const list = [];
      if (n > 1) {
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const a0 = pts[i][2], a1 = a0 + ((rtl ? -1 : 1) * 2 * Math.PI) / n;
          const span = a1 - a0;
          const gap = Math.min(Math.abs(span) * 0.3, (cw * 0.62) / Math.max(rx, ry));
          const s = a0 + Math.sign(span) * gap, e = a1 - Math.sign(span) * gap;
          const at = (a) => [W / 2 + rx * Math.cos(a), H / 2 + ry * Math.sin(a)];
          let d = '';
          const steps = 18;
          for (let k = 0; k <= steps; k++) { const p = at(s + ((e - s) * k) / steps); d += (k ? ' L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }
          const end = at(e), before = at(e - Math.sign(span) * 0.02);
          const state = st[j] === 'now' ? 'now' : st[j] === 'ghost' || st[i] === 'ghost' ? 'ghost' : 'on';
          list.push({ id: ids[i] + '>' + ids[j], d, end, dir: C.unit(end[0] - before[0], end[1] - before[1]), state });
        }
      }
      links.draw(list);
    }

    function draw(nv) {
      cur = nv;
      const nodes = Array.isArray(nv.nodes) ? nv.nodes : [];
      box.setAttribute('dir', C.rtl(nodes) ? 'rtl' : 'ltr');
      C.rich(mid, nv.center == null ? '' : nv.center);
      mid.hidden = !nv.center;
      const els = cards.sync(nodes);
      const st = C.states(nv, nodes.map((n, i) => C.idOf(n, i)));
      els.forEach((e, i) => C.setState(e, st[i]));
      layout();
      watch.soon();
    }
    const watch = C.watch(box, layout);
    draw(v);
    return {
      update: draw,
      report: () => ({ stages: (cur.nodes || []).length, active: C.active(cur) }),
      destroy() { watch.stop(); links.destroy(); },
    };
  }
  VL.register('cycle', { mount });
})();
