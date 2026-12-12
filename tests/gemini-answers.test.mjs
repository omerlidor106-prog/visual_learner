// Real answers Gemini gave on Omer's first runs (his two reports, Dec 12), with every Hebrew
// word replaced by a placeholder (tests/fixtures/gemini-answers.json: the shape is kept, his
// lecture text is not). With these answers every flat drawing came out empty: Gemini wrote
// "type", flags (arrow: true) or nested objects instead of "shape", and step changes as one
// item or a map of ids. Here each answer must read, every diagram item must be drawable at
// every step, and the steps must change something. Also: Google's "high demand" (503) and
// the daily allowance, with the switch to the other model.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';

const store = {};
globalThis.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
const { parseScene, readJson } = await import('../js/ai/prompt.js');
const { visualAt } = await import('../js/visual/plan.js');
const { item2d, object3d, tidyChange } = await import('../js/visual/tidy.js');
const { limited, resetLimits, usedUp, markUsedUp, BUSY_WAIT } = await import('../js/ai/limits.js');
const { AiError, postJSON } = await import('../js/ai/live/http.js');
const { makeScene, modelsFor } = await import('../js/ai/scene-maker.js');

const ANSWERS = JSON.parse(fs.readFileSync(new URL('./fixtures/gemini-answers.json', import.meta.url), 'utf8'));
const SHAPES = ['rect', 'circle', 'line', 'arrow', 'polygon', 'path', 'text', 'tex'];
const halves = (v) => (!v ? [] : v.kind === 'pair' ? [v.a, v.b].filter(Boolean) : [v]);
const sceneOf = (o) => ({ visual: o.visual, steps: (o.steps || []).filter((s) => s && s.visual) });

test('every recorded Gemini answer can be read, also the broken ones', () => {
  for (const a of ANSWERS) assert.doesNotThrow(() => parseScene(a.raw), 'answer ' + a.n);
  // LaTeX with single backslashes (\frac, \varepsilon) is kept as written
  assert.equal(readJson('{"tex": "C = \\frac{\\varepsilon A}{d}"}').tex, 'C = \\frac{\\varepsilon A}{d}');
});

test('every diagram item of every recorded answer is drawable at every step', () => {
  let items = 0;
  for (const a of ANSWERS) {
    const sc = sceneOf(parseScene(a.raw));
    for (let i = -1; i < sc.steps.length; i++) {
      for (const h of halves(visualAt(sc, i))) {
        if (h.kind !== 'diagram') continue;
        for (const it of h.items || []) {
          items++;
          assert.ok(SHAPES.includes(it.shape), 'answer ' + a.n + ' step ' + i + ': ' + JSON.stringify(it).slice(0, 160));
          if (it.shape === 'text') assert.ok(Number.isFinite(+it.x) && Number.isFinite(+it.y), 'text has a place');
        }
      }
    }
  }
  assert.ok(items > 600, 'the answers hold many items: ' + items);
});

test('the steps of the recorded answers change the picture', () => {
  let changed = 0, steps = 0;
  for (const a of ANSWERS) {
    const sc = sceneOf(parseScene(a.raw));
    for (let i = 0; i < sc.steps.length; i++) {
      steps++;
      if (JSON.stringify(visualAt(sc, i)) !== JSON.stringify(visualAt(sc, i - 1))) changed++;
    }
  }
  assert.ok(steps > 0);
  assert.ok(changed / steps > 0.8, changed + ' of ' + steps + ' steps change something');
});

