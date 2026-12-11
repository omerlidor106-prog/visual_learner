// Runs every picture of the capacitors lesson through the frame's picture types (plugins)
// with a stand-in page, forwards and backwards, to catch script errors. It checks that the
// pictures run, not how they look (that needs a real browser: tests/browser-flow.cjs).
import { test } from 'node:test';
import fs from 'fs'; import vm from 'vm';
import { cleanPlan, visualAt } from '../js/visual/plan.js';
const anyCtx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {})), set: (t, k, v) => { t[k] = v; return true; } });
let nodes = 0;
function mk(tag) {
  nodes++;
  const n = { tagName: tag, childNodes: [], attrs: {}, style: { setProperty() {} }, dataset: {}, _cls: new Set(), parentNode: null, clientWidth: 400, clientHeight: 300, width: 0, height: 0,
    get firstChild() { return this.childNodes[0] || null; }, get children() { return this.childNodes; },
    setAttribute(k, v) { this.attrs[k] = String(v); }, removeAttribute(k) { delete this.attrs[k]; }, getAttribute(k) { return this.attrs[k]; },
    appendChild(c) { if (c.parentNode) c.remove(); c.parentNode = this; this.childNodes.push(c); return c; },
    append(...cs) { cs.forEach((c) => this.appendChild(c)); },
    remove() { if (this.parentNode) { const a = this.parentNode.childNodes; a.splice(a.indexOf(this), 1); this.parentNode = null; } },
    querySelector() { return null; }, addEventListener() {}, removeEventListener() {}, setPointerCapture() {}, getBoundingClientRect() { return { width: 400, height: 300, left: 0, top: 0 }; },
    getContext() { return anyCtx; },
    classList: null, _text: '',
    get textContent() { return this._text; }, set textContent(v) { this._text = String(v); this.childNodes = []; },
    set className(v) { this._cls = new Set(String(v).split(/\s+/).filter(Boolean)); },
    set hidden(v) { this._hidden = v; },
  };
  n.classList = { add: (...c) => c.forEach((x) => n._cls.add(x)), remove: (...c) => c.forEach((x) => n._cls.delete(x)), toggle: (c, on) => { (on ?? !n._cls.has(c)) ? n._cls.add(c) : n._cls.delete(c); }, contains: (c) => n._cls.has(c) };
  return n;
}
let rafQ = [];
let now = 0;
const sandbox = {
  document: { createElement: mk, createElementNS: (ns, t) => mk(t), getElementById: () => mk('div') },
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  requestAnimationFrame: (f) => { rafQ.push(f); return rafQ.length; }, cancelAnimationFrame() {},
  performance: { now: () => now }, devicePixelRatio: 1, setTimeout: (f) => f(), Math, JSON, String, Number, Array, Object, Set, Map, console,
  katex: { render(tex, el) { el.textContent = tex; } },
  addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, parent: { postMessage() {} },
};
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const f of ['kit', 'plugins/diagram', 'plugins/graph', 'plugins/scene3d', 'plugins/cards', 'plugins/formula'])
  vm.runInContext(fs.readFileSync(new URL(`../frame/${f}.js`, import.meta.url), 'utf8'), sandbox, { filename: f });
const VL = sandbox.VL;
const run = (ms) => { for (let t = 0; t < ms; t += 50) { now += 50; const q = rafQ; rafQ = []; q.forEach((f) => f(now)); } };
test('every picture of the capacitors lesson runs, step by step and back', () => {
const plan = cleanPlan(JSON.parse(fs.readFileSync(new URL('../lessons/capacitors-1/plan.json', import.meta.url), 'utf8')));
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
