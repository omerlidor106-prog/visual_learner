// Splits a document into sections: the parts that each get their own picture.
// A heading starts a new section; a long stretch without headings is cut every few
// paragraphs, so every part of the text gets its own picture, not one for everything.
// Shared by the simple maker (providers/basic.js) and the AI maker (scene-maker.js),
// so section k means the same part of the text for both.

const MAX_BLOCKS = 6; // a section without headings is cut after this many blocks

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

/** @returns {Array<{ k, title, at, end, text }>} at = first block, end = after the last */
export function sections(doc) {
  const out = [];
  let cur = null;
  (doc.blocks || []).forEach((b, i) => {
    const long = cur && !cur.heading && i - cur.at >= MAX_BLOCKS && b.type !== 'li' && b.type !== 'math';
    if (b.type === 'heading' || !cur || long) {
      cur = { title: b.type === 'heading' ? inlineText(b.inlines).trim() : '', heading: b.type === 'heading', at: i, end: i + 1 };
      out.push(cur);
    }
    cur.end = i + 1;
  });
  return out.map((s, k) => ({
    k, title: s.title, at: s.at, end: s.end,
    text: doc.blocks.slice(s.at, s.end).map(blockText).filter((x) => x.trim()).join('\n\n'),
  }));
}
