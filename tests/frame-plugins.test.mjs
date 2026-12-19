// Runs every picture of the capacitors lesson through the frame's picture types (plugins)
// with a stand-in page, forwards and backwards, to catch script errors. It checks that the
// pictures run, not how they look (that needs a real browser: tests/browser-flow.cjs).
// The last tests follow an AI picture the whole way: the AI's answer (through the
// Gemini adapter with a stand-in Gemini) → reading and checking it → the picture
// drawer (frame/host.js, the code the frame runs) → "shown".
import { test } from 'node:test';
import { cleanPlan, visualAt } from '../js/visual/plan.js';
import { makeScene } from '../js/ai/scene-maker.js';
import { tryoutAnswer } from '../js/ai/live/tryout.js';
import { AiError } from '../js/ai/live/providers.js';
import { resetLimits } from '../js/ai/limits.js';
import fs from 'fs';
import { sandbox, VL, run, mk } from './frame-sandbox.mjs';
test('every picture of the capacitors lesson runs, step by step and back', () => {
const plan = cleanPlan(JSON.parse(fs.readFileSync(new URL('../extras/demo-capacitors/plan.json', import.meta.url), 'utf8')));
let count = 0;
for (const s of plan.scenes) {
  const el = mk('div');
  const v0 = visualAt(s, -1);
  const inst = VL.plugins[v0.kind].mount(el, v0);
  run(1500);
  for (let k = 0; k < s.steps.length; k++) { inst.update(visualAt(s, k)); run(300); count++; }
  for (let k = s.steps.length - 1; k >= -1; k--) { inst.update(visualAt(s, k)); run(1200); count++; } // backwards too (tap earlier)
  inst.destroy && inst.destroy();
  count++;
}
if (count < 20) throw new Error('too few changes');
});

test('levels: still pictures, travelling shapes, sliders and zoom all run', () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  // a travelling shape (level 2)
  const el = mk('div');
  const moving = { kind: 'diagram', view: [400, 300], items: [
    { id: 'e', shape: 'circle', x: 50, y: 50, r: 6, along: [[50, 50], [350, 50], [350, 250]], dur: 2 },
    { id: 'w', shape: 'line', x1: 50, y1: 50, x2: 350, y2: 50, flow: true }] };
  const inst = VL.plugins.diagram.mount(el, moving);
  run(1000);
  VL.still = true; run(500); VL.still = false; // still pictures must not break the loop
  inst.zoom(2); run(200); inst.zoom(1);
  inst.update({ ...moving, items: [{ id: 'e', shape: 'circle', x: 60, y: 60, r: 8 }] }, { instant: true });
  run(300);
  inst.destroy();
  // a model with sliders (level 4): numbers written as "=expression" follow the slider
  const raw = { kind: 'scene3d', objects: [{ id: 'b', shape: 'box', at: [0, '=V/2', 0], size: [1, '=V', 1], color: 'acc', label: 'V = {V:1}' }] };
  const pic = VL.resolve(raw, { V: 3 });
  assert(pic.objects[0].size[1] === 3 && pic.objects[0].at[1] === 1.5, 'expression resolved');
  assert(pic.objects[0].label === 'V = 3.0', 'text filled in: ' + pic.objects[0].label);
  const el3 = mk('div');
  const s3 = VL.plugins.scene3d.mount(el3, pic);
  run(500);
  s3.update(VL.resolve(raw, { V: 5 }), { instant: true });
  s3.zoom(3);
  run(300);
  s3.destroy && s3.destroy();
});

test('the safe calculator works out sums and refuses anything else', () => {
  const eq = (a, b) => { if (Math.abs(a - b) > 1e-9) throw new Error(a + ' != ' + b); };
  eq(VL.calc('40 + 30 * V', { V: 2 }), 100);
  eq(VL.calc('-2^2', {}), -4);
  eq(VL.calc('max(1, sin(pi/2))*2', {}), 2);
  eq(VL.calc('2*(3+4)/7', {}), 2);
  for (const bad of ['alert(1)', 'constructor', 'V.constructor', '1;2', 'this']) {
    let threw = false;
    try { VL.calc(bad, { V: 1 }); } catch (e) { threw = true; }
    if (!threw) throw new Error('should refuse: ' + bad);
  }
  if (VL.resolve('=nonsense(', {}) !== 0) throw new Error('a broken expression becomes 0');
});

