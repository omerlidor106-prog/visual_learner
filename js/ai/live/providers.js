// The AI the app uses: Google Gemini with the person's own key (live/gemini.js). The
// try-out stand-in (live/tryout.js) is offered only with ?tryout=1, for testing.
// Each adapter has the same shape:
//   { id, label, keyPage, defaultModel, cheapModel, needsKey,
//     complete({ key, model, system, user, maxTokens, signal }) → { text, usage } }
// Keys stay on the person's device and go only to Google.

import { gemini } from './gemini.js';
import { tryout, tryoutOn } from './tryout.js';

export const PROVIDERS = [gemini, tryout];

export const providerById = (id) => PROVIDERS.find((p) => p.id === id) || null;

/** The ways to connect offered in Settings. */
export const offered = () => [gemini, ...(tryoutOn() ? [tryout] : [])];

/** Gemini, unless the address asks for the try-out (and Gemini wasn't chosen by hand).
 *  Old settings from before Dec 12 (Claude, ChatGPT) also mean Gemini now. */
export function resolveProvider(setting) {
  if (tryoutOn() && setting !== 'gemini') return 'tryout';
  return 'gemini';
}

export { AiError } from './http.js';