test('the ways Gemini writes a shape all become the drawer\'s', () => {
  assert.equal(item2d({ id: 'a', type: 'rect', x: 1, y: 2, width: 3, height: 4 }, true).shape, 'rect');
  assert.equal(item2d({ id: 'a', type: 'rect', x: 1, y: 2, width: 3, height: 4 }, true).w, 3);
  assert.equal(item2d({ id: 'b', arrow: true, from: [0, 0], to: [5, 5] }, true).x2, 5);
  const t = item2d({ id: 'c', text: { x: 4, y: 5, content: 'hello' } }, true);
  assert.equal(t.shape, 'text'); assert.equal(t.text, 'hello'); assert.equal(t.x, 4);
  assert.equal(item2d({ id: 'd', latex: 'C=Q/V', x: 1, y: 1 }, true).shape, 'tex');
  assert.equal(object3d({ id: 'e', arrow: true, from: [0, 0, 0], to: [1, 0, 0] }).shape, 'arrow');
  assert.equal(object3d({ id: 'f', box: true, size: [1, 1, 1] }).shape, 'box'); // "type" is left to the frame's VL.fix3d
  // a step written as a map of ids, or as one item, changes those items
  const base = { kind: 'diagram', items: [{ id: 'p', shape: 'rect', x: 0, y: 0, w: 1, h: 1 }] };
  assert.deepEqual(tidyChange({ p: { fill: 'hl' } }, base).items, [{ id: 'p', fill: 'hl' }]);
  assert.deepEqual(tidyChange({ id: 'p', stroke: 'hl' }, base).items, [{ id: 'p', stroke: 'hl' }]);
  // in a pair, a loose change goes to the half that has that id
  const pair = { kind: 'pair', a: { kind: 'scene3d', objects: [{ id: 'q', shape: 'box' }] }, b: base };
  const ch = tidyChange({ p: { fill: 'hl' } }, pair);
  assert.ok(ch.b && ch.b.items[0].id === 'p' && !ch.a);
});

test('Google "high demand" (503) is waited out, then tried again', async () => {
  globalThis.fetch = async () => ({ ok: false, status: 503, statusText: 'x', headers: { get: () => null },
    json: async () => ({ error: { message: 'This model is currently experiencing high demand.', status: 'UNAVAILABLE' } }) });
  await assert.rejects(postJSON('https://x', {}, {}), (e) => e.kind === 'busy');
  const old = BUSY_WAIT.slice();
  BUSY_WAIT.splice(0, BUSY_WAIT.length, 0.01, 0.01);
  try {
    resetLimits();
    let calls = 0;
    const waits = [];
    const r = await limited({ ai: { provider: 'gemini', paid: true }, model: 'm-busy', onWait: (s) => waits.push(s),
      send: async () => { calls++; if (calls < 3) throw new AiError('busy', 'high demand'); return 'ok'; } });
    assert.equal(r, 'ok'); assert.equal(calls, 3); assert.equal(waits.length, 2);
    calls = 0;
    await assert.rejects(limited({ ai: { provider: 'gemini', paid: true }, model: 'm-busy2',
      send: async () => { calls++; throw new AiError('busy', 'high demand'); } }), (e) => e.kind === 'busy');
    assert.equal(calls, 3, 'three tries, then it gives up');
  } finally { BUSY_WAIT.splice(0, BUSY_WAIT.length, ...old); }
});

test('a used-up daily allowance is remembered per model, and the other model is asked', async () => {
  resetLimits();
  const now = Date.now();
  markUsedUp('m-day', 0, now);
  assert.ok(usedUp('m-day', now + 1000));
  assert.ok(!usedUp('m-other', now));
  assert.ok(!usedUp('m-day', now + 27 * 3600 * 1000), 'it comes back the next day');
  resetLimits();
  const [main, light] = modelsFor({ provider: 'gemini' }, 3);
  assert.notEqual(main, light);
  const seen = [];
  const good = JSON.stringify({ level: 3, title: 'x', visual: { kind: 'diagram', items: [{ id: 'a', type: 'rect', x: 0, y: 0, width: 5, height: 5 }] }, steps: [] });
  globalThis.fetch = async (url) => {
    seen.push(url);
    if (url.includes(main)) {
      return { ok: false, status: 429, statusText: 'x', headers: { get: () => null }, json: async () => ({ error: { message: 'quota',
        details: [{ '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' }] }] } }) };
    }
    return { ok: true, status: 200, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: good }] } }] }) };
  };
  const ai = { provider: 'gemini', key: 'k', model: '', paid: true };
  const r = await makeScene({ section: { k: 0, at: 0, title: '', text: 'Daily ' + Math.random() }, request: { mode: 'upTo', level: 3 }, ai });
  assert.ok(r.scene);
  assert.ok(usedUp(main), 'the main model is marked used up for today');
  const before = seen.length;
  await makeScene({ section: { k: 1, at: 0, title: '', text: 'Daily again ' + Math.random() }, request: { mode: 'upTo', level: 3 }, ai });
  assert.ok(seen.slice(before).every((u) => !u.includes(main)), 'the used-up model is not asked again today');
  resetLimits();
});
