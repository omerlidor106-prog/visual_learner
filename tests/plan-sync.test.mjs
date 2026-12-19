// Checks the plan rules (merging steps) and the text sync (which picture goes with which word),
// including that every anchor in the ready-made capacitors lesson is found, in order.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cleanPlan, visualAt, captionAt, merge } from '../js/visual/plan.js';
import { anchorPlan, activeAt, normalize } from '../js/visual/sync.js';

const words = (text) => text.split(/\s+/).filter(Boolean).map((w, i) => ({ kind: 'word', text: w, block: Math.floor(i / 20) }));

test('merge: items with the same id change in place, remove deletes, new ones are added', () => {
  const base = { kind: 'diagram', items: [{ id: 'a', x: 1, color: 'red' }, { id: 'b', x: 2 }] };
  const out = merge(base, { items: [{ id: 'a', x: 5 }, { id: 'b', remove: true }, { id: 'c', x: 3 }] });
  assert.deepEqual(out.items, [{ id: 'a', x: 5, color: 'red' }, { id: 'c', x: 3 }]);
  assert.equal(base.items.length, 2, 'the original is not changed');
});

test('steps build on each other, captions fall back to the scene', () => {
  const [s] = cleanPlan({ scenes: [{ visual: { kind: 'cards', cards: [{ id: 'q' }] }, caption: 'c0',
    steps: [{ from: 'x', visual: { active: 'q' } }, { from: 'y', caption: 'c2', visual: { cards: [{ id: 'V' }] } }] }] }).scenes;
  assert.equal(visualAt(s, -1).active, undefined);
  assert.equal(visualAt(s, 1).active, 'q');
  assert.equal(visualAt(s, 1).cards.length, 2);
  assert.equal(captionAt(s, 0), 'c0');
  assert.equal(captionAt(s, 1), 'c2');
});

test('cleanPlan drops broken scenes instead of failing', () => {
  const p = cleanPlan({ scenes: [null, { visual: { kind: 'nope' } }, { visual: { kind: 'formula', tex: 'x' } }, { visual: { kind: 'graph' } }] });
  assert.equal(p.scenes.length, 1);
  assert.equal(cleanPlan(undefined).scenes.length, 0);
});

test('normalize ignores punctuation, bold marks and vowel marks', () => {
  assert.equal(normalize('**הַקיבול**, (C)!'), 'הקיבול c');
});

test('a missing step anchor keeps the other steps in place', () => {
  const plan = cleanPlan({ scenes: [{ visual: { kind: 'formula' }, steps: [{ from: 'אין כזה' }, { from: 'שלישי' }] }] });
  const a = anchorPlan(plan, words('ראשון שני שלישי רביעי'));
  assert.deepEqual(a.scenes[0].steps, [Infinity, 2]);
  assert.deepEqual(activeAt(a, 3), { si: 0, step: 1 });
  assert.equal(a.missing.length, 1);
});

test('the capacitors lesson: every picture finds its place, in reading order', () => {
  const text = fs.readFileSync(new URL('../extras/demo-capacitors/text.md', import.meta.url), 'utf8');
  const plan = cleanPlan(JSON.parse(fs.readFileSync(new URL('../extras/demo-capacitors/plan.json', import.meta.url), 'utf8')));
  assert.ok(plan.scenes.length >= 10);
  const a = anchorPlan(plan, words(text));
  assert.deepEqual(a.missing, []);
  let last = -1;
  for (const s of a.scenes) {
    assert.ok(s.start >= last, s.scene.id + ' starts in order');
    for (const st of s.steps) { assert.ok(st >= s.start && st >= last, s.scene.id + ' step in order'); last = st; }
    last = Math.max(last, s.start);
  }
  // The word "קבל" in the first heading belongs to the first picture; the last word to the last one.
  assert.equal(activeAt(a, 0).si, 0);
  assert.equal(activeAt(a, words(text).length - 1).si, a.scenes.length - 1);
});

test('the simple built-in maker: formulas or bold terms per section', async () => {
  const { basicPlan } = await import('../js/ai/providers/basic.js');
  const doc = { blocks: [
    { type: 'heading', inlines: [{ t: 'text', text: 'מבוא' }] },
    { type: 'para', inlines: [{ t: 'text', text: 'מטען', b: true }, { t: 'text', text: ' ו' }, { t: 'text', text: 'מתח', b: true }] },
    { type: 'heading', inlines: [{ t: 'text', text: 'נוסחה' }] },
    { type: 'math', tex: 'C = q/V' }, { type: 'math', tex: 'q = CV' },
  ] };
  const p = cleanPlan(basicPlan(doc));
  assert.deepEqual(p.scenes.map((s) => s.visual.kind), ['cards', 'formula']);
  assert.equal(p.scenes[0].steps.length, 1);
  assert.equal(visualAt(p.scenes[1], 0).tex, 'q = CV');
});

test('a step whose first words hold a formula is still found (Omer, Dec 19)', () => {
  const toks = [];
  const add = (w) => toks.push({ kind: 'word', text: w, block: 0 });
  'בחירה בנוסחה השנייה'.split(' ').forEach(add); toks.push({ kind: 'math', tex: 'I^2R', block: 0 });
  'נוחה לכמה נגדים'.split(' ').forEach(add);
  'בחירה בנוסחה השלישית'.split(' ').forEach(add); toks.push({ kind: 'math', tex: 'V^2/R', block: 0 });
  'נוחה במיוחד'.split(' ').forEach(add);
  const plan = { scenes: [{ id: 's', from: 'בחירה', steps: [{ from: 'בחירה בנוסחה השנייה (I^2R)' }, { from: 'בחירה בנוסחה השלישית ($V^2/R$): נוחה' }] }] };
  const a = anchorPlan(plan, toks);
  assert.deepEqual(a.scenes[0].steps, [0, 7]);
  assert.deepEqual(a.missing, []);
});
