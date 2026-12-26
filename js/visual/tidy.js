// Turns a picture the AI wrote in its own way into the exact shape the picture frame draws
// (Omer, Dec 12: with a real Gemini key every flat drawing came out as an empty panel).
// Gemini rarely writes the field "shape"; it writes {"type":"rect"}, {"rect":true},
// {"rect":{"x":..,"y":..}} or {"text":{"x":..,"text":".."}}, and it writes a step's changes as
// one item ({"id":"plate1","stroke":"hl"}) or as a map of ids ({"plate1":{"x":120}}) instead of
// {"items":[...]}. Without this, the drawer skipped every shape and the steps changed nothing.
//
// tidyScene(scene) → the same scene with its picture and every step's changes in the canonical
// shape (see frame/plugins/diagram.js for flat drawings; 3D objects get their shape word, the
// rest of a 3D answer is tidied in the frame by VL.fix3d). finishVisual(v) guesses the shape of
// any flat item still without one, after the steps were applied. Neither ever throws.

import { isConcept, fixKind, tidyConceptVisual, tidyConceptChange } from './tidy-concept.js';
import { tidySceneVisual, tidySceneChange } from './tidy-scene.js';
import { MODELS } from './model-names.js';

const SHAPE_2D = {
  rect: 'rect', rectangle: 'rect', box: 'rect', square: 'rect', plate: 'rect', bar: 'rect',
  circle: 'circle', ellipse: 'circle', dot: 'circle', point: 'circle', ball: 'circle', charge: 'circle',
  line: 'line', segment: 'line', wire: 'line', connector: 'line',
  arrow: 'arrow', vector: 'arrow',
  polygon: 'polygon', poly: 'polygon', triangle: 'polygon',
  path: 'path', curve: 'path',
  text: 'text', label: 'text', caption: 'text',
  tex: 'tex', latex: 'tex', formula: 'tex', math: 'tex', equation: 'tex',
};
// words that, written as a key holding true or an object, say what a flat item is
const FLAG_2D = ['rect', 'rectangle', 'circle', 'ellipse', 'line', 'arrow', 'polygon', 'path', 'text', 'label', 'tex', 'latex', 'formula'];
const FLAG_3D = { box: 'box', cube: 'box', sphere: 'sphere', ball: 'sphere', line: 'line', arrow: 'arrow', vector: 'arrow', label: 'label', text: 'label', flow: 'flow' };
// keys of a picture that are settings, not items written as a map of ids
const TOP = ['kind', 'view', 'controls', 'title', 'caption', 'note', 'zoom', 'fit', 'camera', 'items', 'objects', 'a', 'b', 'level', 'remove',
  'active', 'reveal', 'nodes', 'links', 'sides', 'rows', 'curves', 'points', 'parts', 'center', 'tex', 'x', 'y', 'dir',
  'model', 'labels', 'names', 'allNames', 'art'];
// what lights a node of an idea picture (process, timeline, …): sent to the idea half of a pair
const LIGHT = ['active', 'highlight', 'focus', 'current', 'reveal'];

const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);
const word = (x) => String(x == null ? '' : x).toLowerCase().replace(/[\s_-]/g, '');