// ---- from the AI's answer to a drawn picture ----
function drawer() {
  const posts = [];
  const root = mk('div');
  const host = VL.host(root, (m) => posts.push(m));
  return { posts, root, host };
}
// A stand-in for Gemini: every request gets `answer` back, the way Gemini sends it.
let answer = '';
globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: answer }] } }] }) });
const fakeGemini = (text) => { answer = text; resetLimits(); };
const GEMINI = { provider: 'gemini', key: 'k', model: '' };

test('an AI picture at every level goes from the answer to the drawn picture', async () => {
  for (const level of [1, 2, 3, 4]) {
    fakeGemini('Sure, here it is:\n```json\n' + tryoutAnswer(level, 'Plates') + '\n```');
    const section = { k: level, at: 0, title: 'Plates', text: 'Two metal plates hold charge. ' + Math.random() };
    const { scene } = await makeScene({ section, request: { mode: 'upTo', level }, ai: GEMINI });
    const { posts, host } = drawer();
    host.receive({ type: 'theme', theme: 'dark' });
    host.receive({ type: 'show', scene: scene.id, key: 'k' + level, level: scene.level, visual: visualAt(scene, -1) });
    run(800);
    for (let k = 0; k < scene.steps.length; k++) { host.receive({ type: 'show', scene: scene.id, key: 'k' + level + k, level: scene.level, visual: visualAt(scene, k) }); run(300); }
    const failed = posts.filter((m) => m.type === 'failed');
    if (failed.length) throw new Error('level ' + level + ' failed: ' + failed[0].message);
    if (!posts.some((m) => m.type === 'shown')) throw new Error('level ' + level + ' never reported "shown"');
    if (level === 4 && !posts.find((m) => m.type === 'shown').controls) throw new Error('level 4 should have sliders');
  }
});

test('a broken AI answer or picture is reported, never a silent blank', async () => {
  fakeGemini('I cannot draw that.');
  const section = { k: 9, at: 0, title: 'x', text: 'Nothing. ' + Math.random() };
  let err = null;
  try { await makeScene({ section, request: { mode: 'upTo', level: 2 }, ai: GEMINI }); } catch (e) { err = e; }
  if (!(err instanceof AiError) || err.kind !== 'bad') throw new Error('expected a "bad answer" error, got ' + err);
  const { posts, host } = drawer();
  host.receive({ type: 'show', scene: 's', key: 'a', level: 2, visual: { kind: 'video' } });
  if (!posts.some((m) => m.type === 'failed' && m.key === 'a')) throw new Error('an unknown picture type must report "failed"');
  host.receive({ type: 'show', scene: 's', key: 'b', level: 2, visual: { kind: 'diagram', items: 'not a list' } });
  if (!posts.some((m) => m.key === 'b')) throw new Error('every picture must report back');
});

test('light/dark follows the colour the page really gives its text, and drawings sit on the app background', () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  // Dec 12: inside the Claude copy the device said light but the page was drawn dark.
  VL.theme = 'auto';
  sandbox.getComputedStyle = () => ({ color: 'rgb(232, 235, 240)' }); // light text = a dark page
  VL.darkAgain();
  assert(VL.dark() === true, 'light text should mean dark colours for the pictures');
  sandbox.getComputedStyle = () => ({ color: 'rgb(22, 24, 29)' });
  VL.darkAgain();
  assert(VL.dark() === false, 'dark text should mean light colours');
  delete sandbox.getComputedStyle;
  VL.darkAgain();
  assert(VL.dark() === false, 'without a readable colour it follows the device');
  // the diagram: no panel of its own (it sits on the app's background, Omer Dec 12), and the
  // view grows to show a shape the AI put outside it
  const el = mk('div');
  VL.plugins.diagram.mount(el, { kind: 'diagram', view: [400, 300], items: [{ id: 'a', shape: 'circle', x: 500, y: 150, r: 20, fill: 'plus' }] });
  const svg = el.childNodes[0];
  assert(!svg.childNodes.some((n) => n.attrs && n.attrs.fill === VL.color('paper') && n.tagName === 'rect' && !n.attrs.id), 'no panel in the paper colour any more');
  const vb = svg.attrs.viewBox.split(' ').map(Number);
  assert(vb[0] + vb[2] >= 520, 'the view should reach the circle at x = 500: ' + svg.attrs.viewBox);
});

