// Which ready-made 3D models to show the AI for one part of the text (Omer, Dec 17: many small
// families, and send Gemini only what is relevant, so a request stays short however big the
// library grows). Works on the device, with no AI: each model has its Hebrew title, the Hebrew
// names of its parts and a list of `words` (Hebrew and English) a text about it would use
// (js/visual/model-names.js, made from frame/models/). The part's words are compared with them,
// Hebrew prefixes (ה, ו, ב, ל, מ, ש, כ) and endings (ים, ות, ה, ת, י) forgiven, and the models
// that score best are returned, at most `max`. Nothing fits = an empty list; the AI then builds
// its 3D scene from simple shapes, as before.

import { MODELS } from '../visual/model-names.js';

const PREFIX = /^[והבלמשכ]/;
const ENDINGS = ['ים', 'ות', 'יות', 'ה', 'ת', 'י', 's', 'es'];

/** a text → lower case words, Hebrew niqqud and punctuation gone */
export function wordsOf(text) {
  return String(text || '').toLowerCase().replace(/[\u0591-\u05C7]/g, '').replace(/[״"׳'`]/g, '')
    .split(/[^a-z0-9\u05D0-\u05EA]+/).filter(Boolean);
}

/** a word without its ending (plural, feminine ...), as well as itself */
function bare(w) {
  const out = new Set([w]);
  for (const e of ENDINGS) if (w.length - e.length >= 2 && w.endsWith(e)) out.add(w.slice(0, -e.length));
  return out;
}
/** the forms a word in the text may stand for: itself, without up to two prefixes, without an ending */
function forms(w) {
  const out = new Set([w]);
  let x = w;
  for (let i = 0; i < 2 && x.length > 3 && PREFIX.test(x); i++) { x = x.slice(1); out.add(x); }
  for (const f of [...out]) for (const b of bare(f)) out.add(b);
  return out;
}

// every model's words, ready for matching: [{ name, keys: [[word or phrase, weight]] }]
const TABLE = Object.entries(MODELS).map(([name, m]) => {
  const keys = new Map();
  const put = (s, wt) => {
    const k = wordsOf(s).join(' ');
    if (k.length >= 2 && !(keys.get(k) >= wt)) keys.set(k, wt);
  };
  put(m.title, 3);
  for (const w of m.words || []) put(w, 3);
  for (const p of Object.values(m.parts || {})) put(p, 1);
  put(name.replace(/_/g, ' '), 2);
  return { name, keys: [...keys] };
});

// a phrase of several words appears in the text, its first word perhaps with a prefix ("ממערכת השמש")
function phrase(flat, k) {
  if (flat.includes(' ' + k + ' ')) return true;
  const i = flat.indexOf(k.slice(k.indexOf(' ')));
  for (let at = i; at > 0; at = flat.indexOf(k.slice(k.indexOf(' ')), at + 1)) {
    const before = flat.slice(flat.lastIndexOf(' ', at - 1) + 1, at);
    if (forms(before).has(k.slice(0, k.indexOf(' ')))) return true;
  }
  return false;
}

/**
 * The models that fit a text, best first.
 * @param {string} text  the part being read (with its heading)
 * @param {number} [max] at most this many
 */
export function pickModels(text, max = 6) {
  const list = wordsOf(text);
  const seen = new Set();
  for (const w of list) for (const f of forms(w)) seen.add(f);
  const flat = ' ' + list.join(' ') + ' ';
  const scored = [];
  for (const { name, keys } of TABLE) {
    let score = 0, strong = 0;
    for (const [k, wt] of keys) {
      const hit = k.includes(' ') ? phrase(flat, k) : seen.has(k) || [...bare(k)].some((f) => f !== k && f.length >= 3 && seen.has(f));
      if (!hit) continue;
      score += wt;
      if (wt >= 3) strong++;
    }
    // a model needs one of its own words, or several of its parts' names, to count
    if (strong || score >= 3) scored.push({ name, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, max).map((s) => s.name);
}

/** The lines the AI is shown for these models: "name (title): part ids" */
export function modelLines(names) {
  return names.filter((n) => MODELS[n]).map((n) => n + ' (' + MODELS[n].title + '): ' + Object.keys(MODELS[n].parts).join(', ')).join('\n');
}
