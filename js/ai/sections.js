// Splits a document into sections: the parts that each get their own picture.
// A heading starts a new section, and any section is cut at the next paragraph once it
// holds about WORDS words, so a long text gets many pictures (about as many as the hand-made
// capacitors lesson: Omer asked for at least that, Dec 12), not a few for everything.
// A cut never falls before a list item or a formula, which belong to what came before.
// Shared by the simple maker (providers/basic.js) and the AI maker (scene-maker.js),
// so section k means the same part of the text for both.

const WORDS = 30; // a section is cut at the next paragraph once it has this many words (Omer, Dec 12: no dead time; a paragraph of 30+ words gets its own picture)

export const inlineText = (inlines) => (inlines || []).map((x) => (x.t === 'text' ? x.text : x.t === 'math' ? '$' + x.tex + '$' : x.t === 'br' ? '\n' : '')).join('');

export function blockText(b) {
  if (!b) return '';
  if (b.type === 'math') return '$$' + b.tex + '$$';
  if (b.type === 'code') return b.text || '';
  if (b.type === 'table') return (b.rows || []).map((r) => r.map((c) => inlineText(c.inlines)).join(' | ')).join('\n');
  if (b.type === 'heading') return '#'.repeat(b.level || 2) + ' ' + inlineText(b.inlines);
  if (b.type === 'li') return '- ' + inlineText(b.inlines);
  return inlineText(b.inlines);
}

const wordCount = (text) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** @returns {Array<{ k, title, at, end, text }>} at = first block, end = after the last */
export function sections(doc) {
  const out = [];
  let cur = null;
  let heading = ''; // the last heading's words: a cut part keeps them as its title
  (doc.blocks || []).forEach((b, i) => {
    const long = cur && cur.words >= WORDS && b.type !== 'li' && b.type !== 'math';
    if (b.type === 'heading') heading = inlineText(b.inlines).trim();
    if (b.type === 'heading' || !cur || long) {
      cur = { title: heading, at: i, end: i + 1, words: 0 };
      out.push(cur);
    }
    cur.end = i + 1;
    cur.words += wordCount(blockText(b));
  });
  return out.map((s, k) => ({
    k, title: s.title, at: s.at, end: s.end,
    text: doc.blocks.slice(s.at, s.end).map(blockText).filter((x) => x.trim()).join('\n\n'),
  }));
}
