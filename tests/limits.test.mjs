// Dec 13 (Omer's report from his phone): requests that never answered, and connections cut
// while the screen was off. A request now has a time limit ('slow'), a broken connection is
// tried again once the page is back, and a model that was slow a moment ago is asked last.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const store = {};
globalThis.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
const { limited, resetLimits, NET_WAIT, timeLimit, isSlow } = await import('../js/ai/limits.js');
const { AiError, postJSON } = await import('../js/ai/live/http.js');
const { modelsFor, makeScene } = await import('../js/ai/scene-maker.js');

test('a request with no answer gives up after its time limit, as "slow"', async () => {
  globalThis.fetch = (url, init) => new Promise((_, reject) => {
    init.signal.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; reject(e); });
  });
  const t0 = Date.now();
  await assert.rejects(postJSON('https://x', {}, {}, undefined, 80), (e) => e.kind === 'slow');
  assert.ok(Date.now() - t0 < 1000);
});

test('cancelling still cancels (not "slow")', async () => {
  globalThis.fetch = (url, init) => new Promise((_, reject) => {
    init.signal.addEventListener('abort', () => { const e = new Error('aborted'); e.name = 'AbortError'; reject(e); });
  });
  const ctl = new AbortController();
  const p = postJSON('https://x', {}, {}, ctl.signal, 5000);
  ctl.abort();
  await assert.rejects(p, (e) => e.name === 'AbortError');
});

test('time limits: the light model and short answers get less time', () => {
  assert.ok(timeLimit('gemini-3.5-flash-lite', 4000) < timeLimit('gemini-3.8-flash', 7000));
  assert.ok(timeLimit('gemini-3.8-flash', 9000) <= 95, 'never longer than the stuck watch (100 s)');
});

test('a broken connection is tried again, then given up', async () => {
  const old = NET_WAIT.slice();
  NET_WAIT.splice(0, NET_WAIT.length, 0.01, 0.01);
  try {
    resetLimits();
    let calls = 0;
    const r = await limited({ ai: { provider: 'gemini', paid: true }, model: 'm-net',
      send: async () => { calls++; if (calls < 2) throw new AiError('net', 'Failed to fetch'); return 'ok'; } });
    assert.equal(r, 'ok');
    calls = 0;
    await assert.rejects(limited({ ai: { provider: 'gemini', paid: true }, model: 'm-net2',
      send: async () => { calls++; throw new AiError('net', 'Failed to fetch'); } }), (e) => e.kind === 'net');
    assert.equal(calls, 3, 'the first try and two more');
  } finally { NET_WAIT.splice(0, NET_WAIT.length, ...old); }
});

test('a model that was slow a moment ago is asked last', async () => {
  resetLimits();
  const [main, light] = modelsFor({ provider: 'gemini' }, 3);
  await assert.rejects(limited({ ai: { provider: 'gemini', paid: true }, model: main,
    send: async () => { throw new AiError('slow', 'no answer'); } }), (e) => e.kind === 'slow');
  assert.ok(isSlow(main));
  const seen = [];
  const scene = { level: 3, title: 'x', visual: { kind: 'cards', cards: [{ title: 'a' }] }, steps: [] };
  globalThis.fetch = async (url) => { seen.push(url); return { ok: true, status: 200, headers: { get: () => null },
    json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(scene) }] } }] }) }; };
  await makeScene({ section: { k: 0, text: 'slow model order ' + Date.now(), words: 3 }, request: { mode: 'upTo', level: 3 },
    ai: { provider: 'gemini', key: 'k', paid: true } });
  assert.ok(seen[0].includes(light), 'the light model was asked first: ' + seen[0]);
  resetLimits();
});
