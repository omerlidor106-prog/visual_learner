// The AI layer without any real AI: the Gemini adapter is fed a recorded-style answer
// through a stand-in fetch, and the prompt reader, sections, saved pictures, Google's limits
// (wait and retry, the daily allowance) and the spending limit are checked. Nothing here
// costs money or needs a key.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const store = {};
globalThis.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
const { gemini } = await import('../js/ai/live/gemini.js');
const { parseScene, toScene, guessLevel, systemPrompt, userPrompt, readJson } = await import('../js/ai/prompt.js');
const { sections } = await import('../js/ai/sections.js');
const { cacheKey } = await import('../js/ai/cache.js');
const { makeScene } = await import('../js/ai/scene-maker.js');
const { limited, resetLimits, paceFor } = await import('../js/ai/limits.js');
const { AiError } = await import('../js/ai/live/http.js');
const { settings } = await import('../js/app/settings.js');
const { overLimit, spentThisMonth, addSpent } = await import('../js/ai/cost.js');

const SCENE = { level: 2, title: 'זרם', caption: 'אלקטרונים זורמים', visual: { kind: 'diagram', items: [{ id: 'w', shape: 'line', x1: 0, y1: 0, x2: 10, y2: 0, flow: true }] },
  steps: [{ from: 'the battery pushes', visual: { items: [{ id: 'w', glow: true }] } }, { from: 'words that are not there', visual: {} }] };

function fakeFetch(status, body, seen) {
  globalThis.fetch = async (url, init) => {
    seen.push({ url, init, body: JSON.parse(init.body) });
    return { ok: status < 400, status, statusText: 'x', headers: { get: () => null }, json: async () => body };
  };
}

test('Gemini adapter: request shape, answer, blocked answers', async () => {
  const seen = [];
  fakeFetch(200, { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'thinking', thought: true }, { text: '{"b":2}' }] } }], usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 2, thoughtsTokenCount: 4 } }, seen);
  const r = await gemini.complete({ key: 'k', model: 'gemini-3.8-flash', system: 'S', user: 'U' });
  assert.equal(r.text, '{"b":2}');
  assert.equal(r.usage.output, 6); // thinking is billed as output
  assert.match(seen[0].url, /models\/gemini-3\.8-flash:generateContent$/);
  assert.equal(seen[0].init.headers['x-goog-api-key'], 'k');
  fakeFetch(200, { promptFeedback: { blockReason: 'SAFETY' } }, seen);
  await assert.rejects(gemini.complete({ key: 'k', model: 'gemini-3.8-flash', system: 'S', user: 'U' }), (e) => e.kind === 'refused');
  await assert.rejects(gemini.complete({ key: 'k', model: '../evil', system: 'S', user: 'U' }), (e) => e.kind === 'bad');
});

test('Gemini: thinking set to low on Gemini 3, and the limits Google answers with', async () => {
  const seen = [];
  fakeFetch(200, { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: '{}' }] } }] }, seen);
  await gemini.complete({ key: 'k', model: 'gemini-3.5-flash-lite', system: 'S', user: 'U' });
  assert.equal(seen[0].body.generationConfig.thinkingConfig.thinkingLevel, 'low');
  assert.equal(seen[0].body.generationConfig.responseMimeType, 'application/json');
  const limit = (quotaId, delay) => ({ error: { message: 'Resource exhausted', details: [
    { '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId }] },
    { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: delay }] } });
  fakeFetch(429, limit('GenerateRequestsPerMinutePerProjectPerModel-FreeTier', '17s'), seen);
  await assert.rejects(gemini.complete({ key: 'k', model: 'gemini-3.8-flash', system: 'S', user: 'U' }), (e) => e.kind === 'quota' && e.retryAfter === 17);
  fakeFetch(429, limit('GenerateRequestsPerDayPerProjectPerModel-FreeTier', '3600s'), seen);
  await assert.rejects(gemini.complete({ key: 'k', model: 'gemini-3.8-flash', system: 'S', user: 'U' }), (e) => e.kind === 'daily');
  fakeFetch(400, { error: { message: 'API key not valid. Please pass a valid API key.' } }, seen);
  await assert.rejects(gemini.complete({ key: 'bad', model: 'gemini-3.8-flash', system: 'S', user: 'U' }), (e) => e.kind === 'key');
  await assert.rejects(gemini.complete({ key: '', model: 'gemini-3.8-flash', system: 'S', user: 'U' }), (e) => e.kind === 'key');
});