// Omer, Dec 12: with a real Gemini key the 3D half stayed empty and the formula read "C = εA/1 .5".
// These are answers written the ways an AI tends to get them slightly wrong.
test('3D answers in other spellings are tidied into something that draws', () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const odd = [
    { kind: 'scene3d', objects: [{ type: 'cube', position: { x: 0, y: 0, z: 0 }, dimensions: [1, 0.1, 1], colour: 'metal' }, { shape: 'cylinder', center: [0, 1, 0], radius: 0.3, height: 2 }] },
    { kind: 'scene3d', objects: [{ shape: 'plate', at: ['1 cm', '0', '0'], size: '2' }, { shape: 'arrow', start: [0, 0, 0], end: [1, 1, 1] }, { shape: 'text', at: [0, 2, 0], text: 'E' }] },
    { kind: 'scene3d', items: [{ shape: 'sphere', at: [500, 500, 500], r: 40 }, { shape: 'sphere', at: [700, 500, 500], r: 40 }] },
    { kind: 'scene3d', shapes: { left: { shape: 'box', at: [-1, 0, 0], size: [0.2, 2, 2] }, right: { shape: 'box', at: '=d', size: [0.2, 2, 2] } } },
    { kind: 'scene3d', camera: { yaw: 45, pitch: 30, dist: 500 }, objects: [{ shape: 'flow', from: [0, 0, 0], to: [2, 0, 0], count: 5 }] },
  ];
  for (const v of odd) {
    const { spec, notes } = VL.fix3d(v, { d: 1.5 });
    assert(spec.objects.length > 0, 'nothing left of ' + JSON.stringify(v));
    for (const o of spec.objects) assert(['box', 'sphere', 'cylinder', 'tube', 'line', 'arrow', 'label', 'flow'].includes(o.shape), 'unknown shape ' + o.shape);
    const el = mk('div');
    const inst = VL.plugins.scene3d.mount(el, v);
    run(600);
    const r = inst.report();
    assert(r.drawnLastFrame > 0, 'drew nothing for ' + JSON.stringify(v) + ' ' + JSON.stringify(notes));
    inst.destroy && inst.destroy();
  }
  // a scene with nothing usable is an error (so the simple picture is shown), not a blank panel
  let threw = false;
  try { VL.plugins.scene3d.mount(mk('div'), { kind: 'scene3d', objects: [{ shape: 'teapot' }] }); } catch (e) { threw = true; }
  assert(threw, 'an empty 3D scene should fail out loud');
});

test('slider values never go inside a formula, and formulas lose stray $ marks', () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const r = VL.resolve({ tex: '\\frac{\\varepsilon A}{d}', text: 'd = {d} mm', x: '=d*2', cards: [{ big: '\\frac{A}{d}', tex: true }] }, { d: 1.5 });
  assert(r.tex === '\\frac{\\varepsilon A}{d}', 'formula changed: ' + r.tex);
  assert(r.text === 'd = 1.5 mm' && r.x === 3, 'plain text/number not filled in');
  assert(r.cards[0].big === '\\frac{A}{d}', 'card formula changed');
  assert(VL.cleanTex('$C = \\frac{Q}{V}$') === 'C = \\frac{Q}{V}', 'dollar signs kept');
  assert(VL.cleanTex('\\\\(E = \\\\frac{V}{d}\\\\)') === 'E = \\frac{V}{d}', 'doubled backslashes kept: ' + VL.cleanTex('\\\\(E = \\\\frac{V}{d}\\\\)'));
});

