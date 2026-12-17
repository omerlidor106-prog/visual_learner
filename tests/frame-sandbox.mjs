// A stand-in page for the picture frame's scripts (frame/*.js) in Node: a tiny fake DOM, fake
// animation frames and timers, and every frame script loaded in the order frame/frame.html loads
// them. Shared by tests/frame-plugins.test.mjs and tests/concept-plugins.test.mjs.
import fs from 'fs'; import vm from 'vm';
const anyCtx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? (t) => ({ width: String(t).length * 7 }) : () => {})), set: (t, k, v) => { t[k] = v; return true; } });
let nodes = 0;
export function mk(tag) {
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
let timers = [];
let timerId = 0;
let now = 0;
export const sandbox = {
  document: { createElement: mk, createElementNS: (ns, t) => mk(t), getElementById: () => mk('div'), documentElement: mk('html') },
  Event: class { constructor(type) { this.type = type; } },
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  requestAnimationFrame: (f) => { rafQ.push(f); return rafQ.length; }, cancelAnimationFrame() {},
  performance: { now: () => now }, devicePixelRatio: 1, setTimeout: (f, ms) => { timers.push({ due: now + (ms || 0), f, id: ++timerId }); return timerId; }, clearTimeout: (id) => { timers = timers.filter((t) => t.id !== id); }, Math, JSON, String, Number, Array, Object, Set, Map, console,
  katex: { render(tex, el) { el.textContent = tex; } },
  addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, parent: { postMessage() {} },
};
sandbox.window = sandbox;
vm.createContext(sandbox);
// the scripts in the order frame/frame.html loads them
// the scripts in the order frame/frame.html loads them (read from the page itself, so the two never differ)
const page = fs.readFileSync(new URL('../frame/frame.html', import.meta.url), 'utf8');
export const FRAME_FILES = [...page.matchAll(/<script src="([^"]+)\.js"><\/script>/g)].map((m) => m[1]).filter((f) => !f.startsWith('../') && f !== 'frame');
for (const f of FRAME_FILES)
  vm.runInContext(fs.readFileSync(new URL(`../frame/${f}.js`, import.meta.url), 'utf8'), sandbox, { filename: f });
// every family of ready-made 3D models (the page loads them only when needed; the tests want them all)
for (const f of fs.readdirSync(new URL('../frame/models/', import.meta.url)).filter((f) => f.endsWith('.js') && f !== 'index.js').sort())
  vm.runInContext(fs.readFileSync(new URL(`../frame/models/${f}`, import.meta.url), 'utf8'), sandbox, { filename: 'models/' + f });
export const VL = sandbox.VL;
export const run = (ms) => { for (let t = 0; t < ms; t += 50) { now += 50; const q = rafQ; rafQ = []; q.forEach((f) => f(now)); const due = timers.filter((x) => x.due <= now); timers = timers.filter((x) => x.due > now); due.forEach((x) => x.f()); } };
