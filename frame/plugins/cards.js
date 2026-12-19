// Picture type "cards": a few cards side by side, such as the symbols of a topic
// (q, V, C with their names and units). The card being talked about lights up.
//
// visual = { kind: 'cards', columns?: 2, active?: id or [ids],
//   cards: [{ id, big, tex?: true (big is a formula), title?, sub?, color? }] }
(function () {
  function fill(card, c) {
    card.textContent = '';
    const big = VL.el('div', 'big');
    if (c.tex) VL.tex(big, c.big, false); else VL.concept.rich(big, c.big || '');
    if (c.color) big.style.color = VL.adapt(c.color, 'ink');
    card.appendChild(big);
    if (c.title) { const t = VL.el('div', 'title'); VL.concept.rich(t, c.title); card.appendChild(t); }
    if (c.sub) { const t = VL.el('div', 'sub'); VL.concept.rich(t, c.sub); card.appendChild(t); }
  }

  function mount(el, v) {
    const grid = VL.el('div', 'vl-cards');
    el.appendChild(grid);
    const cards = new Map(); // id → { node, json }

    function draw(v) {
      grid.style.setProperty('--cols', v.columns || Math.min(3, Math.max(1, (v.cards || []).length)));
      const active = [].concat(v.active == null ? [] : v.active).map(String);
      grid.classList.toggle('has-active', active.length > 0);
      const seen = new Set();
      (v.cards || []).forEach((c, i) => {
        const id = String(c.id != null ? c.id : i);
        seen.add(id);
        let rec = cards.get(id);
        const json = JSON.stringify(c);
        if (!rec) {
          rec = { node: VL.el('div', 'vl-card new'), json: '' };
          cards.set(id, rec);
          VL.raf(() => VL.raf(() => rec.node.classList.remove('new')));
          setTimeout(() => rec.node.classList.remove('new'), 300);
        }
        if (rec.json !== json) { fill(rec.node, c); rec.json = json; }
        rec.node.classList.toggle('on', active.includes(id));
        grid.appendChild(rec.node);
      });
      for (const [id, rec] of cards) if (!seen.has(id)) { rec.node.remove(); cards.delete(id); }
    }
    draw(v);
    return { update: draw };
  }

  VL.register('cards', { mount });
})();
