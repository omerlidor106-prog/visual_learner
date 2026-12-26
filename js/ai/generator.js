// The one door through which the app gets pictures for a text. Everything that makes a
// visual plan (see js/visual/plan.js) sits behind this file:
//   makePlan:  the pictures shown at once, for the whole text: a ready-made lesson for
//              this exact text (lessons/), or else the simple built-in maker (a picture
//              per section from the text's own formulas and highlighted terms).
//   makeScene: a richer picture for one section, designed by Gemini with the person's own
//              key (see live/providers.js), within Google's limits (limits.js). Saved on the
//              device so it is never asked for twice.

import { cleanPlan } from '../visual/plan.js';
import { findPrepared } from './providers/prepared.js';
import { basicPlan } from './providers/basic.js';

export { sections } from './sections.js';
export { makeScene, testConnection, modelFor, savedScene } from './scene-maker.js';
export { makeCard, savedCard, withStory } from './story.js';
export { looksLikeStory } from './story-detect.js';
export { estimateCost, learnOutput, spentThisMonth, overLimit } from './cost.js';
export { paceFor } from './limits.js';
export { PROVIDERS, providerById, offered, resolveProvider, AiError } from './live/providers.js';
export { clearCache } from './cache.js';

/** @returns {Promise<{title, source, scenes}>} */
export async function makePlan({ doc, text }) {
  try {
    const ready = await findPrepared(text);
    if (ready) return cleanPlan({ ...ready, source: 'prepared' });
  } catch (e) { /* lessons list unreachable: fall back */ }
  return cleanPlan({ ...basicPlan(doc), source: 'basic' });
}
