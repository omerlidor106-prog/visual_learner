// Picture type "process": the steps of a process, in order, joined by arrows (how a law is
// passed, photosynthesis, solving an equation). The step being read is lit, the arrow into it
// carries a moving dot, and later steps stay faint until the reading gets there.
//
// visual = { kind: 'process', nodes: [{ id, text, note?, icon? (emoji), tone?, tex? }],
//   active?: id, reveal?: n }
// The steps run along the picture's width when it is wide (right to left for Hebrew), and
// down it when it is tall or the steps are many.
(function () {
  const C = VL.concept;
  function mount(el, v) {
    const box = VL.el('div', 'vl-cx vl-process');
    el.appendChild(box);
    const row = VL.el('div', 'flow');
    box.appendChild(row);
    const cards = C.keyed(row, () => VL.el('div', 'vl-node'), C.fillNode);
    const links = C.links(box);
    let cur = v;

    function arrows() {
      const order = (cur.nodes || []).map((n, i) => C.idOf(n, i));
      const st = C.states(cur, order);
      const list = [];
      for (let i = 1; i < order.length; i++) {
        const a = cards.map.get(order[i - 1]), b = cards.map.get(order[i]);
        if (!a || !b) continue;
        const ra = C.pos(a.el, box), rb = C.pos(b.el, box);
        const p = C.clip(ra, rb.cx, rb.cy), q = C.clip(rb, ra.cx, ra.cy);
        list.push({ id: order[i], ...C.line(p, q), state: st[i] === 'ghost' ? 'ghost' : st[i] === 'now' ? 'now' : 'on' });
      }
      links.draw(list);
    }

    function draw(nv) {
      cur = nv;
      const nodes = Array.isArray(nv.nodes) ? nv.nodes : [];
      const tall = (el.clientHeight || 0) > (el.clientWidth || 0) * 1.1;
      box.classList.toggle('col', nv.dir === 'col' || (nv.dir !== 'row' && (tall || nodes.length > 5)));
      box.setAttribute('dir', C.rtl(nodes) ? 'rtl' : 'ltr');
      box.style.setProperty('--n', nodes.length || 1);
      const els = cards.sync(nodes);
      const st = C.states(nv, nodes.map((n, i) => C.idOf(n, i)));
      els.forEach((e, i) => { C.setState(e, st[i]); e.setAttribute('data-k', i + 1); });
      watch.soon();
    }
    const watch = C.watch(box, arrows);
    draw(v);
    return {
      update: draw,
      report: () => ({ nodes: (cur.nodes || []).length, active: C.active(cur) }),
      destroy() { watch.stop(); links.destroy(); },
    };
  }
  VL.register('process', { mount });
})();
