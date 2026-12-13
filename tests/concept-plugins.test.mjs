// The eight general idea pictures (process, timeline, compare, cycle, tree, cause, plot,
// labelled; Omer, Dec 12: "any kind of text, not just physics"): the try-out answers on
// history, biology and civics go the whole way an AI answer goes (reading the answer, tidying
// the AI's own words, steps) and are drawn by their frame plugin forwards and back, wide,
// narrow and dark. Plus the tidying itself, and formulas written as plain text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanPlan, visualAt } from '../js/visual/plan.js';
import { parseScene, toScene, guessLevel } from '../js/ai/prompt.js';
import { tidyVisual, tidyChange, texText } from '../js/visual/tidy.js';
import { SHAPES, SHAPE_KINDS, shapeAnswer } from '../js/ai/live/tryout-shapes.js';
import { sandbox, VL, run, mk } from './frame-sandbox.mjs';

const TEXT = Array.from({ length: 60 }, (_, i) => 'מילה' + i).join(' ');
const sceneOf = (kind) => cleanPlan({ scenes: [toScene(parseScene(shapeAnswer(kind, TEXT)), { k: 0, text: TEXT, at: 0 }, 4)] }).scenes[0];

// every element under el (the fake page)
const all = (el, out = []) => { for (const c of el.childNodes || []) { out.push(c); all(c, out); } return out; };
const has = (n, c) => n._cls.has(c) || String(n.attrs.class || '').split(/\s+/).includes(c);
const count = (el, c) => all(el).filter((n) => has(n, c)).length;
// the try-out's "art" answer is a labelled figure drawn as one illustration (Dec 13)
const plug = (k) => (k === 'art' ? 'labelled' : k);

test('the eight idea types are known and the try-out has one of each', () => {
  assert.deepEqual(SHAPE_KINDS.slice().sort(), ['art', 'cause', 'compare', 'cycle', 'labelled', 'plot', 'process', 'timeline', 'tree']);
  for (const k of SHAPE_KINDS) assert.ok(VL.plugins[plug(k)], 'no plugin for ' + k);
});

test('every idea picture is read, tidied and drawn, step by step and back, wide, narrow and dark', () => {
  for (const kind of SHAPE_KINDS) {
    const s = sceneOf(kind);
    assert.ok(s, kind + ': the answer was not read');
    assert.equal(visualAt(s, -1).kind, plug(kind), kind + ': the kind word was not understood');
    assert.ok(s.steps.length >= 2, kind + ': too few steps');
    for (const [w, h, dark] of [[400, 300, false], [300, 560, false], [900, 500, true]]) {
      sandbox.getComputedStyle = dark ? () => ({ color: 'rgb(232, 235, 240)' }) : undefined;
      if (!dark) delete sandbox.getComputedStyle;
      const el = mk('div'); el.clientWidth = w; el.clientHeight = h;
      const v0 = visualAt(s, -1);
      const inst = VL.plugins[plug(kind)].mount(el, v0);
      run(900);
      assert.ok(all(el).length > 5, kind + ': almost nothing drawn');
      if (kind !== 'plot' && plug(kind) !== 'labelled') assert.ok(count(el, 'ghost') > 0, kind + ': nothing waits for the reading at the start');
      for (let k = 0; k < s.steps.length; k++) { inst.update(visualAt(s, k)); run(400); }
      assert.ok(count(el, 'now') >= 1, kind + ': nothing lit at the end');
      for (let k = s.steps.length - 1; k >= -1; k--) { inst.update(visualAt(s, k)); run(400); }
      inst.destroy && inst.destroy();
    }
    delete sandbox.getComputedStyle;
  }
});

test('still pictures (level 1) of idea types run too', () => {
  VL.still = true;
  try {
    for (const kind of SHAPE_KINDS) {
      const s = sceneOf(kind);
      const el = mk('div');
      const inst = VL.plugins[plug(kind)].mount(el, visualAt(s, 1));
      run(300); inst.update(visualAt(s, 0)); run(300);
    }
  } finally { VL.still = false; }
});

