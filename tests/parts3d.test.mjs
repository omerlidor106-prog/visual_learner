// The ready-made 3D parts (frame/parts3d.js) and the extrude / lathe shapes (frame/scene3d-solids.js),
// Dec 19, round 25 (the Visualize experiment): every part becomes only shapes the drawer knows and
// none is dropped; a gear has its teeth and hole and stays where it was put; a solid turns with
// `spin`; and every try-out recipe for Omer's two lectures draws and changes with its steps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VL, run, mk } from './frame-sandbox.mjs';
import { partsAnswer } from '../js/ai/live/tryout-parts.js';
import { visualAt } from '../js/visual/plan.js';

const KNOWN = new Set(['box', 'cylinder', 'sphere', 'ellipsoid', 'tube', 'flow', 'line', 'arrow', 'label', 'extrude', 'lathe']);
const SAMPLE = [
  { id: 'g', shape: 'gear', at: [1, 0, 0], teeth: 12, r: 0.6, label: 'גלגל' },
  { id: 's', shape: 'spring', from: [0, 0, 0], to: [0, 1, 0], r: 0.2, turns: 5 },
  { id: 'sh', shape: 'axle', from: [-1, 0, 0], to: [1, 0, 0] },
  { id: 'p', shape: 'pipe', path: [[0, 0, 0], [1, 0, 0], [1, 1, 0]], flow: true },
  { id: 'a', shape: 'struts', at: [0, 0, 0], ends: [[1, 0, 0], [0, 0, 1]] },
  { id: 'f', shape: 'heat_sink', at: [0, 0, 0], count: 5 },
  { id: 'b', shape: 'bolts', at: [0, 0, 0], radius: 0.5, count: 6 },
  { id: 'r', shape: 'Propeller', at: [0, 1, 0], r: 0.5, blades: 3 },
  { id: 'm', shape: 'spray', from: [0, 1, 0], dir: [0, -1, 0], drift: [0.3, 0, 0] },
  { id: 'rb', shape: 'ribbon', path: [[0, 0, 0], [1, 1, 0], [2, 0, 0]], colors: ['red', '#3366ff'] },
  { id: 'v', shape: 'beaker', at: [0, -1, 0], fill: 0.5 },
];

test('every part becomes shapes the drawer knows, and none is dropped', () => {
  const v = VL.parts3d.expand({ kind: 'scene3d', objects: SAMPLE });
  for (const o of v.objects) assert.ok(KNOWN.has(o.shape), o.id + ': ' + o.shape);
  const ids = v.objects.map((o) => o.id);
  for (const p of SAMPLE) assert.ok(ids.some((id) => id === p.id || id.startsWith(p.id + '.')), p.id + ' missing');
  const fx = VL.fix3d(v, {});
  assert.equal(fx.notes.dropped.length, 0, fx.notes.dropped.join('; '));
  assert.equal(fx.spec.objects.length, v.objects.length);
  // the name stands at the edge with a line to the part
  assert.ok(v.objects.some((o) => o.id === 'g.name' && o.shape === 'label' && o.pin && o.text === 'גלגל'));
});

test('a gear has its teeth and hole and stays where it was put; a scene without parts is left alone', () => {
  const [g] = VL.parts3d.expand({ objects: [{ id: 'g', shape: 'cog', at: [2, 1, 0], teeth: 10 }] }).objects;
  assert.equal(g.shape, 'extrude');
  assert.equal(g.at.join(), '2,1,0');
  assert.equal(g.outline.length, 10 * 8);
  assert.ok(g.hole > 0 && g.spin);
  const plain = { kind: 'scene3d', objects: [{ id: 'b', shape: 'box' }] };
  assert.equal(VL.parts3d.expand(plain), plain);
});

test('extrude and lathe have closed faces facing outward; a hole goes through', () => {
  const sq = VL.solids3d.extrude({ outline: [[-1, -1], [1, -1], [1, 1], [-1, 1]], hole: 0.5, depth: 1, at: [0, 0, 0] });
  // 4 outer walls + 18 hole walls + 2 caps with a hole
  assert.equal(sq.faces.length, 4 + 18 + 2);
  assert.ok(sq.faces.filter((f) => f.cap).every((f) => f.h && f.h.length === 18));
  const right = sq.faces[1]; // the wall from (1,-1) to (1,1) faces +x
  assert.ok(right.n[0] > 0.99, JSON.stringify(right.n));
  const cup = VL.solids3d.lathe({ profile: [[0, 0], [1, 0], [1, 2]], open: true, at: [0, 0, 0], sides: 12 });
  assert.equal(cup.faces.filter((f) => f.cap).length, 0); // open top; the bottom is a flat ring from the centre
  const wall = cup.faces.find((f) => f.smooth && Math.abs(f.n[1]) < 0.01);
  assert.ok(Math.hypot(wall.n[0], wall.n[2]) > 0.99);
});

test('every try-out recipe for the two lectures draws, turns its rotors and lights parts with the steps', () => {
  const body = 'רחפנים חקלאיים מרססים. המצלמה רואה. הכדור עף.';
  for (const name of ['drone', 'spray', 'ndvi', 'rtk', 'tennis', 'hawkeye', 'imu', 'shoe', 'gears']) {
    const a = JSON.parse(partsAnswer(name, body));
    assert.equal(a.steps.length, 2, name);
    const el = mk('div');
    const inst = VL.plugins.scene3d.mount(el, a.visual);
    run(800);
    const r = inst.report();
    assert.ok(r.drawnLastFrame > 10, name + ' drew too little: ' + r.drawnLastFrame);
    assert.equal(r.fix.dropped.length, 0, name + ': ' + r.fix.dropped.join('; '));
    const step = visualAt({ visual: a.visual, steps: a.steps }, 1);
    assert.ok(step.objects.some((o) => o.pulse), name + ': the step lit nothing');
    inst.update(step);
    run(400);
    assert.ok(inst.report().drawnLastFrame > 10, name + ' step');
    inst.destroy && inst.destroy();
  }
});

test('the recipe follows the section: drones, light on leaves, a running shoe', () => {
  const pick = (t) => JSON.parse(partsAnswer('1', t)).title;
  assert.match(pick('רחפן מעל מטע הדרים'), /רחפן/);
  assert.match(pick('הכלורופיל בולע אור אדום ומחזיר אינפרה-אדום'), /עלה/);
  assert.match(pick('נעלי ריצה עם קצף ולוח פחמן'), /סוליית/);
});
