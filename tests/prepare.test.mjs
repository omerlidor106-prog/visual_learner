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