/** One flat item in the drawer's own words. `guess`: also guess a missing shape from its fields. */
export function item2d(o, guess) {
  if (!isObj(o)) return o;
  let it = { ...o };
  let shape = SHAPE_2D[word(it.shape)] || SHAPE_2D[word(it.type)] || (typeof it.kind === 'string' && SHAPE_2D[word(it.kind)]) || '';
  for (const f of FLAG_2D) {
    const v = it[f];
    if (v === true) { shape = shape || SHAPE_2D[f]; delete it[f]; }
    else if (isObj(v)) {
      // {"rect":{"x":..}} or {"text":{"x":..,"text":".."}}: the inner fields belong to the item
      shape = shape || SHAPE_2D[f];
      delete it[f];
      it = { ...it, ...v };
    }
  }
  if (shape) {
    it.shape = shape;
    if (SHAPE_2D[word(it.type)]) delete it.type;
  }
  // other names for the same fields
  const alias = (to, ...from) => { if (it[to] == null) for (const k of from) if (it[k] != null) { it[to] = it[k]; break; } };
  alias('w', 'width'); alias('h', 'height'); alias('r', 'radius');
  alias('x', 'cx'); alias('y', 'cy'); alias('size', 'fontSize', 'font_size', 'fontsize');
  if (it.shape === 'text') alias('text', 'label', 'content', 'value');
  if (it.shape === 'tex') alias('tex', 'latex', 'formula', 'math', 'text');
  if (it.shape === 'text' && isObj(it.text)) it.text = String(it.text.text ?? '');
  if (it.shape === 'line' || it.shape === 'arrow') {
    const pt = (p) => (Array.isArray(p) && p.length >= 2 ? p : isObj(p) && p.x != null ? [p.x, p.y] : null);
    const a = pt(it.from) || pt(it.start), b = pt(it.to) || pt(it.end);
    if (a && it.x1 == null) { it.x1 = a[0]; it.y1 = a[1]; }
    if (b && it.x2 == null) { it.x2 = b[0]; it.y2 = b[1]; }
    if (Array.isArray(it.points) && it.points.length >= 2 && it.x1 == null) {
      const p = it.points, q = p[p.length - 1];
      if (Array.isArray(p[0]) && Array.isArray(q)) { it.x1 = p[0][0]; it.y1 = p[0][1]; it.x2 = q[0]; it.y2 = q[1]; }
    }
    alias('x1', 'x'); alias('y1', 'y');
  }
  // a filled shape given only a colour: paint it in that colour (otherwise nothing shows)
  if (['rect', 'circle', 'polygon'].includes(it.shape) && it.fill == null && it.stroke == null && it.color != null) it.fill = it.color;
  if (!it.shape && guess) {
    it.shape = guessShape(it);
    if (it.shape === 'tex') alias('tex', 'latex', 'formula', 'math');
  }
  if (!it.shape) delete it.shape;
  return it;
}

function guessShape(it) {
  if (['tex', 'latex', 'formula', 'math'].some((k) => typeof it[k] === 'string')) return 'tex';
  if (it.text != null && (it.x != null || it.y != null)) return 'text';
  if (it.x1 != null || it.x2 != null) return 'line';
  if (Array.isArray(it.points)) return 'polygon';
  if (typeof it.d === 'string') return 'path';
  if (it.w != null && it.h != null) return 'rect';
  if (it.r != null && it.x != null) return 'circle';
  return '';
}

/** A 3D object with its shape word (the frame's VL.fix3d does the rest). */
export function object3d(o) {
  if (!isObj(o)) return o;
  if (o.shape != null || o.type != null || o.kind != null || o.geometry != null) return o;
  for (const [f, shape] of Object.entries(FLAG_3D)) {
    if (o[f] === true) { const out = { ...o, shape }; delete out[f]; return out; }
    if (isObj(o[f]) && f !== 'text' && f !== 'label') { const out = { ...o, ...o[f], shape }; delete out[f]; return out; }
  }
  return o;
}

// A list of items from whatever the AI wrote: a list, a map of ids, or one item.
function asList(x) {
  if (Array.isArray(x)) return x.filter(isObj);
  if (isObj(x)) return x.id != null ? [x] : Object.keys(x).filter((k) => isObj(x[k])).map((k) => ({ id: k, ...x[k] }));
  return [];
}

const CONCEPT_LIST = { compare: 'rows', plot: 'curves', labelled: 'parts' };
const listKey = (kind) => (kind === 'diagram' ? 'items' : kind === 'scene3d' ? 'objects' : '');
const fixItem = (kind, it, guess) => (kind === 'diagram' ? item2d(it, guess) : object3d(it));

