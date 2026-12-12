// Picture type "timeline": events in time order on a line (a war, a reign, the history of an
// idea, the stages of a life). Each event has its date on the line and a card beside it,
// alternately on either side; the line fills in up to the event being read, which is lit.
//
// visual = { kind: 'timeline', nodes: [{ id, date, text, note?, icon?, tone? }], active?: id, reveal?: n }
// Across the picture when it is wide (right to left for Hebrew), down it when it is tall.
(function () {
  const C = VL.concept;
  function make() {
    const ev = VL.el('div', 'ev');
    ev.append(VL.el('div', 'slot a'), VL.el('div', 'dot'), VL.el('div', 'slot b'));
    ev.card = VL.el('div', 'vl-node');
    ev.date = VL.el('div', 'when');
    return ev;
  }
  function fill(ev, n, i) {
    C.fillNode(ev.card, { ...n, date: null }, i);
    ev.date.textContent = n.date == null ? '' : String(n.date);
    ev.style.setProperty('--c', C.tone(n.tone, i));
    const [a, , b] = ev.childNodes;
    a.textContent = ''; b.textContent = '';
    (i % 2 ? b : a).appendChild(ev.card);
    (i % 2 ? a : b).appendChild(ev.date);
  }

  function mount(el, v) {
    const box = VL.el('div', 'vl-cx vl-timeline');
    el.appendChild(box);
    const axis = VL.el('div', 'axis');
    const fillBar = VL.el('div', 'axis-fill');
    box.append(axis, fillBar);
    const line = VL.el('div', 'events');
    box.appendChild(line);
    const evs = C.keyed(line, make, fill);
    let cur = v;

    // the line runs through the dots; its coloured part reaches the furthest event shown
    function place() {
      const nodes = cur.nodes || [];
      const ids = nodes.map((n, i) => C.idOf(n, i));
      const st = C.states(cur, ids);
      const dots = ids.map((id) => evs.map.get(id)).filter(Boolean).map((r) => C.pos(r.el.childNodes[1], box));
      if (!dots.length) return;
      const vert = box.classList.contains('vert');
      const first = dots[0], last = dots[dots.length - 1];
      let k = -1;
      st.forEach((s, i) => { if (s !== 'ghost') k = i; });
      const to = k >= 0 ? dots[k] : first;
      if (vert) {
        Object.assign(axis.style, { top: first.cy + 'px', height: Math.max(0, last.cy - first.cy) + 'px', left: first.cx + 'px', width: '', right: '' });
        Object.assign(fillBar.style, { top: first.cy + 'px', height: Math.max(0, to.cy - first.cy) + 'px', left: first.cx + 'px', width: '' });
      } else {
        const x0 = Math.min(first.cx, last.cx), x1 = Math.max(first.cx, last.cx);
        Object.assign(axis.style, { left: x0 + 'px', width: (x1 - x0) + 'px', top: first.cy + 'px', height: '' });
        const a = Math.min(first.cx, to.cx), b = Math.max(first.cx, to.cx);
        Object.assign(fillBar.style, { left: a + 'px', width: (b - a) + 'px', top: first.cy + 'px', height: '' });
      }
    }

    function draw(nv) {
      cur = nv;
      const nodes = Array.isArray(nv.nodes) ? nv.nodes : [];
      const tall = (el.clientHeight || 0) > (el.clientWidth || 0) * 1.05;
      box.classList.toggle('vert', tall || nodes.length > 7);
      box.setAttribute('dir', C.rtl(nodes) ? 'rtl' : 'ltr');
      box.style.setProperty('--n', nodes.length || 1);
      const els = evs.sync(nodes);
      const st = C.states(nv, nodes.map((n, i) => C.idOf(n, i)));
      els.forEach((e, i) => C.setState(e, st[i]));
      watch.soon();
    }
    const watch = C.watch(box, place);
    draw(v);
    return {
      update: draw,
      report: () => ({ events: (cur.nodes || []).length, active: C.active(cur) }),
      destroy() { watch.stop(); },
    };
  }
  VL.register('timeline', { mount });
})();
