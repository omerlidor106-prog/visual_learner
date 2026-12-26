// The story card (Omer, Dec 26). Every part of a text is drawn in its own request, so in a story
// Gemini did not know who "he" is and drew the same person differently each time. For a text that
// looks like a story (story-detect.js) one short request first asks for the characters, their look
// and the places; the card is saved on the device and goes with every part (story-prompt.js), and
// the look is put into the scenes by the app itself (prompt.js), so it can't change on the way.
// No card (not a story, or no answer) = the text is drawn like any other.

import { providerById, AiError } from './live/providers.js';
import { modelsFor } from './scene-maker.js';
import { readJson } from './prompt.js';
import { cacheKey, getCached, putCached } from './cache.js';
import { limited, usedUp, timeLimit } from './limits.js';
import { addSpent, overLimit } from './cost.js';
import { startEntry, addTry, updateTry, endEntry } from './ai-log.js';
import { CARD_SYSTEM } from './story-prompt.js';

const MAX_TEXT = 15000; // characters of the story sent for its card
const MAX_TOKENS = 3000;
const keyOf = (text) => cacheKey({ mode: 'story card', level: 0 }, text);
const str = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
const list = (x) => (Array.isArray(x) ? x.filter((o) => o && typeof o === 'object') : []);

/** Gemini's card with only what the pictures use, or null when it is not a story. */
export function cleanCard(o) {
  if (!o || o.story === false) return null;
  const seen = new Set();
  const characters = list(o.characters).map((c, i) => {
    const out = { id: str(c.id, 30) || 'c' + i, name: str(c.name, 40), about: str(c.about, 80) };
    for (const k of ['who', 'icon', 'color', 'hair', 'skin']) if (c[k] != null && str(c[k], 30)) out[k] = str(c[k], 30);
    if (Array.isArray(c.wears) && c.wears.length) out.wears = c.wears.map((w) => str(w, 20)).slice(0, 5);
    return out;
  }).filter((c) => (seen.has(c.id) ? false : seen.add(c.id))).slice(0, 8);
  if (!characters.length) return null;
  const places = list(o.places).map((p) => ({ name: str(p.name, 40), place: str(p.place, 20) })).filter((p) => p.name && p.place).slice(0, 6);
  return { plot: str(o.plot, 400), characters, places };
}

/** The card saved for this text: a card, null (known not to be a story), or undefined (never asked). */
export async function savedCard(text) {
  const v = await getCached(await keyOf(text));
  return v ? v.card : undefined;
}

/**
 * The card of this text, asked for once. Rejects like makeScene does.
 * @returns {Promise<{ card: object|null, usage: object|null }>}
 */
export async function makeCard({ text, ai, signal, onSend, onWait }) {
  const keep = ai.provider !== 'tryout';
  const saved = keep ? await savedCard(text) : undefined;
  if (saved !== undefined) return { card: saved, usage: null };
  const p = providerById(ai.provider);
  if (!p) throw new AiError('key', 'no AI chosen');
  const user = 'The text:\n"""\n' + text.slice(0, MAX_TEXT) + '\n"""';
  let last = null;
  for (const model of modelsFor(ai, 1)) { // the light model first: it is quick and has the larger allowance
    if (usedUp(model)) { last = new AiError('daily', model + ': today\'s allowance is used up'); continue; }
    if (ai.paid && overLimit()) throw new AiError('limit', 'spending limit reached');
    const log = startEntry({ section: { k: 'story card', text }, request: { mode: 'story card' }, model, provider: ai.provider });
    const timeoutMs = timeLimit(model, MAX_TOKENS) * 1000;
    const tr = addTry(log, { userPrompt: user, maxTokens: MAX_TOKENS, timeoutMs, pending: true });
    const t0 = Date.now();
    try {
      const r = await limited({ ai, model, signal, onWait, onSend, send: () => p.complete({ key: ai.key, model, signal, system: CARD_SYSTEM, user, maxTokens: MAX_TOKENS, timeoutMs }) });
      updateTry(log, tr, { ms: Date.now() - t0, raw: r.text, usage: r.usage });
      if (ai.paid) addSpent(model, r.usage);
      const a = r.text.indexOf('{');
      if (a < 0) throw new AiError('bad', 'no JSON in the story card');
      const card = cleanCard(readJson(r.text.slice(a, r.text.lastIndexOf('}') + 1 || undefined)));
      endEntry(log, 'ok');
      if (keep) await putCached(await keyOf(text), { card });
      return { card, usage: r.usage };
    } catch (e) {
      updateTry(log, tr, { ms: Date.now() - t0, raw: tr.raw || (e && e.raw) });
      endEntry(log, 'failed', { error: { kind: e && e.kind, message: String((e && e.message) || e) } });
      if (e && (e.name === 'AbortError' || e.kind === 'key' || e.kind === 'limit')) throw e;
      last = e;
    }
  }
  throw last || new AiError('net', 'no model');
}

/** Each section with what a part of this story needs to know: { card, before }. */
export function withStory(sections, card) {
  return sections.map((s, i) => ({ ...s, story: { card, before: i ? sections[i - 1].text.split(/\s+/).slice(-60).join(' ') : '' } }));
}