/** A whole picture (the start of a scene). */
export function tidyVisual(v) {
  if (!isObj(v)) return v;
  if (typeof v.kind === 'string' && fixKind(v.kind) !== v.kind) v = { ...v, kind: fixKind(v.kind) };
  if (isConcept(v.kind)) return tidyConceptVisual(v);
  if (v.kind === 'scene') return tidySceneVisual(v);
  if (v.kind === 'pair') return { ...v, ...(isObj(v.a) ? { a: tidyVisual(v.a) } : {}), ...(isObj(v.b) ? { b: tidyVisual(v.b) } : {}) };
  if (v.kind === 'scene3d') v = lightWord(v);
  const key = listKey(v.kind);
  if (!key) return v;
  const raw = v[key] != null ? v[key] : key === 'objects' ? v.items : undefined;
  const out = { ...v, [key]: asList(raw).map((it, i) => fixItem(v.kind, it.id != null ? it : { ...it, id: 'i' + i }, true)) };
  if (key === 'objects' && v.objects == null) delete out.items;
  return out;
}

/** One step's changes, read against the picture they change. */
export function tidyChange(change, base) {
  if (!isObj(change) || !isObj(base)) return change;
  // a whole new picture (another type, or "replace": true): the worked example after the general
  // picture (Omer, Dec 19). It replaces what was there instead of being mixed into it (plan.js merge).
  if (change.replace === true || (typeof change.kind === 'string' && fixKind(change.kind) !== base.kind && change.kind !== 'pair')) {
    const { replace, ...rest } = change;
    return { ...tidyVisual(rest), replace: true };
  }
  if (base.kind === 'pair') {
    const out = {};
    const rest = {};
    for (const [k, val] of Object.entries(change)) {
      if ((k === 'a' || k === 'b') && isObj(val)) out[k] = tidyChange(val, base[k]);
      else if (k !== 'kind') rest[k] = val;
    }
    // "light this node" written without saying which half: the idea half that has that node
    for (const k of LIGHT) {
      if (rest[k] == null) continue;
      const ids = [].concat(rest[k]).map(String);
      const half = ['a', 'b'].find((h) => isObj(base[h]) && (isConcept(base[h].kind) || hasModel(base[h]) || base[h].kind === 'circuit') && ids.some((id) => hasId(base[h], id)))
        || ['a', 'b'].find((h) => isObj(base[h]) && isConcept(base[h].kind));
      if (!half) continue;
      out[half] = tidyChange({ ...(out[half] || {}), [k]: rest[k] }, base[half]);
      delete rest[k];
    }
    // changes written without saying which half: each goes to the half that has that id
    const loose = isObj(rest.items) || Array.isArray(rest.items) ? asList(rest.items)
      : isObj(rest.objects) || Array.isArray(rest.objects) ? asList(rest.objects)
      : rest.id != null ? [rest] : asList(Object.fromEntries(Object.entries(rest).filter(([k]) => !TOP.includes(k))));
    for (const it of loose) {
      const half = ['a', 'b'].find((h) => isObj(base[h]) && hasId(base[h], it.id)) || ['a', 'b'].find((h) => isObj(base[h]) && listKey(base[h].kind));
      if (!half) continue;
      const key = listKey(base[half].kind);
      const into = out[half] || (out[half] = {});
      into[key] = [...(into[key] || []), fixItem(base[half].kind, it, false)];
    }
    return out;
  }
  if (isConcept(base.kind)) return tidyConceptChange(change, base);
  if (base.kind === 'scene') return tidySceneChange(change, base);
  if (base.kind === 'scene3d') change = lightWord(change);
  const key = listKey(base.kind);
  if (!key) return change;
  if (change.kind && change.kind !== base.kind) return tidyVisual(change); // a new picture altogether
  let list;
  let keep = {};
  if (change[key] != null) { list = asList(change[key]); keep = { ...change }; delete keep[key]; }
  else if (key === 'objects' && change.items != null) { list = asList(change.items); keep = { ...change }; delete keep.items; }
  else if (change.id != null) list = [change];
  else {
    list = [];
    for (const [k, val] of Object.entries(change)) {
      if (!TOP.includes(k) && isObj(val)) list.push({ id: k, ...val });
      else keep[k] = val;
    }
  }
  return { ...keep, [key]: list.map((it) => fixItem(base.kind, it, false)) };
}