test('a pair with one half that cannot be drawn shows the other half alone', () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const el = mk('div');
  const inst = VL.plugins.pair.mount(el, { kind: 'pair', a: { kind: 'formula', tex: 'C = \\frac{Q}{V}' }, b: { kind: 'scene3d', objects: [] } });
  run(400);
  const r = inst.report();
  assert(r.b && r.b.left_out, 'the empty half should be left out');
  assert(r.a && !r.a.left_out, 'the good half should stay');
  let threw = false;
  try { VL.plugins.pair.mount(mk('div'), { kind: 'pair', a: { kind: 'scene3d', objects: [] }, b: { kind: 'nope' } }); } catch (e) { threw = true; }
  assert(threw, 'two broken halves should fail out loud');
});

// Omer's reports, Dec 12: the 3D halves of Gemini's real answers (tests/fixtures, Hebrew words
// replaced) must all come out of VL.fix3d as shapes the drawer knows; an arrow written as
// "arrow": true stays an arrow (it used to become a plain line).
test('the 3D halves of the recorded Gemini answers all become known shapes', async () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const { parseScene } = await import('../js/ai/prompt.js');
  const answers = JSON.parse(fs.readFileSync(new URL('./fixtures/gemini-answers.json', import.meta.url), 'utf8'));
  const known = ['box', 'sphere', 'line', 'arrow', 'label', 'cylinder', 'plane', 'cone', 'flow'];
  let n = 0, arrows = 0;
  for (const a of answers) {
    const o = parseScene(a.raw);
    const sc = { visual: o.visual, steps: (o.steps || []).filter((s) => s && s.visual) };
    for (let i = -1; i < sc.steps.length; i++) {
      const v = visualAt(sc, i);
      for (const h of v.kind === 'pair' ? [v.a, v.b] : [v]) {
        if (!h || h.kind !== 'scene3d') continue;
        const { spec } = VL.fix3d(h, {});
        for (const ob of spec.objects || []) { n++; if (ob.shape === 'arrow') arrows++; assert(known.includes(ob.shape), 'answer ' + a.n + ': ' + JSON.stringify(ob).slice(0, 150)); }
      }
    }
  }
  assert(n > 20, 'the 3D halves hold objects: ' + n);
  assert(arrows > 0, 'arrows stay arrows');
});

