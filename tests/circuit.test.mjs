// The "circuit" picture (frame/plugins/circuit.js, Omer Dec 19: show the very circuit of the worked
// example): the currents and voltages it works out, that it draws step by step, and that a step can
// switch from the general picture to the example's own picture (plan.js merge, tidy.js tidyChange).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VL, run, mk } from './frame-sandbox.mjs';
import { visualAt } from '../js/visual/plan.js';

const near = (a, b) => Math.abs(a - b) < 1e-9;

test('series: 3 Ω and 6 Ω on 18 V give 2 A, 6 V and 12 V', () => {
  const s = VL.circuitSolve({ V: 18, parts: [{ id: 'r1', type: 'resistor', R: 3 }, { id: 'r2', type: 'resistor', R: 6 }] });
  assert.ok(near(s.I, 2));
  assert.ok(near(s.out.r1.U, 6) && near(s.out.r2.U, 12));
});

test('parallel branches share the voltage and split the current; an open switch stops it', () => {
  const s = VL.circuitSolve({ V: 12, parts: [{ id: 'g', type: 'parallel', parts: [{ id: 'a', R: 6 }, { id: 'b', R: 3 }] }] });
  assert.ok(near(s.I, 6) && near(s.out.a.I, 2) && near(s.out.b.I, 4) && near(s.out.a.U, 12));
  const o = VL.circuitSolve({ V: 9, parts: [{ id: 'r', R: 3 }, { id: 's', type: 'switch', open: true }] });
  assert.equal(o.I, 0);
  assert.ok(near(o.out.r.U, 0) && near(o.out.s.U, 9));
});

test('it draws, lights the part being read and changes with a slider', () => {
  const el = mk('div');
  const v = { kind: 'circuit', V: 18, parts: [{ id: 'r1', type: 'resistor', R: 3, name: 'R1' }, { id: 'l', type: 'bulb', R: 6 }], active: 'r1' };
  const inst = VL.plugins.circuit.mount(el, v);
  run(600);
  const texts = [];
  const walk = (n) => { if (n.tagName === 'text') texts.push(n.textContent); (n.childNodes || []).forEach(walk); };
  walk(el);
  assert.ok(texts.includes('6 V') && texts.includes('2 A'), texts.join(' | '));
  inst.update({ ...v, V: 9 }, { instant: true });
  run(600);
  texts.length = 0; walk(el);
  assert.ok(texts.includes('1 A'), texts.join(' | '));
  inst.destroy();
});

test('a step can swap the general picture for the example\'s own circuit', () => {
  const scene = {
    id: 's', from: '', visual: { kind: 'pair', a: { kind: 'formula', tex: 'R=R_1+R_2' }, b: { kind: 'scene3d', model: 'circuit', active: 'battery' } },
    steps: [
      { from: 'דוגמה קצרה', visual: { b: { kind: 'circuit', V: 18, parts: [{ id: 'r1', R: 3 }, { id: 'r2', R: 6 }] } } },
      { from: 'המתח על הראשון', visual: { b: { active: 'r1' } } },
    ],
  };
  const v1 = visualAt(scene, 0);
  assert.equal(v1.b.kind, 'circuit');
  assert.equal(v1.b.model, undefined, 'nothing of the old 3D picture is left in it');
  assert.equal(v1.b.replace, undefined);
  assert.equal(visualAt(scene, 1).b.active, 'r1');
  assert.equal(visualAt(scene, -1).b.kind, 'scene3d');
});
