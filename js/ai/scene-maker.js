// Asks Gemini for one section's picture: first looks in the saved pictures, then sends the
// request through the rate limits (limits.js), reads and checks the answer, counts what it
// cost when the key is paid (cost.js), and saves it. Simple levels use the cheaper model.
// When a model's daily allowance is used up, or Google says it is overloaded even after a
// short wait, the same picture is asked of the other model (Omer's report, Dec 12: the main
// model allows only 20 requests a day on a free key; the light one many more).
// Every request and its raw answer go into the device's AI log (ai-log.js) for the report.
// Every request has a time limit (limits.js timeLimit); one that runs past it ('slow') is
// given up and the other model is asked; a model that was slow a short while ago is asked
// last (Omer's report from his phone, Dec 13: requests that never answered stopped the building).

import { providerById, AiError } from './live/providers.js';
import { systemFor, userPrompt, parseScene, toScene } from './prompt.js';
import { cleanPlan } from '../visual/plan.js';
import { cacheKey, getCached, putCached } from './cache.js';
import { limited, usedUp, isSlow, timeLimit } from './limits.js';
import { addSpent, overLimit } from './cost.js';
import { startEntry, addTry, updateTry, endEntry } from './ai-log.js';

const MAX_TOKENS = { 1: 4000, 2: 5000, 3: 7000, 4: 9000 };

/**
 * @param {{ section, request: { mode: 'upTo' | 'exactly', level }, ai: { provider, key, model, paid }, signal,
 *           onRetry?: (why: string) => void, onSend?: () => void, onWait?: (secs: number) => void }} o
 * @returns {Promise<{ scene, usage, cached }>}
 */
export async function makeScene({ section, request, ai, signal, onRetry, onSend, onWait }) {
  const keep = ai.provider !== 'tryout'; // the try-out's stand-in pictures are never kept
  const key = await keyOf(section, request);
  const saved = keep && await getCached(key);
  if (saved) return { scene: saved, usage: null, cached: true };

  const p = providerById(ai.provider);
  if (!p) throw new AiError('key', 'no AI chosen');
  let last = null;
  // a model that ran past its time limit a short while ago goes last (stable order otherwise)
  const order = modelsFor(ai, request.level).map((m, i) => [m, i]).sort((a, b) => (isSlow(a[0]) - isSlow(b[0])) || a[1] - b[1]).map((x) => x[0]);
  for (const model of order) {
    if (usedUp(model)) { last = new AiError('daily', model + ': today\'s allowance is used up'); continue; }
    try {
      const made = await makeWith(model, { section, request, ai, signal, onRetry, onSend, onWait, p });
      if (keep) await putCached(key, made.scene);
      return made;
    } catch (e) {
      // this model can't now: the next one (if any) gets the same request
      if (e && (e.kind === 'daily' || e.kind === 'busy' || e.kind === 'slow')) { last = e; continue; }
      throw e;
    }
  }
  throw last || new AiError('net', 'no model');
}

async function makeWith(model, { section, request, ai, signal, onRetry, onSend, onWait, p }) {
  const log = startEntry({ section, request, model, provider: ai.provider }); // for the report to send (the key is never in it)
  // The second request is worded differently on purpose: an identical request can come back
  // as the very same answer straight away.
  const ask = async (again) => {
    if (ai.paid && overLimit()) throw new AiError('limit', 'spending limit reached');
    const user = userPrompt(section, request) + (again ? '\n\nYour previous answer could not be read as JSON (' + again + '). Answer again with one complete, valid JSON object only: escape every " inside a text as \\", no comments, and keep it short enough to finish.' : '');
    const maxTokens = MAX_TOKENS[request.level] || 8000;
    const t0 = Date.now();
    const timeoutMs = timeLimit(model, maxTokens) * 1000;
    // each request that really goes out is written down at once, still open, and finished when
    // it ends (Dec 13: a request that never ended left no trace in the report)
    const send = async () => {
      const sentAt = Date.now();
      const tr = log ? addTry(log, { userPrompt: user, maxTokens, timeoutMs, waitedMs: sentAt - t0, pending: true }) : null;
      try {
        const out = await p.complete({ key: ai.key, model, signal, system: systemFor(section, request), user, maxTokens, timeoutMs });
        if (tr) updateTry(log, tr, { ms: Date.now() - sentAt, raw: out.text, usage: out.usage, finish: out.finish });
        return out;
      } catch (e) {
        if (tr) updateTry(log, tr, { ms: Date.now() - sentAt, error: { kind: e && e.kind, message: String((e && e.message) || e), away: !!(e && e.away) || undefined }, raw: e && e.raw, usage: e && e.usage });
        throw e;
      }
    };
    const r = await limited({ ai, model, signal, onWait, onSend, send });
    if (ai.paid) addSpent(model, r.usage);
    return r;
  };
  try {
    let r = await ask();
    let o;
    // An answer that can't be read even with small repairs is asked for once more.
    try { o = parseScene(r.text); } catch (e) {
      if (log) log.readError = String(e.message);
      if (onRetry) onRetry(e.message);
      r = await ask(String(e.message).slice(0, 120));
      try { o = parseScene(r.text); } catch (e2) { throw new AiError('bad', e2.message); }
    }
    const scene = cleanPlan({ scenes: [toScene(o, section, request.level)] }).scenes[0];
    if (!scene) throw new AiError('bad', 'picture not usable');
    if (log) endEntry(log, 'ok', { scene });
    return { scene, usage: r.usage, cached: false };
  } catch (e) {
    if (log) endEntry(log, 'failed', { error: { kind: e && e.kind, message: String((e && e.message) || e) } });
    throw e;
  }
}

/** The model a picture of this level is made with: the one the person chose, else the
 * cheaper model for levels 1–2 and the main one for 3–4. */
export function modelFor(ai, level) {
  const p = providerById(ai.provider);
  if (!p) return '';
  return ai.model || (level <= 2 ? p.cheapModel : p.defaultModel) || p.defaultModel;
}

/** The models to try, in order: the one for this level, then the other one. */
export function modelsFor(ai, level) {
  const p = providerById(ai.provider);
  const first = modelFor(ai, level);
  if (!p) return [first];
  const other = first === p.defaultModel ? p.cheapModel : p.defaultModel;
  return other && other !== first ? [first, other] : [first];
}

// a story's part is remembered with its card: the same words in another story are another picture
const keyOf = (section, request) => cacheKey(request, section.text + (section.story ? '\n#story ' + JSON.stringify(section.story) : ''));

/** The saved picture for this request, if one was made before (no AI is asked). */
export async function savedScene(section, request) {
  return getCached(await keyOf(section, request));
}

/** A tiny request that checks the key works (costs a few tokens). */
export async function testConnection(ai) {
  const p = providerById(ai.provider);
  if (!p) throw new AiError('key', 'no AI chosen');
  const model = ai.model || p.cheapModel || p.defaultModel;
  const r = await limited({ ai, model, send: () => p.complete({ key: ai.key, model, system: 'Answer with JSON only.', user: 'Reply {"ok":true}', maxTokens: 300, timeoutMs: 30000 }) });
  return r.usage;
}
