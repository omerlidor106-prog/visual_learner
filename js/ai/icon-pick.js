// Which illustrations to show the AI for one part of the text (Omer, Dec 17: the full list of
// ~470 names went with every request; now only those that fit the part go, so a request is
// shorter and the AI's choice more exact). Works on the device with no AI: each illustration's
// Hebrew words (js/visual/icon-words.js) and English name are compared with the part's words
// (word-match.js). The answer: the illustrations that fit, best first, then a small general set
// that suits any text (people, arrows, yes/no, time ...). At most `max` names.

import { ICON_NAMES } from '../visual/icon-names.js';
import { ICON_WORDS } from '../visual/icon-words.js';
import { wordsOf, readText, hasKey } from './word-match.js';

// always offered: they fit almost any study text
export const CORE = ['person', 'busts-in-silhouette', 'speech-balloon', 'thought-balloon', 'light-bulb',
  'check-mark-button', 'cross-mark', 'warning', 'red-question-mark', 'calendar', 'hourglass-not-done',
  'right-arrow', 'up-arrow', 'down-arrow', 'counterclockwise-arrows-button', 'books', 'gear',
  'magnifying-glass-tilted-left', 'globe-with-meridians', 'house', 'handshake', 'trophy', 'bullseye',
  'chart-increasing', 'chart-decreasing', 'thumbs-up', 'thumbs-down', 'star'];

// for a part of a story: people's feelings and everyday things instead of charts and gears
const STORY_CORE = ['house', 'door', 'window', 'bed', 'chair', 'deciduous-tree', 'red-heart', 'broken-heart', 'envelope', 'key', 'open-book', 'candle', 'wrapped-gift', 'backpack', 'dog', 'cat', 'bird', 'sailboat', 'star'];

const SKIP = new Set(['with', 'and', 'of', 'in', 'face', 'button', 'tilted', 'left', 'showing', 'high', 'mark', 'red', 'place']);

// the field (pack) each name is listed under first, and every name once
const FIELD = {};
for (const [dom, names] of Object.entries(ICON_NAMES)) for (const n of names) if (!FIELD[n]) FIELD[n] = dom;

// every illustration's keys: [[word or phrase, weight]]
const TABLE = Object.keys(FIELD).map((name) => {
  const keys = new Map();
  const put = (s, wt) => { const k = wordsOf(s).join(' '); if (k.length >= 2 && !(keys.get(k) >= wt)) keys.set(k, wt); };
  for (const w of String(ICON_WORDS[name] || '').split(',')) put(w, w.trim().includes(' ') ? 4 : 3);
  put(name.replace(/-/g, ' '), 3);
  for (const w of name.split('-')) if (w.length >= 4 && !SKIP.has(w)) put(w, 1);
  return { name, keys: [...keys] };
});

/**
 * The illustration names to offer for a part of the text.
 * @param {string} text  the part being read (with its heading)
 * @param {number} [max] at most this many names
 * @param {boolean} [story] a part of a story
 */
export function pickIcons(text, max = 50, story = false) {
  const core = story ? STORY_CORE : CORE;
  const read = readText(text);
  const scored = [];
  for (const { name, keys } of TABLE) {
    let score = 0;
    for (const [k, wt] of keys) if (hasKey(read, k)) score += wt;
    if (score >= 3) scored.push({ name, score });
  }
  scored.sort((a, b) => b.score - a.score);
  const out = [];
  const add = (n) => { if (out.length < max && FIELD[n] && !out.includes(n)) out.push(n); };
  scored.slice(0, max - core.length).forEach((s) => add(s.name));
  core.forEach(add);
  return out;
}
