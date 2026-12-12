// Picture type "formula": one formula, big, with a small legend that says what each
// letter means (the row being talked about lights up). Optionally the "formula
// triangle": three corners (like q on top, C and V below); covering the one you look
// for shows how to get it from the other two.
//
// visual = { kind: 'formula', tex, note?,
//   legend?: [{ id, sym (a formula), text }], active?: id,
//   triangle?: { top, left, right, hide?: 'top' | 'left' | 'right' } }
(function () {
  function triangle(t) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 240 200');
    svg.classList.add('vl-tri');
    const ink = VL.color('ink'), acc = VL.color('acc'), hl = VL.color('hl');
    const add = (tag, attrs, text) => {
      const n = document.createElementNS(NS, tag);
      for (const k in attrs) n.setAttribute(k, attrs[k]);
      if (text != null) n.textContent = text;
      svg.appendChild(n);
      return n;
    };
    add('polygon', { points: '120,8 232,192 8,192', fill: 'none', stroke: acc, 'stroke-width': 3, 'stroke-linejoin': 'round' });
    add('line', { x1: 52, y1: 118, x2: 188, y2: 118, stroke: acc, 'stroke-width': 2.5 });
    add('line', { x1: 120, y1: 118, x2: 120, y2: 192, stroke: acc, 'stroke-width': 2.5 });
    const spots = { top: [120, 78], left: [76, 158], right: [164, 158] };
    for (const k of ['top', 'left', 'right']) {
      const [x, y] = spots[k];
      if (t.hide === k) {
        add('circle', { cx: x, cy: y, r: 24, fill: hl, stroke: acc, 'stroke-width': 2 });
        add('text', { x, y: y + 9, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: acc }, '?');
      } else {
        add('text', { x, y: y + 11, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700, 'font-style': 'italic', fill: ink, 'font-family': 'KaTeX_Math, serif' }, t[k]);
      }
    }
    return svg;
  }

  function mount(el, v) {
    const box = VL.el('div', 'vl-formula');
    el.appendChild(box);
    const eq = VL.el('div', 'eq');
    const tri = VL.el('div');
    const legend = VL.el('div', 'vl-legend');
    const note = VL.el('div', 'vl-note');
    box.append(eq, tri, legend, note);
    let shown = { tex: null, legend: null, tri: null };

    // A formula wider than its space is made smaller until it fits (no scrollbars).
    function fit() {
      eq.style.fontSize = '';
      let size = 26;
      while (eq.scrollWidth > eq.clientWidth + 1 && size > 12) { size -= 2; eq.style.fontSize = size + 'px'; }
    }
    if (window.ResizeObserver) new ResizeObserver(fit).observe(box);

    function draw(v) {
      if (v.tex !== shown.tex) {
        const first = shown.tex == null;
        shown.tex = v.tex;
        if (first) { VL.tex(eq, v.tex || '', true); fit(); }
        else { eq.classList.add('fade'); setTimeout(() => { VL.tex(eq, v.tex || '', true); fit(); eq.classList.remove('fade'); }, 250); }
      }
      eq.hidden = !v.tex;
      const triJson = JSON.stringify(v.triangle || null);
      if (triJson !== shown.tri) { shown.tri = triJson; tri.textContent = ''; if (v.triangle) tri.appendChild(triangle(v.triangle)); }
      const legJson = JSON.stringify(v.legend || []);
      if (legJson !== shown.legend) {
        shown.legend = legJson;
        legend.textContent = '';
        for (const row of v.legend || []) {
          const r = VL.el('div', 'row');
          r.dataset.id = row.id;
          const sym = VL.el('span', 'sym');
          VL.tex(sym, row.sym, false);
          const tx = VL.el('span', '');
          VL.concept.rich(tx, row.text); // a formula written inside the words is drawn as one
          r.append(sym, tx);
          legend.appendChild(r);
        }
      }
      legend.classList.toggle('has-active', v.active != null);
      for (const r of legend.children) r.classList.toggle('on', r.dataset.id === String(v.active));
      VL.concept.rich(note, v.note || '');
      note.hidden = !v.note;
    }
    draw(v);
    return { update: draw };
  }

  VL.register('formula', { mount });
})();
