// "Prepare all pictures ahead" (js/app/prepare.js) with a fake picture side: it makes every
// part that has no AI picture, nearest to the reading first, shows the batch, and stops on Stop.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = { getItem: () => JSON.stringify({ maxLevel: 2 }), setItem() {} };
const { initPrepare, moneyText } = await import('../js/app/prepare.js');

function fakePictures({ count = 5, here = 2, ready = [], fail = [] } = {}) {
  const ai = new Set(ready);
  const bad = new Set();
  const made = [];
  const batches = [];
  const notes = [];
  let preparing = false;
  const api = {
    id: 1,
    sections: Array.from({ length: count }, (_, k) => ({ k, at: k * 6, blocks: [] })),
    tokens: [],
    prepared: false,
    stopped: false,
    here,
    has: (k) => ai.has(k),
    busy: () => false,
    aiConfig: () => ({ provider: 'gemini', key: 'x', paid: true }),
    failed: (k) => bad.has(k),
    async make(k) { made.push(k); await new Promise((r) => setTimeout(r, 5)); if (!fail.includes(k)) ai.add(k); else bad.add(k); },
    preparing(on) { preparing = on; },
  };
  return { api, making: { batch: (b) => batches.push(b) }, note: (x) => notes.push(x), made, batches, notes, get preparing() { return preparing; } };
}

test('prepare makes the missing parts, nearest first, and reports failures', async () => {
  const p = fakePictures({ ready: [3], fail: [4] });
  const prep = initPrepare({ pictures: p });
  await prep.start();
  assert.deepEqual([...p.made].sort(), [0, 1, 2, 4]);
  assert.equal(p.made[0], 2); // the part being read goes first
  assert.equal(p.batches.at(-1), null); // the batch bar is cleared at the end
  assert.equal(p.batches.at(-2).done, 4);
  assert.equal(p.notes.length, 1); // one part failed
  assert.equal(p.preparing, false);
});

test('Stop ends the batch', async () => {
  const p = fakePictures({ count: 8, here: 0 });
  const prep = initPrepare({ pictures: p });
  const run = prep.start();
  await new Promise((r) => setTimeout(r, 2));
  prep.stop();
  await run;
  assert.ok(p.made.length < 8);
  assert.equal(prep.running, false);
});

test('money is said in cents or dollars', () => {
  assert.match(moneyText(0.004), /\S/);
  assert.notEqual(moneyText(0.04), moneyText(2.5));
});

// Dec 13 (Omer's phone: the build stopped halfway and nothing said so)
function hangingPictures({ count = 4, hang = [0] } = {}) {
  const ai = new Set();
  const why = new Map();
  const busy = new Map(); // k -> resolve of a hanging job
  const made = [];
  let moved = Date.now();
  let hanging = new Set(hang);
  const api = {
    id: 1,
    sections: Array.from({ length: count }, (_, k) => ({ k, at: k * 6, blocks: [] })),
    tokens: [], prepared: false, stopped: false, here: 0,
    has: (k) => ai.has(k),
    busy: (k) => busy.has(k),
    get anyBusy() { return busy.size > 0; },
    get moved() { return moved; },
    aiConfig: () => ({ provider: 'gemini', key: 'x', paid: true }),
    failed: (k) => why.has(k),
    failedWhy: (k) => why.get(k) || '',
    make(k) {
      made.push(k);
      moved = Date.now();
      if (hanging.has(k)) return new Promise((r) => busy.set(k, r)); // no answer, ever
      return new Promise((r) => setTimeout(r, 3)).then(() => { ai.add(k); moved = Date.now(); });
    },
    retry({ all = false } = {}) {
      for (const [k, w] of why) if (all || w === 'net') why.delete(k);
      if (all) { hanging = new Set(); for (const [k, r] of busy) { busy.delete(k); r(); } }
    },
    fail(k, w) { why.set(k, w); ai.delete(k); },
    preparing() {},
  };
  return { api, making: { batch() {} }, note() {}, made };
}

test('a build that stops moving is marked stuck, and "try again" finishes it', async () => {
  const { STUCK } = await import('../js/app/prepare.js');
  const old = { ...STUCK };
  Object.assign(STUCK, { secs: 0.05, every: 0.02 });
  try {
    const p = hangingPictures({ count: 4, hang: [0] });
    const sign = [];
    const problems = { set: (code) => sign.push('set ' + code), clear: (code) => sign.push('clear ' + code) };
    const prep = initPrepare({ pictures: p, problems });
    const steps = [];
    const run = prep.start({ onStep: (s) => steps.push(s) });
    await new Promise((r) => setTimeout(r, 200));
    assert.ok(prep.stuck, 'marked stuck');
    assert.ok(steps.some((s) => s.stuck), 'the waiting screen hears of it');
    assert.ok(sign.includes('set stuck'), 'the red sign says so');
    prep.retry();
    const r = await run;
    assert.equal(r.failed, 0);
    assert.ok(p.api.has(0), 'the part that hung was made on the second try');
    assert.ok(sign.includes('clear stuck'));
    assert.equal(prep.stuck, false);
  } finally { Object.assign(STUCK, old); }
});

test('the progress counts each part once, also after a part is tried again', async () => {
  const p = hangingPictures({ count: 3, hang: [] });
  const prep = initPrepare({ pictures: p });
  const steps = [];
  await prep.start({ onStep: (s) => steps.push(s) });
  const last = steps.at(-1);
  assert.equal(last.total, 3);
  assert.equal(last.done, 3);
  assert.ok(steps.every((s) => s.done <= s.total));
});

test('parts that failed on a broken connection are asked for again when it comes back', async () => {
  const p = hangingPictures({ count: 3, hang: [] });
  const prep = initPrepare({ pictures: p });
  await prep.start();
  p.api.fail(1, 'net');
  p.api.fail(2, 'key');
  const before = p.made.length;
  prep.comeBack();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(p.made.length, before + 1, 'only the connection failure is asked for again');
  assert.equal(p.made.at(-1), 1);
});
