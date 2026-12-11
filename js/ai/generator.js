// The one door through which the app asks for pictures for a text. Everything that
// makes a visual plan (see js/visual/plan.js) sits behind this file, so swapping in a
// live AI later means adding one provider here, without touching the screen or reader.
//
// Order of trying:
//   1. a ready-made lesson for this exact text (lessons/), drawn carefully by hand;
//   2. (later) a live AI that designs pictures for any text: not connected yet, because
//      it needs a paid account and key that only Omer can decide on;
//   3. the simple built-in maker: a picture per section from the text's own formulas
//      and highlighted terms, so any text gets something.

import { cleanPlan } from '../visual/plan.js';
import { findPrepared } from './providers/prepared.js';
import { basicPlan } from './providers/basic.js';

/** @returns {Promise<{title, source, scenes}>} */
export async function makePlan({ doc, text }) {
  try {
    const ready = await findPrepared(text);
    if (ready) return cleanPlan({ ...ready, source: 'prepared' });
  } catch (e) { /* lessons list unreachable: fall back */ }
  return cleanPlan({ ...basicPlan(doc), source: 'basic' });
}
