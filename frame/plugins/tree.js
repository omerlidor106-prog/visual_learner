// Picture type "tree": a structure or a hierarchy, a whole and its parts (the branches of
// government, the classification of living things, the parts of a cell, a topic and its
// sub-topics). Each node names its parent; the tree is laid out with lines from parent to
// child. The node being read is lit, and so is the line that leads to it.
//
// visual = { kind: 'tree', nodes: [{ id, text, note?, icon?, tone?, parent?: id }], active?: id, reveal?: n }
// Top-down when the tree fits across the picture; sideways (from the right for Hebrew) when
// it has many leaves and the picture is tall.
(function () {
  const C = VL.concept;
  function shape(nodes) {
    const ids = nodes.map((n, i) => C.idOf(n, i));
    const known = new Set(ids);
    const kids = new Map(ids.map((id) => [id, []]));
    const roots = [];
    nodes.forEach((n, i) => {
      const p = n.parent != null ? String(n.parent) : '';
      if (p && known.has(p) && p !== ids[i]) kids.get(p).push(ids[i]); else roots.push(ids[i]);
    });
    const at = new Map(); // id → { d (depth), b (breadth, in leaves) }
    let leaf = 0, depth = 0;
    const seen = new Set();
    const walk = (id, d) => {
      if (seen.has(id)) return;
      seen.add(id);
      depth = Math.max(depth, d);
      const ks = kids.get(id).filter((k) => !seen.has(k));
      if (!ks.length) { at.set(id, { d, b: leaf++ }); return; }
      const first = leaf;
      ks.forEach((k) => walk(k, d + 1));
      at.set(id, { d, b: (first + leaf - 1) / 2 });
    };
    roots.forEach((r) => walk(r, 0));
    return { ids, at, leaves: Math.max(1, leaf), depth };
  }

  function mount(el, v) {
    const box = VL.el('div', 'vl-cx vl-tree');
    el.appendChild(box);
    const layer = VL.el('div', 'nodes');
    box.appendChild(layer);
    const cards = C.keyed(layer, () => VL.el('div', 'vl-node'), C.fillNode);
    const links = C.links(box);
    let cur = v;

    function layout() {
      const nodes = cur.nodes || [];
      const { ids, at, leaves, depth } = shape(nodes);
      const W = box.clientWidth || 400, H = box.clientHeight || 300;
      const side = leaves > 4 && H > W * 1.05;
      const rtl = box.getAttribute('dir') === 'rtl';
      const cw = side ? Math.min(180, W / (depth + 1) - 18) : Math.max(84, Math.min(180, W / leaves - 12));
      box.style.setProperty('--cw', cw + 'px');
      box.classList.toggle('side', side);
      const centre = new Map();
      for (const id of ids) {
        const p = at.get(id);
        if (!p) continue;
        let x, y;
        if (side) { x = ((p.d + 0.5) / (depth + 1)) * W; if (rtl) x = W - x; y = ((p.b + 0.5) / leaves) * H; }
        else { x = ((p.b + 0.5) / leaves) * W; if (rtl) x = W - x; y = ((p.d + 0.5) / (depth + 1)) * H; }
        centre.set(id, [x, y]);
        const r = cards.map.get(id);
        if (r) { r.el.style.left = x + 'px'; r.el.style.top = y + 'px'; }
      }
      const st = C.states(cur, ids);
      const stOf = new Map(ids.map((id, i) => [id, st[i]]));
      const rect = (id) => {
        const r = cards.map.get(id), c = centre.get(id);
        const w = (r && r.el.offsetWidth) || cw, h = (r && r.el.offsetHeight) || 60;
        return { cx: c[0], cy: c[1], w, h, x: c[0] - w / 2, y: c[1] - h / 2 };
      };
      const list = [];
      nodes.forEach((n, i) => {
        const id = ids[i], p = n.parent != null ? String(n.parent) : '';
        if (!p || !centre.has(p) || !centre.has(id) || p === id) return;
        const a = rect(p), b = rect(id);
        let s, e, d;
        if (side) {
          const dirx = b.cx > a.cx ? 1 : -1;
          s = [a.cx + dirx * a.w / 2, a.cy]; e = [b.cx - dirx * (b.w / 2 + 4), b.cy];
          d = C.curve(s, e, true);
        } else {
          s = [a.cx, a.y + a.h]; e = [b.cx, b.y - 4];
          d = C.curve(s, e, false);
        }
        const sb = stOf.get(id);
        list.push({ id: p + '>' + id, ...d, head: false, state: sb === 'now' ? 'now' : sb === 'ghost' ? 'ghost' : 'on' });
      });
      links.draw(list);
    }

    function draw(nv) {
      cur = nv;
      const nodes = Array.isArray(nv.nodes) ? nv.nodes : [];
      box.setAttribute('dir', C.rtl(nodes) ? 'rtl' : 'ltr');
      const els = cards.sync(nodes);
      const ids = nodes.map((n, i) => C.idOf(n, i));
      const st = C.states(nv, ids);
      // the lit node's parents are marked too: the way from the top down to it
      const parent = new Map(nodes.map((n, i) => [ids[i], n.parent != null ? String(n.parent) : '']));
      const path = new Set();
      for (const a of C.active(nv)) { let p = parent.get(a), k = 0; while (p && k++ < 20) { path.add(p); p = parent.get(p); } }
      els.forEach((e, i) => { C.setState(e, st[i]); e.classList.toggle('path', path.has(ids[i])); });
      layout();
      watch.soon();
    }
    const watch = C.watch(box, layout);
    draw(v);
    return {
      update: draw,
      report: () => ({ nodes: (cur.nodes || []).length, active: C.active(cur) }),
      destroy() { watch.stop(); links.destroy(); },
    };
  }
  VL.register('tree', { mount });
})();
