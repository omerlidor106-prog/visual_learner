// Picture type "compare": two or three things side by side, compared point by point (mitosis
// and meiosis, two empires, AC and DC). Each side has a coloured heading with its emoji;
// each row is one point of comparison. The row being read is lit, later rows stay faint.
//
// visual = { kind: 'compare', sides: [{ id, text, icon?, tone? }],
//   rows: [{ id, text (what is compared), values: ['for side 1', 'for side 2', ...] }],
//   active?: row id, reveal?: n }
(function () {
  const C = VL.concept;
  function mount(el, v) {
    const box = VL.el('div', 'vl-cx vl-compare');
    el.appendChild(box);
    const grid = VL.el('div', 'grid');
    box.appendChild(grid);
    let cur = v;
    let built = '';
    let rowEls = [];

    function draw(nv) {
      cur = nv;
      const sides = (Array.isArray(nv.sides) ? nv.sides : []).slice(0, 4);
      const rows = Array.isArray(nv.rows) ? nv.rows : [];
      const ids = rows.map((r, i) => C.idOf(r, i));
      const st = C.states(nv, ids);
      box.setAttribute('dir', C.rtl([...sides, ...rows]) ? 'rtl' : 'ltr');
      grid.style.setProperty('--sides', Math.max(1, sides.length));
      const labels = rows.some((r) => r && r.text);
      const shape = JSON.stringify([sides, rows, VL.dark()]);
      if (shape !== built) {
        // the table itself changed: build it again (a step that only lights a row keeps it)
        built = shape;
        grid.classList.toggle('no-label', !labels);
        grid.textContent = '';
        rowEls = [];
        if (labels) grid.appendChild(VL.el('div', 'corner'));
        sides.forEach((s, i) => { const h = VL.el('div', 'side'); C.fillNode(h, s, i); grid.appendChild(h); });
        rows.forEach((r, k) => {
          const mine = [];
          if (labels) {
            const l = VL.el('div', 'lab');
            C.rich(l, r.text || '');
            grid.appendChild(l);
            mine.push(l);
          }
          const vals = Array.isArray(r.values) ? r.values : [];
          sides.forEach((s, i) => {
            const c = VL.el('div', 'cell');
            c.style.setProperty('--c', C.tone(s.tone, i));
            c.style.setProperty('--d', (i * 0.08) + 's');
            C.rich(c, vals[i] == null ? '' : vals[i]);
            grid.appendChild(c);
            mine.push(c);
          });
          rowEls.push(mine);
        });
      }
      rowEls.forEach((mine, k) => mine.forEach((e) => C.setState(e, st[k])));
    }
    draw(v);
    return { update: draw, report: () => ({ sides: (cur.sides || []).length, rows: (cur.rows || []).length, active: C.active(cur) }) };
  }
  VL.register('compare', { mount });
})();