test('a per-minute limit is waited out and sent again; a daily one is not', async () => {
  resetLimits();
  let calls = 0;
  const waits = [];
  const r = await limited({ ai: { provider: 'gemini', paid: true }, model: 'm-test', onWait: (s) => waits.push(s),
    send: async () => { calls++; if (calls === 1) throw new AiError('quota', 'slow down', 1); return 'ok'; } });
  assert.equal(r, 'ok');
  assert.equal(calls, 2);
  assert.deepEqual(waits, [3]); // Google's 1 s (2 s at least), plus a second to be safe
  calls = 0;
  await assert.rejects(limited({ ai: { provider: 'gemini', paid: true }, model: 'm-test2',
    send: async () => { calls++; throw new AiError('daily', 'used up'); } }), (e) => e.kind === 'daily');
  assert.equal(calls, 1);
  // a free key: the main model is spaced out more than the light one
  assert.equal(paceFor({ provider: 'gemini' }, 'gemini-3.8-flash').gap, 12);
  assert.equal(paceFor({ provider: 'gemini' }, 'gemini-3.5-flash-lite').gap, 4);
});

test('a paid key counts what it spends and stops at the month\'s limit', () => {
  settings.set('aiPaid', true);
  settings.set('aiLimit', 0.001);
  assert.equal(overLimit(), false);
  addSpent('gemini-3.8-flash', { input: 1e6, output: 1e6 });
  assert.ok(spentThisMonth() > 0.001);
  assert.equal(overLimit(), true);
  settings.set('aiPaid', false);
  assert.equal(overLimit(), false); // a free key spends nothing
  settings.set('aiSpent', { month: '', dollars: 0 });
});

test('reading the AI\'s answer: fences tolerated, wrong steps dropped, level kept within limits', () => {
  const o = parseScene('Here you go:\n```json\n' + JSON.stringify(SCENE) + '\n```');
  const sec = { k: 3, at: 7, title: 'T', text: 'When the switch closes, the battery pushes electrons around.' };
  const sc = toScene(o, sec, 1);
  assert.equal(sc.id, 'sec3');
  assert.deepEqual(sc.at, { block: 7 });
  assert.equal(sc.level, 1);
  assert.equal(sc.steps.length, 1);
  assert.throws(() => parseScene('no json here'));
  assert.throws(() => parseScene('{"visual":{"kind":"video"}}'));
  assert.equal(guessLevel({ kind: 'scene3d', controls: [{ id: 'V' }] }), 4);
  assert.equal(guessLevel({ kind: 'scene3d' }), 3);
  assert.equal(guessLevel(SCENE.visual), 2);
  assert.match(systemPrompt(), /JSON only/);
  assert.match(userPrompt(sec, { mode: 'exactly', level: 4 }), /level 4/);
});

