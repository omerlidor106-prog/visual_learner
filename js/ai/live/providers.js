// The list of AI companies the app can use, each through its own small adapter with the
// same shape:
//   { id, label, keyPage, defaultModel, cheapModel, needsKey, available?(),
//     complete({ key, model, system, user, maxTokens, effort, tier, signal }) → { text, usage } }
// The app is independent of any one company: each person connects their own, and the
// use is billed to their own account (or plan). Keys stay on the person's device.

import { anthropic } from './anthropic.js';
import { openai } from './openai.js';
import { gemini } from './gemini.js';
import { claudeAccount, inClaudePage } from './claude-account.js';
import { tryout, tryoutOn } from './tryout.js';

export const PROVIDERS = [claudeAccount, anthropic, openai, gemini, tryout];

export const providerById = (id) => PROVIDERS.find((p) => p.id === id) || null;

/**
 * The ways to connect that work here. Inside a Claude page only the person's own Claude
 * account works (such a page may not call other websites); elsewhere, the key-based ones.
 */
export const offered = () => [...(inClaudePage() ? [claudeAccount] : PROVIDERS.filter((p) => p.needsKey)), ...(tryoutOn() ? [tryout] : [])];

/** The setting 'auto' means: the person's own Claude account inside a Claude page, otherwise none. */
export function resolveProvider(setting) {
  if (tryoutOn() && (setting === 'auto' || !setting)) return 'tryout';
  if (setting === 'auto' || !setting) return inClaudePage() ? 'claude-account' : 'none';
  return offered().some((p) => p.id === setting) ? setting : 'none';
}

export { AiError } from './http.js';
