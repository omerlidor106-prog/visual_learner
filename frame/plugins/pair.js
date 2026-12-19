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
        // a half that did not change from the last sentence is left alone (Omer, Dec 19: no jumping)
        const sig = JSON.stringify(part);
        if (h.inst && h.kind === part.kind && h.sig === sig && !(opt && opt.instant)) continue;
        h.sig = sig;
        h.node.dataset.kind = part.kind; // the "picture only" text mode hides a board half (frame.css)
        if (h.inst && h.kind === part.kind && h.inst.update) { h.inst.update(part, opt); continue; }
        if (h.inst && h.inst.destroy) h.inst.destroy();
        h.node.textContent = '';
        h.kind = part.kind;
        // A half that can't be drawn (a 3D scene with nothing usable in it) is left out and the
        // other half takes the whole width, so no empty panel stays on screen (Omer, Dec 12).
        try { h.inst = VL.plugins[part.kind].mount(h.node, part) || {}; h.error = ''; }
        catch (err) { h.inst = null; h.kind = ''; h.node.textContent = ''; h.error = String((err && err.message) || err); }
      }
      for (const h of halves) h.node.classList.toggle('empty', !h.inst);
      box.classList.toggle('single', halves.filter((h) => h.inst).length === 1);
      if (!halves.some((h) => h.inst)) throw new Error('neither half could be drawn: ' + halves.map((h) => h.error).filter(Boolean).join('; '));
    }
    draw(v);
    return {
      update: draw,
      report: () => Object.fromEntries(halves.map((h) => [h.k, h.inst
        ? { kind: h.kind, ...(h.inst.report ? h.inst.report() : {}), seen: VL.describe ? VL.describe(h.node) : null }
        : { left_out: h.error || 'no picture' }])),
      zoom(z) { for (const h of halves) if (h.inst && h.inst.zoom) h.inst.zoom(z); },
      destroy() { if (ro) ro.disconnect(); for (const h of halves) if (h.inst && h.inst.destroy) h.inst.destroy(); },
    };
  }

  VL.register('pair', { mount });
})();