// Omer's report, Dec 19 (round 21): the picture jumped in again on every sentence, a formula sat
// outside its card white on white, sliders changed nothing, and "no text" hid the formulas too.
test('round 21: still picture, formula in its card, sliders that work, labels apart from board text', () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const all = (n, f, out = []) => { if (f(n)) out.push(n); for (const c of n.childNodes || []) all(c, f, out); return out; };
  const cls = (c) => (n) => n.classList && n.classList.contains(c);
  const tag = (g) => (n) => n.tagName === g;
  const root = mk('div');
  const posts = [];
  const host = VL.host(root, (m) => posts.push(m));
  const v = { kind: 'diagram', items: [
    { id: 'card', shape: 'rect', x: 30, y: 120, w: 340, h: 100, fill: '#ffffff' },
    { id: 'f', shape: 'tex', x: 50, y: 130, w: 300, h: 60, tex: 'Q = I t' },
    { id: 'name', shape: 'text', x: 200, y: 20, text: 'תיל', size: 13 },
    { id: 'calc', shape: 'text', x: 200, y: 200, text: 'Q = {=I*t} C', size: 13 },
    { id: 'wire', shape: 'line', x1: 0, y1: 60, x2: 400, y2: 60, flow: '=I/2' }],
    controls: [{ id: 'I', min: 0, max: 5, value: 2 }, { id: 'unused', min: 0, max: 1, value: 0 }, { id: 't', min: 1, max: 10, value: 5 }] };
  host.receive({ type: 'show', scene: 's/4', key: 's#0', level: 4, visual: v });
  run(800);
  const first = all(root, cls('visual'))[0];
  assert(first, 'nothing drawn');
  // 1. the next sentence with the same picture: nothing is redrawn
  host.receive({ type: 'show', scene: 's/4', key: 's#1', level: 4, visual: JSON.parse(JSON.stringify(v)) });
  run(100);
  assert(all(root, cls('visual'))[0] === first && posts.filter((p) => p.type === 'shown').length === 2, 'same picture redrawn');
  // 3. a slider nothing uses is left out; a calculation inside a text is filled in
  const sliders = all(root, cls('vl-ctl'));
  assert(sliders.length === 2, 'unused slider kept: ' + sliders.length);
  const texts = all(root, tag('text')).map((t) => t.textContent);
  assert(texts.includes('Q = 10 C'), 'calculation not filled: ' + texts.join(' | '));
  // 2. the formula's box starts at its x, y (inside the card)
  const fo = all(root, tag('foreignObject'))[0];
  assert(+fo.getAttribute('x') === 50 && +fo.getAttribute('y') === 130, 'formula box moved: ' + fo.getAttribute('x'));
  // 4. the lone name is a label, the text inside the card is board text
  const byText = (s) => all(root, tag('text')).find((t) => t.textContent === s);
  assert(byText('תיל').classList.contains('lab'), 'name not a label');
  assert(!byText('Q = 10 C').classList.contains('lab'), 'card text taken for a label');
  host.receive({ type: 'clear' });
});

test('round 21: colours written for a light page turn round on a dark one', () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const was = VL.dark;
  VL.dark = () => true;
  const lightOf = (c) => +/(\d+)%\)$/.exec(c)[1];
  assert(lightOf(VL.adapt('#f8fafc', 'fill')) < 30, 'white card stays white: ' + VL.adapt('#f8fafc', 'fill'));
  assert(lightOf(VL.adapt('#334155', 'ink')) > 65, 'dark text stays dark');
  assert(VL.adapt('#4a8ff0', 'fill') === '#4a8ff0', 'a middle colour changed');
  assert(VL.adapt('acc', 'fill') === VL.color('acc'), 'named colour');
  VL.dark = () => false;
  assert(VL.adapt('#f8fafc', 'fill') === '#f8fafc', 'light page changed a light card');
  VL.dark = was;
  assert(VL.resolve('R = =6*s*s ohm', { s: 2 }) === 'R = 24 ohm', 'bare calculation: ' + VL.resolve('R = =6*s*s ohm', { s: 2 }));
  assert(VL.resolve('V = I*R', { I: 2 }) === 'V = I*R', 'a formula text was calculated');
});

test('round 21: a ready-made model\'s particles follow a slider and stop at 0', async () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  await VL.models.need(['circuit']);
  const speeds = (flow) => VL.models.expand({ kind: 'scene3d', model: 'circuit', flow }).objects.filter((o) => o.shape === 'flow').map((o) => o.speed);
  assert(speeds(0).length && speeds(0).every((s) => s === 0), 'particles still move at 0: ' + speeds(0));
  assert(speeds(2).every((s) => s > 0.1), 'particles not faster at 2');
});

test('a value with no slider to fill it is left out, not shown as raw maths (Omer, Dec 19)', () => {
  const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
  const t = (s) => VL.dropUnfilled(s, 'text');
  assert(t('הספק = {=V*V/R:1} W') === 'הספק', t('הספק = {=V*V/R:1} W'));
  assert(t('זרם = {I} A') === 'זרם', 'name left out');
  assert(t('תיילים') === 'תיילים', 'plain text kept');
  assert(t('$\\frac{V}{R}$') === '$\\frac{V}{R}$', 'LaTeX kept');
  assert(VL.dropUnfilled('{V}', 'tex') === '{V}', 'formula field kept');
});
