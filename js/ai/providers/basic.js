// The simple built-in picture maker, with no AI: one picture per section of the text.
// A section with formulas shows its formulas big, one after another as they are read;
// otherwise the section's highlighted (bold) terms become cards that light up in turn.
// It is a stand-in so any text gets something until the live AI is connected.

const textOf = (inlines) => (inlines || []).map((x) => (x.t === 'text' ? x.text : x.t === 'math' ? x.tex : ' ')).join('').trim();

export function basicPlan(doc) {
  const sections = [];
  let cur = null;
  doc.blocks.forEach((b, i) => {
    if (b.type === 'heading' || !cur) {
      cur = { title: b.type === 'heading' ? textOf(b.inlines) : '', at: i, maths: [], terms: [] };
      sections.push(cur);
    }
    if (b.type === 'math') cur.maths.push({ tex: b.tex, at: i });
    for (const x of b.inlines || []) {
      if (x.t === 'text' && x.b && x.text.trim().length > 1 && cur.terms.length < 6 && !cur.terms.some((tm) => tm.text === x.text.trim())) {
        cur.terms.push({ text: x.text.trim().replace(/[:：]$/, ''), at: i });
      }
    }
  });
  const scenes = [];
  sections.forEach((s, k) => {
    const base = { id: 'sec' + k, title: s.title, at: { block: s.at } };
    if (s.maths.length) {
      scenes.push({ ...base, caption: '', visual: { kind: 'formula', tex: s.maths[0].tex },
        steps: s.maths.slice(1).map((m) => ({ at: { block: m.at }, visual: { tex: m.tex } })) });
    } else if (s.terms.length) {
      const cards = s.terms.map((tm, j) => ({ id: 'c' + j, big: tm.text }));
      scenes.push({ ...base, caption: '', visual: { kind: 'cards', cards, active: 'c0' },
        steps: s.terms.slice(1).map((tm, j) => ({ at: { block: tm.at }, visual: { active: 'c' + (j + 1) } })) });
    } else if (s.title) {
      scenes.push({ ...base, caption: '', visual: { kind: 'cards', cards: [{ id: 'c0', big: s.title }], active: 'c0' } });
    }
  });
  return { title: sections[0] ? sections[0].title : '', scenes };
}
