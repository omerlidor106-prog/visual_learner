// Asks Gemini for one section's picture: first looks in the saved pictures, then sends the
// request through the rate limits (limits.js), reads and checks the answer, counts what it
// cost when the key is paid (cost.js), and saves it. Simple levels use the cheaper model.

import { providerById, AiError } from './live/providers.js';
import { systemPrompt, userPrompt, parseScene, toScene } from './prompt.js';
import { cleanPlan } from '../visual/plan.js';
import { cacheKey, getCached, putCached } from './cache.js';
import { limited } from './limits.js';
import { addSpent, overLimit } from './cost.js';

const MAX_TOKENS = { 1: 4000, 2: 5000, 3: 7000, 4: 9000 };

/**
 * @param {{ section, request: { mode: 'upTo' | 'exactly', level }, ai: { provider, key, model, paid }, signal,
 *           onRetry?: (why: string) => void, onSend?: () => void, onWait?: (secs: number) => void }} o
 * @returns {Promise<{ scene, usage, cached }>}
 */
export async function makeScene({ section, request, ai, signal, onRetry, onSend, onWait }) {
  const keep = ai.provider !== 'tryout'; // the try-out's stand-in pictures are never kept
  const key = await cacheKey(request, section.text);
  const saved = keep && await getCached(key);
  if (saved) return { scene: saved, usage: null, cached: true };

  const p = providerById(ai.provider);
  if (!p) throw new AiError('key', 'no AI chosen');
  const model = modelFor(ai, request.level);
  // The second request is worded differently on purpose: an identical request can come back
  // as the very same answer straight away.
  const ask = async (again) => {
    if (ai.paid && overLimit()) throw new AiError('limit', 'spending limit reached');
    const r = await limited({
      ai, model, signal, onSend, onWait,
      send: () => p.complete({
        key: ai.key, model, signal,
        system: systemPrompt(), user: userPrompt(section, request) + (again ? '\n\nYour previous answer could not be read as JSON (' + again + '). Answer again with one complete, valid JSON object only: escape every " inside a text as \\", no comments, and keep it short enough to finish.' : ''),
        maxTokens: MAX_TOKENS[request.level] || 8000,
      }),
    });
    if (ai.paid) addSpent(model, r.usage);
    return r;
  };
  let r = await ask();
  let o;
  // An answer that can't be read even with small repairs is asked for once more.
  try { o = parseScene(r.text); } catch (e) {
    if (onRetry) onRetry(e.message);
    r = await ask(String(e.message).slice(0, 120));
    try { o = parseScene(r.text); } catch (e2) { throw new AiError('bad', e2.message); }
  }
  const scene = cleanPlan({ scenes: [toScene(o, section, request.level)] }).scenes[0];
  if (!scene) throw new AiError('bad', 'picture not usable');
  if (keep) await putCached(key, scene);
  return { scene, usage: r.usage, cached: false };
}

/** The model a picture of this level is made with: the one the person chose, else the
 * cheaper model for levels 1–2 and the main one for 3–4. */
export function modelFor(ai, level) {
  const p = providerById(ai.provider);
  if (!p) return '';
  return ai.model || (level <= 2 ? p.cheapModel : p.defaultModel) || p.defaultModel;
}

/** The saved picture for this request, if one was made before (no AI is asked). */
export async function savedScene(section, request) {
  return getCached(await cacheKey(request, section.text));
}

/** A tiny request that checks the key works (costs a few tokens). */
export async function testConnection(ai) {
  const p = providerById(ai.provider);
  if (!p) throw new AiError('key', 'no AI chosen');
  const model = ai.model || p.cheapModel || p.defaultModel;
  const r = await limited({ ai, model, send: () => p.complete({ key: ai.key, model, system: 'Answer with JSON only.', user: 'Reply {"ok":true}', maxTokens: 300 }) });
  return r.usage;
}
