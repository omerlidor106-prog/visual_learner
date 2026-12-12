// Picture type "cause": causes and their results, joined by arrows that light up (the causes
// of a war, what raises blood sugar, why prices rise). Causes come first (right for Hebrew,
// or at the top on a tall picture), each result after everything that leads to it. When the
// reading reaches a result, the arrows into it light up and carry a moving dot.
//
// visual = { kind: 'cause', nodes: [{ id, text, note?, icon?, tone? }],
//   links: [{ from: id, to: id, text? }], active?: id, reveal?: n }
(function () {
  const C = VL.concept;
  function layers(ids, links) {
    const L = new Map(ids.map((id) => [id, 0]));
    for (let k = 0; k < ids.length; k++) {
      let moved = false;
      for (const l of links) {
        if (L.has(l.from) && L.has(l.to) && l.from !== l.to && L.get(l.to) < L.get(l.from) + 1 && L.get(l.from) + 1 < ids.length) {
          L.set(l.to, L.get(l.from) + 1); moved = true;
        }
      }
      if (!moved) break;
    }
    return L;
  }

  function mount(el, v) {
    const box = VL.el('div', 'vl-cx vl-cause');
    el.appendChild(box);
    const layer = VL.el('div', 'nodes');
    box.appendChild(layer);
    const cards = C.keyed(layer, () => VL.el('div', 'vl-node'), C.fillNode);
    const arrows = C.links(box);
    let cur = v;

    function linksOf(nv) {
      return (Array.isArray(nv.links) ? nv.links : []).filter((l) => l && l.from != null && l.to != null)
        .map((l) => ({ ...l, from: String(l.from), to: String(l.to) }));
    }

    function layout() {
      const nodes = cur.nodes || [];
      const ids = nodes.map((n, i) => C.idOf(n, i));
      const links = linksOf(cur);
      const L = layers(ids, links);
      const nl = Math.max(1, ...ids.map((id) => L.get(id) + 1));
      const W = box.clientWidth || 400, H = box.clientHeight || 300;
      const across = W >= H * 0.9;
      const rtl = box.getAttribute('dir') === 'rtl';
      // order inside a layer: by where the causes sit, so arrows cross less
      const byLayer = Array.from({ length: nl }, () => []);
      ids.forEach((id) => byLayer[L.get(id)].push(id));
      const slot = new Map();
      byLayer.forEach((list, k) => {
        if (k) {
          const score = (id) => { const p = links.filter((l) => l.to === id && slot.has(l.from)).map((l) => slot.get(l.from)); return p.length ? p.reduce((a, b) => a + b, 0) / p.length : 0.5; };
          list.sort((a, b) => score(a) - score(b));
        }
        list.forEach((id, j) => slot.set(id, (j + 0.5) / list.length));
      });
      const most = Math.max(...byLayer.map((l) => l.length));
      const cw = across ? Math.min(190, W / nl - 30) : Math.max(84, Math.min(190, W / most - 14));
      box.style.setProperty('--cw', cw + 'px');
      const centre = new Map();
      ids.forEach((id) => {
        const t = (L.get(id) + 0.5) / nl, s = slot.get(id);
        let x = across ? t * W : s * W;
        const y = across ? s * H : t * H;
        if (rtl) x = W - x;
        centre.set(id, [x, y]);
        const r = cards.map.get(id);
        if (r) { r.el.style.left = x + 'px'; r.el.style.top = y + 'px'; }
      });
      const st = C.states(cur, ids);
      const stOf = new Map(ids.map((id, i) => [id, st[i]]));
      const act = new Set(C.active(cur));
      const rect = (id) => {
        const r = cards.map.get(id), c = centre.get(id);
        return { cx: c[0], cy: c[1], w: (r && r.el.offsetWidth) || cw, h: (r && r.el.offsetHeight) || 60 };
      };
      const list = links.filter((l) => centre.has(l.from) && centre.has(l.to) && l.from !== l.to).map((l) => {
        const a = rect(l.from), b = rect(l.to);
        const horiz = across && Math.abs(b.cx - a.cx) > 4;
        let s, e;
        if (horiz) { const dx = b.cx > a.cx ? 1 : -1; s = [a.cx + dx * a.w / 2, a.cy]; e = [b.cx - dx * (b.w / 2 + 3), b.cy]; }
        else { const dy = b.cy > a.cy ? 1 : -1; s = [a.cx, a.cy + dy * a.h / 2]; e = [b.cx, b.cy - dy * (b.h / 2 + 3)]; }
        const ghost = stOf.get(l.from) === 'ghost' || stOf.get(l.to) === 'ghost';
        const state = act.has(l.to) && !ghost ? 'now' : ghost ? 'ghost' : 'on';
        return { id: l.from + '>' + l.to, ...C.curve(s, e, horiz), state, label: l.text || '', at: [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2 - 6] };
      });
      arrows.draw(list);
    }

    function draw(nv) {
      cur = nv;
      const nodes = Array.isArray(nv.nodes) ? nv.nodes : [];
      box.setAttribute('dir', C.rtl(nodes) ? 'rtl' : 'ltr');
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
      report: () => ({ nodes: (cur.nodes || []).length, links: linksOf(cur).length, active: C.active(cur) }),
      destroy() { watch.stop(); arrows.destroy(); },
    };
  }
  VL.register('cause', { mount });
})();
