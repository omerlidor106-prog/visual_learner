// Matching a part of the text against lists of words, on the device and with no AI (Omer,
// Dec 17: send Gemini only what fits the part being read). Shared by model-pick.js (which 3D
// models) and icon-pick.js (which illustrations). Hebrew prefixes (ו ה ב ל מ ש כ, up to two)
// and endings (ים, ות, ה, ת, י; English s, es) are forgiven, so "ובמגנטים" finds "מגנט".

const PREFIX = /^[והבלמשכ]/;
const ENDINGS = ['ים', 'ות', 'יות', 'ה', 'ת', 'י', 's', 'es'];

/** a text → lower case words, Hebrew niqqud and punctuation gone */
export function wordsOf(text) {
  return String(text || '').toLowerCase().replace(/[\u0591-\u05C7]/g, '').replace(/[״"׳'`]/g, '')
    .split(/[^a-z0-9\u05D0-\u05EA]+/).filter(Boolean);
}

/** a word without its ending (plural, feminine ...), as well as itself */
export function bare(w) {
  const out = new Set([w]);
  for (const e of ENDINGS) if (w.length - e.length >= 2 && w.endsWith(e)) out.add(w.slice(0, -e.length));
  return out;
}

/** the forms a word in the text may stand for: itself, without up to two prefixes, without an ending */
export function forms(w) {
  const out = new Set([w]);
  let x = w;
  for (let i = 0; i < 2 && x.length > 3 && PREFIX.test(x); i++) { x = x.slice(1); out.add(x); }
  if (w.length === 3 && w[0] === 'ה') out.add(w.slice(1)); // הלב, הדם, היד: "the" before a short word
  for (const f of [...out]) for (const b of bare(f)) out.add(b);
  return out;
}

// small words that look like another word without its ending: ליד (beside) is not לידה (birth)
const SMALL = new Set(['ליד', 'אבל', 'אחרי', 'לפני', 'כדי', 'עדיין']);

/** A text made ready for matching: its words and every form they may stand for. */
export function readText(text) {
  const list = wordsOf(text);
  const seen = new Set();
  for (const w of list) if (!SMALL.has(w)) for (const f of forms(w)) seen.add(f);
  return { list, seen };
}

// a phrase of several words appears in the text, each word perhaps with a prefix or an ending
// ("ממערכת השמש" for "מערכת השמש", "שרשרת המזון" for "שרשרת מזון")
function phrase(list, k) {
  const ks = k.split(' ');
  const fits = (w, kw) => { const f = forms(w); return f.has(kw) || [...bare(kw)].some((x) => x.length >= 3 && f.has(x)); };
  for (let i = 0; i + ks.length <= list.length; i++) if (ks.every((kw, j) => fits(list[i + j], kw))) return true;
  return false;
}

/** Is this key (one word, or a phrase in words joined by spaces) in the text read by readText? */
export function hasKey(read, k) {
  if (k.includes(' ')) return phrase(read.list, k);
  return read.seen.has(k) || [...bare(k)].some((f) => f !== k && f.length >= 3 && read.seen.has(f));
}