// a 3D scene made from a ready-made model (frame/model-kit.js): its parts count as its ids
const hasModel = (v) => v.kind === 'scene3d' && typeof v.model === 'string';
const modelOf = (v) => MODELS[word(v.model)] || MODELS[String(v.model).toLowerCase().trim().replace(/[\s-]+/g, '_')];
function hasId(v, id) {
  if (v.kind === 'circuit') {
    const all = (ps) => (Array.isArray(ps) ? ps : []).flatMap((p) => (isObj(p) ? [p, ...all(p.parts)] : []));
    return String(id) === 'battery' || all(v.parts).some((p) => String(p.id) === String(id));
  }
  if (hasModel(v) && modelOf(v) && modelOf(v).parts[String(id)] != null) return true;
  const key = isConcept(v.kind) ? CONCEPT_LIST[v.kind] || 'nodes' : listKey(v.kind);
  return !!key && Array.isArray(v[key]) && v[key].some((it) => it && String(it.id) === String(id));
}

// "highlight": "nucleus" (or focus / current) on a 3D model means the part to light: "active"
function lightWord(v) {
  if (v.active != null || !LIGHT.some((k) => k !== 'active' && k !== 'reveal' && v[k] != null)) return v;
  const out = { ...v };
  for (const k of ['highlight', 'focus', 'current']) if (out[k] != null) { if (out.active == null) out.active = out[k]; delete out[k]; }
  return out;
}

const done = new WeakMap();
/** A scene with its picture and steps tidied (remembered, so it is done once per scene). */
export function tidyScene(scene) {
  if (!isObj(scene)) return scene;
  if (done.has(scene)) return done.get(scene);
  let out = scene;
  try {
    const visual = tidyVisual(scene.visual);
    let at = visual;
    const steps = (scene.steps || []).map((st) => {
      if (!st || !isObj(st.visual)) return st;
      const v = tidyChange(st.visual, at);
      if (v && ((v.kind && v.kind !== at.kind) || v.replace)) at = v;
      return { ...st, visual: v };
    });
    out = { ...scene, visual, steps };
  } catch (e) { out = scene; }
  done.set(scene, out);
  done.set(out, out);
  return out;
}

/** After the steps were applied: any flat item still without a shape gets one guessed. */
export function finishVisual(v) {
  if (!isObj(v)) return v;
  // a slider's name and unit are plain text too ("3 \\Omega" under the slider, Omer Dec 19)
  if (Array.isArray(v.controls) && v.controls.some((c) => isObj(c) && /[\\$]/.test(String(c.label || '') + String(c.unit || '')))) {
    const plain = (x) => (typeof x === 'string' && /[\\$]/.test(x) ? plainTex(x) : x);
    v = { ...v, controls: v.controls.map((c) => (isObj(c) ? { ...c, label: plain(c.label), unit: plain(c.unit) } : c)) };
  }
  if (v.kind === 'pair') return { ...v, ...(isObj(v.a) ? { a: finishVisual(v.a) } : {}), ...(isObj(v.b) ? { b: finishVisual(v.b) } : {}) };
  // a formula card's legend is plain text: LaTeX words in it become their signs (Omer, Dec 19: "(4 Omega\\)")
  if (v.kind === 'formula' && Array.isArray(v.legend)) {
    return { ...v, legend: v.legend.map((l) => (isObj(l) && typeof l.text === 'string' && /\\[A-Za-z]/.test(l.text) ? { ...l, text: plainTex(l.text) } : l)) };
  }
  if (v.kind !== 'diagram' || !Array.isArray(v.items)) return v;
  const mid = (Array.isArray(v.view) && +v.view[0] > 0 ? +v.view[0] : 400) / 2;
  return { ...v, items: v.items.map((it) => {
    if (!isObj(it)) return it;
    let out = it.shape ? it : item2d(it, true);
    // a text placed only by its height ("y") is centred across the picture
    if (out.shape === 'text' && out.x == null) out = { ...out, x: mid, anchor: out.anchor || 'middle' };
    return out.shape === 'text' ? texText(out) : out;
  }) };
}

