// The simple built-in picture maker, with no AI: one picture per section of the text
// (see ../sections.js). A section with formulas shows its formulas big, one after
// another as they are read; otherwise the section's highlighted (bold) terms become
// cards that light up in turn. It shows at once, before (or without) any AI picture.

import { sections, inlineText } from '../sections.js';

export function basicPlan(doc) {
  const scenes = [];
  for (const s of sections(doc)) {
    const maths = [];
    const terms = [];
    for (let i = s.at; i < s.end; i++) {
      const b = doc.blocks[i];
      if (b.type === 'math') maths.push({ tex: b.tex, at: i });
      for (const x of b.inlines || []) {
        const word = x.t === 'text' && x.b ? x.text.trim().replace(/[:：]$/, '') : '';
        if (word.length > 1 && terms.length < 6 && s.text.includes(word) && !terms.some((tm) => tm.text === word)) terms.push({ text: word, at: i });
      }
    }
    const base = { id: 'sec' + s.k, title: s.title, caption: '', at: { block: s.at, word: s.word }, section: s.k };
    if (maths.length) {
      scenes.push({ ...base, visual: { kind: 'formula', tex: maths[0].tex },
        steps: maths.slice(1).map((m) => ({ at: { block: m.at }, visual: { tex: m.tex } })) });
    } else if (terms.length) {
      scenes.push({ ...base, visual: { kind: 'cards', cards: terms.map((tm, j) => ({ id: 'c' + j, big: tm.text })), active: 'c0' },
        steps: terms.slice(1).map((tm, j) => ({ at: { block: tm.at }, visual: { active: 'c' + (j + 1) } })) });
    } else {
      const big = s.title || (s.word ? s.text : inlineText((doc.blocks[s.at] || {}).inlines)).trim().split(/\s+/).slice(0, 4).join(' ');
      if (big) scenes.push({ ...base, visual: { kind: 'cards', cards: [{ id: 'c0', big }], active: 'c0' } });
    }
  }
  const first = sections(doc)[0];
  return { title: first ? first.title : '', scenes };
}
