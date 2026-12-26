// The ready-made 3D models (frame/model-kit.js, frame/models/*.js; Omer, Dec 13) and the
// illustration library (frame/icon-kit.js, frame/icons/*.js): every model draws, with each of
// its parts lit in turn; the list the AI is shown (js/visual/model-names.js) matches the
// models; a step that names a part of a model in a pair goes to the 3D half; icons load.
import { test } from 'node:test';
import fs from 'fs';
import { VL, run, mk, sandbox } from './frame-sandbox.mjs';
import { MODELS } from '../js/visual/model-names.js';
import { ICON_NAMES } from '../js/visual/icon-names.js';
import { modelList, indexText } from '../tools/build-model-list.mjs';
import { visualAt } from '../js/visual/plan.js';

const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

test('every model draws, and lighting each part changes what is drawn', () => {
  for (const name of VL.models.names()) {
    const el = mk('div');
    const inst = VL.plugins.scene3d.mount(el, { kind: 'scene3d', model: name });
    run(600);
    assert(inst.report().drawnLastFrame > 5, name + ' drew too little');
    for (const part of VL.models.partsOf(name)) {
      inst.update({ kind: 'scene3d', model: name, active: part });
      run(400);
      assert(inst.report().drawnLastFrame > 3, name + '/' + part + ' drew too little');
    }
    inst.destroy && inst.destroy();
  }
});

test('a model inside the objects list, with the AI\'s own labels, at a place and size', () => {
  const v = { kind: 'scene3d', objects: [{ id: 'c', shape: 'model', model: 'Cell', active: 'Nucleus', labels: { nucleus: 'גרעין התא' }, at: [0.5, 0, 0], scale: 0.8 },
    { id: 'x', shape: 'arrow', from: [-3, 2, 0], to: [-1, 1, 0] }] };
  const e = VL.models.expand(v);
  assert(e.objects.some((o) => o.id === 'x'), 'the loose arrow was lost');
  assert(e.objects.some((o) => o.shape === 'label' && o.text === 'גרעין התא' && o.pill), 'the lit part should carry the AI\'s label on a badge');
  const plain = VL.models.expand({ kind: 'scene3d', objects: [{ ...v.objects[0], active: undefined }] });
  const full = (id) => plain.objects.find((o) => o.id === id)?.opacity ?? 1;
  assert(e.objects.filter((o) => o.id.startsWith('c.membrane') && !o.id.endsWith('.name')).every((o) => o.opacity <= full(o.id) * 0.5), 'other parts should fade');
  const other = e.objects.find((o) => o.id === 'c.membrane.name');
  assert(other && other.minor && other.pin, 'the other parts\' names should stay, marked minor, pointing at their part');
  assert(e.camera && Number.isFinite(e.camera.yaw), 'the camera should turn to the part');
  const bad = VL.models.expand({ kind: 'scene3d', model: 'teapot' });
  assert(bad.modelNotes && /teapot/.test(bad.modelNotes[0]), 'an unknown model should be noted');
});

test('the model list the AI is shown matches the models (run node tools/build-model-list.mjs)', () => {
  assert(JSON.stringify(modelList()) === JSON.stringify(MODELS), 'js/visual/model-names.js is out of date');
  assert(fs.readFileSync(new URL('../frame/models/index.js', import.meta.url), 'utf8') === indexText(), 'frame/models/index.js is out of date');
});

test('a step that names a model part goes to the 3D half of a pair', () => {
  const scene = { section: 0, visual: { kind: 'pair', a: { kind: 'process', nodes: [{ id: 'n1', text: 'א' }, { id: 'n2', text: 'ב' }], active: 'n1' },
    b: { kind: 'scene3d', model: 'cell', active: 'membrane' } }, steps: [{ visual: { active: 'mitochondria' } }, { visual: { active: 'n2' } }] };
  const v1 = visualAt(scene, 0), v2 = visualAt(scene, 1);
  assert(v1.b.active === 'mitochondria' && v1.a.active === 'n1', 'model part went to the wrong half: ' + JSON.stringify(v1));
  assert(v2.a.active === 'n2', 'node went to the wrong half');
});

