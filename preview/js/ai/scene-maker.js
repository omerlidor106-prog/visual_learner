// Asks the chosen AI for one section's picture: first looks in the saved pictures, then
// calls the AI company the person connected (with their own key or Claude account), reads
// and checks the answer, and saves it. Simple levels use the company's cheaper model.

import { providerById, AiError } from './live/providers.js';
import { systemPrompt, userPrompt, parseScene, toScene } from './prompt.js';
import { cleanPlan } from '../visual/plan.js';
import { cacheKey, getCached, putCached } from './cache.js';

const MAX_TOKENS = { 1: 4000, 2: 5000, 3: 7000, 4: 9000 };

/**
 * @param {{ section, request: { mode: 'upTo' | 'exactly', level }, ai: { provider, key, model }, signal }} o
 * @returns {Promise<{ scene, usage, cached }>}
 */
export async function makeScene({ section, request, ai, signal }) {
  const key = await cacheKey(request, section.text);
  const saved = await getCached(key);
  if (saved) return { scene: saved, usage: null, cached: true };

  const p = providerById(ai.provider);
  if (!p) throw new AiError('key', 'no AI chosen');
  const simple = request.level <= 2;
  const model = ai.model || (simple ? p.cheapModel : p.defaultModel) || p.defaultModel;
  const r = await p.complete({
    key: ai.key, model, signal,
    system: systemPrompt(), user: userPrompt(section, request),
    maxTokens: MAX_TOKENS[request.level] || 8000,
    effort: 'low', tier: simple ? 'quick' : 'default',
  });
  let o;
  try { o = parseScene(r.text); } catch (e) { throw new AiError('bad', e.message); }
  const scene = cleanPlan({ scenes: [toScene(o, section, request.level)] }).scenes[0];
  if (!scene) throw new AiError('bad', 'picture not usable');
  await putCached(key, scene);
  return { scene, usage: r.usage, cached: false };
}

/** A tiny request that checks the key works (costs a few tokens). */
export async function testConnection(ai) {
  const p = providerById(ai.provider);
  if (!p) throw new AiError('key', 'no AI chosen');
  const r = await p.complete({ key: ai.key, model: ai.model || p.cheapModel || p.defaultModel, system: 'Answer with JSON only.', user: 'Reply {"ok":true}', maxTokens: 300, effort: 'low', tier: 'quick' });
  return r.usage;
}
