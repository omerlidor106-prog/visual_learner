// The AI layer without any real AI: each company's adapter is fed a recorded-style
// answer through a stand-in fetch, and the prompt reader, sections, saved pictures and
// the Claude-account adapter are checked. Nothing here costs money or needs a key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anthropic } from '../js/ai/live/anthropic.js';
import { openai } from '../js/ai/live/openai.js';
import { gemini } from '../js/ai/live/gemini.js';
import { claudeAccount } from '../js/ai/live/claude-account.js';
import { parseScene, toScene, guessLevel, systemPrompt, userPrompt, readJson } from '../js/ai/prompt.js';
import { sections } from '../js/ai/sections.js';
import { cacheKey } from '../js/ai/cache.js';
import { makeScene } from '../js/ai/scene-maker.js';

const SCENE = { level: 2, title: 'זרם', caption: 'אלקטרונים זורמים', visual: { kind: 'diagram', items: [{ id: 'w', shape: 'line', x1: 0, y1: 0, x2: 10, y2: 0, flow: true }] },
  steps: [{ from: 'the battery pushes', visual: { items: [{ id: 'w', glow: true }] } }, { from: 'words that are not there', visual: {} }] };

function fakeFetch(status, body, seen) {
  globalThis.fetch = async (url, init) => {
    seen.push({ url, init, body: JSON.parse(init.body) });
    return { ok: status < 400, status, statusText: 'x', json: async () => body };
  };
}

test('Claude (Anthropic) adapter: request shape, answer and errors', async () => {
  const seen = [];
  fakeFetch(200, { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(SCENE) }], usage: { input_tokens: 1500, output_tokens: 700 } }, seen);
  const r = await anthropic.complete({ key: 'k', model: 'claude-sonnet-5-5', system: 'S', user: 'U', maxTokens: 100 });
  assert.equal(r.usage.output, 700);
  assert.equal(seen[0].url, 'https://api.anthropic.com/v1/messages');
  assert.equal(seen[0].init.headers['x-api-key'], 'k');
  assert.equal(seen[0].init.headers['anthropic-dangerous-direct-browser-access'], 'true');
  assert.equal(seen[0].body.output_config.effort, 'low');
  assert.equal(seen[0].body.fallbacks, 'default');
  assert.equal(seen[0].body.temperature, undefined);
  fakeFetch(200, { stop_reason: 'refusal', content: [] }, seen);
  await assert.rejects(anthropic.complete({ key: 'k', model: 'claude-haiku-5-5', system: 'S', user: 'U' }), (e) => e.kind === 'refused');
  fakeFetch(401, { error: { message: 'invalid x-api-key' } }, seen);
  await assert.rejects(anthropic.complete({ key: 'bad', model: 'claude-haiku-5-5', system: 'S', user: 'U' }), (e) => e.kind === 'key');
  fakeFetch(429, { error: { message: 'rate' } }, seen);
  await assert.rejects(anthropic.complete({ key: 'k', model: 'claude-haiku-5-5', system: 'S', user: 'U' }), (e) => e.kind === 'quota');
  await assert.rejects(anthropic.complete({ key: '', model: 'x', system: 'S', user: 'U' }), (e) => e.kind === 'key');
});

test('ChatGPT (OpenAI) adapter: request shape, answer and cut-off answers', async () => {
  const seen = [];
  fakeFetch(200, { status: 'completed', output: [{ type: 'reasoning' }, { type: 'message', content: [{ type: 'output_text', text: '{"a":1}' }] }], usage: { input_tokens: 9, output_tokens: 3 } }, seen);
  const r = await openai.complete({ key: 'k', model: 'gpt-6.1-terra', system: 'S', user: 'U' });
  assert.equal(r.text, '{"a":1}');
  assert.equal(seen[0].init.headers.authorization, 'Bearer k');
  assert.equal(seen[0].body.text.format.type, 'json_object');
  assert.equal(seen[0].body.reasoning.effort, 'low');
  fakeFetch(200, { status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' }, output: [] }, seen);
  await assert.rejects(openai.complete({ key: 'k', model: 'gpt-6-luna', system: 'S', user: 'U' }), (e) => e.kind === 'cut');
});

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

test('the Claude-account adapter uses the page\'s own Claude, and maps its refusals', async () => {
  const calls = [];
  globalThis.window = { claude: { use: async (name) => (name === 'sample' ? async (input, opts) => { calls.push(opts); return { text: '{"c":3}', truncated: false }; } : null) } };
  assert.equal(claudeAccount.available(), true);
  const r = await claudeAccount.complete({ system: 'S', user: 'U', tier: 'quick' });
  assert.equal(r.text, '{"c":3}');
  assert.equal(calls[0].modelTier, 'quick');
  delete globalThis.window;
  assert.equal(claudeAccount.available(), false);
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
  fakeFetch(200, { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(SCENE) }], usage: { input_tokens: 10, output_tokens: 10 } }, seen);
  const section = { k: 0, at: 0, title: '', text: 'When the switch closes, the battery pushes electrons around. ' + Math.random() };
  const ai = { provider: 'anthropic', key: 'k', model: '' };
  const a = await makeScene({ section, request: { mode: 'upTo', level: 2 }, ai });
  const b = await makeScene({ section, request: { mode: 'upTo', level: 2 }, ai });
  assert.equal(a.cached, false);
  assert.equal(b.cached, true);
  assert.equal(seen.length, 1);
  assert.equal(seen[0].body.model, 'claude-haiku-5-5'); // simple levels use the cheaper model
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
    return { ok: true, status: 200, json: async () => ({ stop_reason: 'end_turn', content: [{ type: 'text', text }], usage: { input_tokens: 1, output_tokens: 1 } }) };
  };
  const section = { k: 1, at: 0, title: '', text: 'Retry me. ' + Math.random() };
  const r = await makeScene({ section, request: { mode: 'upTo', level: 2 }, ai: { provider: 'anthropic', key: 'k', model: '' }, onRetry: () => retried++ });
  assert.equal(calls, 2);
  assert.equal(retried, 1);
  assert.notEqual(bodies[0], bodies[1], 'the second request is worded differently');
  assert.ok(r.scene);
});
