// Which ready-made 3D models to show the AI for one part of the text (Omer, Dec 17: many small
// families, and send Gemini only what is relevant, so a request stays short however big the
// library grows). Works on the device, with no AI: each model has its Hebrew title, the Hebrew
// names of its parts and a list of `words` (Hebrew and English) a text about it would use
// (js/visual/model-names.js, made from frame/models/). The part's words are compared with them
// (word-match.js: Hebrew prefixes and endings forgiven), and the models
// that score best are returned, at most `max`. Nothing fits = an empty list; the AI then builds
// its 3D scene from simple shapes, as before.

import { MODELS } from '../visual/model-names.js';

import { wordsOf, readText, hasKey } from './word-match.js';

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

/**
 * The models that fit a text, best first.
 * @param {string} text  the part being read (with its heading)
 * @param {number} [max] at most this many
 */
export function pickModels(text, max = 6) {
  const read = readText(text);
  const scored = [];
  for (const { name, keys } of TABLE) {
    let score = 0, strong = 0;
    for (const [k, wt] of keys) {
      const many = k.includes(' ');
      const hit = hasKey(read, k);
      if (!hit) continue;
      score += many ? wt + 2 : wt; // a phrase is surer than one word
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
