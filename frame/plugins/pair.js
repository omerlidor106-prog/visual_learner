// Picture type "pair": two pictures side by side, for example a graph next to a 3D model
// of the same thing (Omer, Dec 12: "a graph is good, a graph with a 3D picture beside it is
// even better"). Each half is an ordinary picture of another type and changes with the
// reading like any picture. Side by side on a wide picture area, one above the other on a
// tall one.
//
// visual = { kind: 'pair', a: { kind, ... }, b: { kind, ... } }   (a and b: any type but "pair")
(function () {
  function mount(el, v) {
    const box = VL.el('div', 'vl-pair');
    el.appendChild(box);
    const halves = ['a', 'b'].map((k) => {
      const node = VL.el('div', 'vl-half');
      box.appendChild(node);
      return { k, node, kind: '', inst: null };
    });
    const fit = () => box.classList.toggle('tall', el.clientHeight > el.clientWidth * 1.1);
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    if (ro) ro.observe(el);

    function draw(v, opt) {
      fit();
      for (const h of halves) {
        const part = v[h.k];
        if (!part || part.kind === 'pair' || !VL.plugins[part.kind]) {
          if (h.inst && h.inst.destroy) h.inst.destroy();
          h.node.textContent = ''; h.inst = null; h.kind = '';
          continue;
        }
        if (h.inst && h.kind === part.kind && h.inst.update) { h.inst.update(part, opt); continue; }
        if (h.inst && h.inst.destroy) h.inst.destroy();
        h.node.textContent = '';
        h.kind = part.kind;
        h.inst = VL.plugins[part.kind].mount(h.node, part) || {};
      }
    }
    draw(v);
    return {
      update: draw,
      zoom(z) { for (const h of halves) if (h.inst && h.inst.zoom) h.inst.zoom(z); },
      destroy() { if (ro) ro.disconnect(); for (const h of halves) if (h.inst && h.inst.destroy) h.inst.destroy(); },
    };
  }

  VL.register('pair', { mount });
})();