/**
 * A text that is really a formula ("W = U_f - U_i", "$\Delta U$") is drawn as one (Omer's
 * screenshot, Dec 12: such texts showed as raw LaTeX). A text that only has a formula inside it
 * keeps being a text, with the common LaTeX words turned into their signs (\Delta → Δ).
 * A text showing a slider's value ("{d}") stays a text, so the value is still filled in.
 */
export function texText(it) {
  const t = String(it.text == null ? '' : it.text).trim();
  const whole = /^\$([^$]+)\$$/.exec(t) || /^\\\((.+)\\\)$/.exec(t);
  const live = /\{[A-Za-z_]\w*(:\d+)?\}/.test(t);
  if (!live && (whole || looksTex(t))) {
    const tex = whole ? whole[1] : t;
    const size = +it.size || 18;
    const w = Math.max(50, tex.replace(/\\[A-Za-z]+/g, 'x').replace(/[{}_^]/g, '').length * size * 0.62 + 24);
    const h = size * 2.3;
    const a = it.anchor === 'start' ? 1 : it.anchor === 'end' ? -1 : 0;
    const x = +it.x + (a * w) / 2 - w / 2; // a text's x, y is its middle; a formula's box starts at its top-left corner
    const out = { ...it, shape: 'tex', tex, x, y: (+it.y || 0) - h / 2, w, h, size };
    delete out.text; delete out.anchor; delete out.weight;
    return out;
  }
  if (/\$|\\[A-Za-z]/.test(t)) return { ...it, text: plainTex(t) };
  return it;
}
const SIGNS = { Delta: 'Δ', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', sigma: 'σ',
  Sigma: 'Σ', omega: 'ω', Omega: 'Ω', varepsilon: 'ε', epsilon: 'ε', rho: 'ρ', phi: 'φ', tau: 'τ', eta: 'η', cdot: '·', times: '×',
  to: '→', rightarrow: '→', Rightarrow: '⇒', leftarrow: '←', approx: '≈', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠',
  infty: '∞', sqrt: '√', pm: '±', degree: '°', circ: '°', propto: '∝', partial: '∂', nabla: '∇', int: '∫', sum: 'Σ' };
// \text{V} is read before the slider names: else its {V} was taken for the slider V ("(text18 18)", Omer Dec 19)
const plainTex = (t) => t.replace(/\\(?:mathrm|text|mathbf|operatorname)\{([^{}]*)\}/g, '$1').replace(/\{([A-Za-z_]\w*(?::\d+)?)\}/g, '\u0001$1\u0002').replace(/\$/g, '')
  .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)').replace(/\\([A-Za-z]+)/g, (m, w) => SIGNS[w] || w)
  .replace(/[{}]/g, '').replace(/\\[,;! ]/g, ' ').replace(/\u0001/g, '{').replace(/\u0002/g, '}');

/** True when a short text with no Hebrew is really a formula (the same test as VL.looksTex in the frame). */
export function looksTex(s) {
  s = String(s == null ? '' : s).trim();
  if (!s || s.length > 90 || /[\u0590-\u05FF]/.test(s) || /[.!?]\s+[A-Z]/.test(s)) return false;
  return /\\[A-Za-z]{2,}|\\[,;{}]|[A-Za-z0-9)}][_^][A-Za-z0-9{\\]|\\frac|\\sqrt/.test(s);
}
