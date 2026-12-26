// Splits a document into sections: the parts that each get their own picture.
// A heading starts a new section, and any section is cut at the next paragraph once it
// holds about WORDS words, so a long text gets many pictures (about as many as the hand-made
// capacitors lesson: Omer asked for at least that, Dec 12), not a few for everything.
// A cut never falls before a list item or a formula, which belong to what came before.
// In a story (story-detect.js) a long paragraph is also cut inside, at the end of a sentence (Omer, Dec 26):
// such a part says how many words of its block come before it ("word").
// Shared by the simple maker (providers/basic.js) and the AI maker (scene-maker.js),
// so section k means the same part of the text for both.

import { looksLikeStory } from './story-detect.js';
import { normalize } from '../visual/sync.js';

const STORY_WORDS = 40; // about the length of one moment of a story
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

/** A long story paragraph → its parts [{ word: words of the block before it, text }], cut at sentence ends. */
function cutParagraph(text) {
  const parts = [];
  let cur = '';
  let before = 0;
  const close = () => { if (cur.trim()) parts.push({ word: before, text: cur.trim() }); before += normalize(cur).split(' ').filter(Boolean).length; cur = ''; };
  for (const s of text.match(/[^.!?…]+[.!?…]*["״”'׳)]*\s*|[.!?…]+\s*/g) || [text]) { cur += s; if (wordCount(cur) >= STORY_WORDS) close(); }
  // a short ending stays with the part before it
  if (parts.length && wordCount(cur) < STORY_WORDS / 2) parts[parts.length - 1].text += ' ' + cur.trim();
  else close();
  return parts;
}

/** @returns {Array<{ k, title, at, end, text, word? }>} at = first block, end = after the last */
export function sections(doc) {
  const story = looksLikeStory(doc);
  const out = [];
  let cur = null;
  let heading = ''; // the last heading's words: a cut part keeps them as its title
  (doc.blocks || []).forEach((b, i) => {
    const long = cur && cur.words >= WORDS && b.type !== 'li' && b.type !== 'math';
    if (b.type === 'heading') heading = inlineText(b.inlines).trim();
    const parts = story && b.type !== 'heading' && wordCount(blockText(b)) > STORY_WORDS * 1.5 ? cutParagraph(blockText(b)) : [];
    if (parts.length > 1) {
      // what came just before (a heading, a short line) joins the first part
      const lead = cur && !long && cur.words < WORDS ? cur : null;
      if (lead) { lead.end = i + 1; lead.tail = parts[0].text; }
      parts.forEach((p, j) => { if (j || !lead) out.push({ title: heading, at: i, end: i + 1, words: WORDS, word: p.word, own: p.text }); });
      cur = out[out.length - 1];
      return;
    }
    if (b.type === 'heading' || !cur || cur.own || long) {
      cur = { title: heading, at: i, end: i + 1, words: 0 };
      out.push(cur);
    }
    cur.end = i + 1;
    cur.words += wordCount(blockText(b));
  });
  return out.map((s, k) => ({
    k, title: s.title, at: s.at, end: s.end, ...(s.word ? { word: s.word } : {}),
    text: s.own || doc.blocks.slice(s.at, s.end).map((b, i, all) => (s.tail && i === all.length - 1 ? s.tail : blockText(b))).filter((x) => x.trim()).join('\n\n'),
  }));
}