test('icon packs hold every catalog name, and an icon is filled in once its pack loads', () => {
  const idx = sandbox.VL.iconIndex;
  for (const [dom, names] of Object.entries(ICON_NAMES)) {
    const src = fs.readFileSync(new URL(`../frame/icons/${dom}.js`, import.meta.url), 'utf8');
    for (const n of names) {
      const home = idx.home[n];
      assert(home, n + ' has no pack');
      if (home === dom) assert(src.includes(JSON.stringify(n) + ':'), n + ' missing from pack ' + dom);
    }
  }
  assert(VL.icons.nameOf('🧬') === 'dna' || VL.icons.has('🧬'), 'an emoji should map to its illustration');
  // load a pack the way the frame would, then fill an icon
  const svg = mk('svg');
  VL.icons.into(svg, 'capacitor', [0, 0, 32]);
  const pack = idx.home.capacitor;
  const code = fs.readFileSync(new URL(`../frame/icons/${pack}.js`, import.meta.url), 'utf8');
  new Function('VL', code)(VL);
  run(100);
  const g = svg.children[svg.children.length - 1];
  assert(g && g.innerHTML && g.innerHTML.length > 50, 'the icon was not filled in');
});

test('the try-out model answers read, and each step lights the next part', async () => {
  const { modelAnswer } = await import('../js/ai/live/tryout-models.js');
  const { readJson } = await import('../js/ai/prompt.js');
  const { tidyScene } = await import('../js/visual/tidy.js');
  const words = Array.from({ length: 60 }, (_, i) => 'מילה' + i).join(' ');
  for (let k = 0; k < Object.keys(MODELS).length * 2; k++) {
    const a = readJson(modelAnswer('mix', words));
    const scene = tidyScene({ section: 0, visual: a.visual, steps: a.steps });
    const name = a.visual.model || a.visual.objects[0].model;
    assert(scene.steps.length === Math.min(5, Object.keys(MODELS[name].parts).length - 1), name + ': steps lost');
    scene.steps.forEach((s, i) => {
      const v = VL.models.expand(visualAt(scene, i));
      const want = Object.keys(MODELS[name].parts)[i + 1];
      const lit = v.objects.find((o) => o.shape === 'label' && o.pill);
      assert(lit && lit.id.includes('.' + want + '.'), `${name} step ${i}: wanted ${want}, got ${lit && lit.id}`);
    });
  }
});

test('slab, turned and curve: a model with them grows evenly with `scale`, and a curve passes through its points', () => {
  const { slab, turned, curve } = VL.models.make;
  VL.models.add('test_shapes', { title: 'x', words: [], parts: { a: { name: 'a', objects: [slab([1, 0, 0], [[0, 0], [1, 0], [0, 1]], 0.4, '#fff'), turned([0, 0, 0], [[0.5, 0], [0.2, 1]], '#fff')] } } });
  const parts = (scale) => VL.models.expand({ kind: 'scene3d', objects: [{ id: 'm', shape: 'model', model: 'test_shapes', scale }] }).objects;
  const [one, two] = [parts(1), parts(2)].map((l) => ({ s: l.find((o) => o.outline), t: l.find((o) => o.profile) }));
  assert(two.s.depth === one.s.depth * 2 && two.s.outline[1][0] === one.s.outline[1][0] * 2, 'the slab did not grow');
  assert(two.t.profile[1][1] === one.t.profile[1][1] * 2, 'the turned shape did not grow');
  const pts = [[0, 0], [1, 2], [3, 1]], c = curve(pts, 4);
  assert(pts.every((p) => c.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-9)), 'the curve misses a point');
});
