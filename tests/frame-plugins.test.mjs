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
    querySelector() { return null; }, addEventListener() {}, setPointerCapture() {},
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
  addEventListener() {}, parent: { postMessage() {} },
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