test('sections: headings start sections, long parts are cut by words, text keeps formulas', () => {
  const p = (text) => ({ type: 'para', inlines: [{ t: 'text', text }] });
  const doc = { blocks: [{ type: 'heading', level: 2, inlines: [{ t: 'text', text: 'A' }] }, p('one'), { type: 'math', tex: 'q=CV' },
    { type: 'heading', level: 2, inlines: [{ t: 'text', text: 'B' }] }, p('two')] };
  const s = sections(doc);
  assert.equal(s.length, 2);
  assert.deepEqual([s[0].at, s[0].end, s[1].at], [0, 3, 3]);
  assert.match(s[0].text, /\$\$q=CV\$\$/);
  const words30 = (i) => p(Array.from({ length: 30 }, (_, w) => 'w' + i + '_' + w).join(' '));
  const flat = sections({ blocks: Array.from({ length: 14 }, (_, i) => words30(i)) });
  assert.equal(flat.length, 14); // each 30-word paragraph is a part of its own
  const shortOnes = sections({ blocks: Array.from({ length: 14 }, (_, i) => p('p' + i)) });
  assert.equal(shortOnes.length, 1); // few words: one picture is enough
  const kept = sections({ blocks: [words30(0), words30(1), { type: 'math', tex: 'x' }, words30(2)] });
  assert.deepEqual(kept.map((x) => x.at), [0, 1, 3]); // the formula stays with what came before
});

test('a picture already made is not paid for twice', async () => {
  const seen = [];
  resetLimits();
  fakeFetch(200, { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(SCENE) }] } }], usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 10 } }, seen);
  const section = { k: 0, at: 0, title: '', text: 'When the switch closes, the battery pushes electrons around. ' + Math.random() };
  const ai = { provider: 'gemini', key: 'k', model: '' };
  const a = await makeScene({ section, request: { mode: 'upTo', level: 2 }, ai });
  const b = await makeScene({ section, request: { mode: 'upTo', level: 2 }, ai });
  assert.equal(a.cached, false);
  assert.equal(b.cached, true);
  assert.equal(seen.length, 1);
  assert.match(seen[0].url, /gemini-3\.5-flash-lite/); // simple levels use the cheaper model
  assert.notEqual(await cacheKey({ mode: 'upTo', level: 3 }, 'x'), await cacheKey({ mode: 'exactly', level: 3 }, 'x'));
});

test('a slightly broken AI answer is repaired, a wrong one still fails', () => {
  // a Hebrew short form with a plain " inside a string, a missing comma, a trailing comma, cut off at the end
  const text = '{"title": "צה"ל", "level": 3 "visual": {"kind": "cards", "cards": [{"id": "a", "text": "x"},], "steps": [';
  const v = readJson(text);
  assert.equal(v.title, 'צה"ל');
  assert.equal(v.level, 3);
  assert.equal(v.visual.cards.length, 1);
  assert.throws(() => readJson('no picture here'));
});

test('an unreadable answer is asked for once more', async () => {
  const good = JSON.stringify(SCENE);
  let calls = 0, retried = 0;
  const bodies = [];
  globalThis.fetch = async (url, init) => {
    calls++;
    bodies.push(init && init.body);
    const text = calls === 1 ? '{"title": oops' + '}}}}' : good;
    return { ok: true, status: 200, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text }] } }] }) };
  };
  const section = { k: 1, at: 0, title: '', text: 'Retry me. ' + Math.random() };
  resetLimits();
  const r = await makeScene({ section, request: { mode: 'upTo', level: 2 }, ai: { provider: 'gemini', key: 'k', model: '' }, onRetry: () => { retried++; resetLimits(); } });
  assert.equal(calls, 2);
  assert.equal(retried, 1);
  assert.notEqual(bodies[0], bodies[1], 'the second request is worded differently');
  assert.ok(r.scene);
});

test('sliders written next to the picture and steps without "visual" are kept (Dec 19)', () => {
  const sec = { k: 3, text: 'הזרם זורם בתיל. ככל שהזרם גדל', title: '', at: 0 };
  const o = { level: 4, visual: { kind: 'diagram', items: [] }, controls: [{ id: 'I', min: 0, max: 5 }],
    steps: [{ from: 'הזרם זורם בתיל', caption: 'x', a: { items: [{ id: 'w', flow: true }] } }] };
  const sc = toScene(o, sec, 4);
  assert.equal(sc.visual.controls.length, 1);
  assert.equal(sc.steps.length, 1);
  assert.deepEqual(sc.steps[0].visual.a.items[0].id, 'w');
});