test('the AI\'s own words for idea pictures are understood', () => {
  // a nested tree with a "root"
  const t = tidyVisual(SHAPES.tree().visual);
  assert.equal(t.kind, 'tree');
  assert.equal(t.nodes.length, 8);
  assert.equal(t.nodes.find((n) => n.id === 't11').parent, 't1');
  assert.equal(t.nodes.filter((n) => n.parent == null).length, 1);
  // other field names
  const p = tidyVisual(SHAPES.process().visual);
  assert.equal(p.kind, 'process');
  assert.deepEqual(p.nodes[0], { id: 'n1', text: 'הצעת חוק', note: 'חבר כנסת או הממשלה מגישים', icon: 'memo', tone: 'info' });
  // an illustration from the library written under another key
  assert.equal(p.nodes[3].icon, 'ballot-box-with-ballot');
  // a figure drawn as one illustration: its picture, spots, and an icon part keeping its picture name
  const art = tidyVisual(SHAPES.art().visual);
  assert.equal(art.art, 'volcano');
  assert.equal(art.parts[0].shape, 'spot');
  // points written as percentages are spread over the 300 x 300 view, so they sit on the picture
  assert.deepEqual([art.parts[0].x, art.parts[0].y, art.parts[3].size], [150, 42, 48]);
  assert.deepEqual([art.parts[3].shape, art.parts[3].name, art.parts[3].text], ['icon', 'cloud', 'ענן אפר']);
  const tl = tidyVisual(SHAPES.timeline().visual);
  assert.equal(tl.nodes[2].date, '1917');
  // compare built from each side's own list
  const c = tidyVisual({ kind: 'pros_cons', sides: [{ name: 'בעד', items: ['זול', 'מהיר'] }, { name: 'נגד', items: ['רועש'] }] });
  assert.equal(c.kind, 'compare');
  assert.deepEqual(c.rows.map((r) => r.values), [['זול', 'רועש'], ['מהיר', '']]);
  // cause arrows written inside the nodes, by text
  const k = tidyVisual({ kind: 'cause-effect', nodes: [{ id: 1, label: 'גשם', causes: ['הצפה'] }, { id: 2, label: 'הצפה' }] });
  assert.deepEqual(k.links.map((l) => [l.from, l.to]), [['1', '2']]);
  // ids become text, so a step finds its node
  assert.equal(k.nodes[0].id, '1');
  // steps: {"highlight": id}, {id: {active: true}}
  assert.equal(tidyChange({ highlight: 2 }, k).active, '2');
  assert.equal(tidyChange({ 2: { active: true } }, k).active, '2');
  // a plot with other axis names
  const pl = tidyVisual(SHAPES.plot().visual);
  assert.equal(pl.x.label, 'זמן (שנים)');
  assert.equal(pl.y.max, 1000);
  // a labelled drawing: label/function words
  const lb = tidyVisual(SHAPES.labelled().visual);
  assert.equal(lb.kind, 'labelled');
  assert.equal(lb.parts[0].text, 'קרום התא');
  assert.equal(lb.parts[0].note, 'שומר על התא');
});

test('in a pair, lighting a node goes to the half that has it', () => {
  const base = tidyVisual({ kind: 'pair', a: { kind: 'process', nodes: [{ id: 'x', text: 'א' }, { id: 'y', text: 'ב' }] },
    b: { kind: 'scene3d', objects: [{ id: 'o', shape: 'sphere', at: [0, 0, 0], r: 1 }] } });
  const ch = tidyChange({ highlight: 'y' }, base);
  assert.equal(ch.a.active, 'y');
});

test('idea pictures get level 2 when the AI does not say', () => {
  assert.equal(guessLevel({ kind: 'timeline', nodes: [] }), 2);
  assert.equal(guessLevel({ kind: 'flowchart', nodes: [] }), 2);
  assert.equal(guessLevel({ kind: 'plot', controls: [{ id: 'r' }] }), 4);
});

test('a formula written as plain text in a drawing is shown as a formula (Omer, Dec 12: "W = \\Delta U")', () => {
  assert.equal(texText({ id: 't', shape: 'text', x: 200, y: 40, text: 'W = U_f - U_i' }).shape, 'tex');
  assert.equal(texText({ id: 't', shape: 'text', x: 200, y: 40, text: '$\\Delta U$' }).tex, '\\Delta U');
  assert.equal(texText({ id: 't', shape: 'text', x: 200, y: 40, text: 'Plate A' }).shape, 'text');
  // a slider value stays a text, with the symbols made readable
  const live = texText({ id: 't', shape: 'text', x: 0, y: 0, text: 'C = {C:2} \\mu F' });
  assert.equal(live.shape, 'text');
  assert.equal(live.text, 'C = {C:2} μ F');
  assert.equal(texText({ id: 't', shape: 'text', x: 0, y: 0, text: 'האנרגיה $W=\\Delta U$' }).text, 'האנרגיה W=Δ U');
});

test('cards and the formula legend draw $...$ inside texts as formulas', () => {
  const el = mk('div');
  VL.plugins.cards.mount(el, { kind: 'cards', cards: [{ id: 'a', big: '5', title: 'העבודה $W=\\Delta U$' }] });
  run(200);
  const texts = all(el).map((n) => n._text).join(' | ');
  assert.ok(texts.includes('W=\\Delta U'), 'the formula part was not drawn: ' + texts);
  assert.ok(!texts.includes('$'), 'raw $ signs left: ' + texts);
});
