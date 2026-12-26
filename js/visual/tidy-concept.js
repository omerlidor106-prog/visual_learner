// The eight general "idea" picture types (process, timeline, compare, cycle, tree, cause, plot,
// labelled; Omer, Dec 12: the tool must suit any study text) as the AI really writes them,
// turned into the exact shape the frame draws (frame/plugins/<type>.js). Like tidy.js for flat
// drawings: other words for the type ("flowchart", "hierarchy", "pros_cons"), other field
// names ("label", "description", "year", "emoji", "color"), lists written as a map of ids or
// nested ("children"), and step changes written as {"highlight":"n2"} or {"n2":{"active":true}}.
// Ids become text everywhere, so a step's change always finds its node. Never throws.

export const CONCEPT_KINDS = ['process', 'timeline', 'compare', 'cycle', 'tree', 'cause', 'plot', 'labelled'];

const KIND_WORDS = {
  process: 'process', flow: 'process', flowchart: 'process', steps: 'process', sequence: 'process', procedure: 'process',
  pipeline: 'process', stages: 'process', algorithm: 'process', howto: 'process',
  timeline: 'timeline', history: 'timeline', chronology: 'timeline', events: 'timeline', dates: 'timeline',
  compare: 'compare', comparison: 'compare', table: 'compare', versus: 'compare', vs: 'compare', contrast: 'compare',
  proscons: 'compare', procon: 'compare', matrix: 'compare',
  cycle: 'cycle', loop: 'cycle', circle: 'cycle', circular: 'cycle', lifecycle: 'cycle', cyclic: 'cycle',
  tree: 'tree', hierarchy: 'tree', structure: 'tree', taxonomy: 'tree', classification: 'tree', orgchart: 'tree',
  mindmap: 'tree', breakdown: 'tree',
  cause: 'cause', causeeffect: 'cause', causes: 'cause', causal: 'cause', effects: 'cause', consequences: 'cause',
  causeandeffect: 'cause', chain: 'cause', network: 'cause', web: 'cause', concepts: 'cause', conceptmap: 'cause',
  plot: 'plot', function: 'plot', functions: 'plot', curve: 'plot', curves: 'plot', linechart: 'plot', functionplot: 'plot',
  labelled: 'labelled', labeled: 'labelled', anatomy: 'labelled', parts: 'labelled', labelleddiagram: 'labelled',
  labeleddiagram: 'labelled', figure: 'labelled', object: 'labelled',
  scene: 'scene', story: 'scene', stage: 'scene', storyscene: 'scene', picturebook: 'scene',
  circuit: 'circuit', electriccircuit: 'circuit', circuitdiagram: 'circuit', schematic: 'circuit', electrical: 'circuit',
};
const word = (x) => String(x == null ? '' : x).toLowerCase().replace(/[\s_\-&/]/g, '');
const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);

/** The type's own name for any word the AI used ("flowchart" → "process"); other kinds as they are. */
export function fixKind(kind) {
  if (typeof kind !== 'string') return kind;
  return KIND_WORDS[word(kind)] || kind;
}
export const isConcept = (kind) => CONCEPT_KINDS.includes(fixKind(kind));

// a list from a list, a map of ids or plain words
function asList(x) {
  if (Array.isArray(x)) return x.filter((it) => it != null).map((it) => (isObj(it) ? it : { text: String(it) }));
  if (isObj(x)) return Object.keys(x).map((k) => (isObj(x[k]) ? { id: k, ...x[k] } : { id: k, text: String(x[k]) }));
  if (typeof x === 'string' && x.trim()) return [{ text: x }];
  return [];
}
const first = (o, keys) => { for (const k of keys) if (o[k] != null && o[k] !== '') return k; return null; };
const take = (o, to, keys) => {
  if (o[to] != null && o[to] !== '' && !isObj(o[to])) return;
  const k = first(o, keys);
  if (k) { o[to] = o[k]; if (k !== to) delete o[k]; }
};
const ACTIVE = ['active', 'highlight', 'highlighted', 'focus', 'current', 'lit', 'now', 'selected', 'activeId', 'active_id'];
const NODE_LISTS = ['nodes', 'items', 'stages', 'steps', 'events', 'phases', 'elements', 'boxes', 'cards', 'concepts', 'entries'];

/** One node (a card) in the frame's words. */
function node(o, i, kind) {
  const n = { ...o };
  take(n, 'text', ['text', 'label', 'title', 'name', 'event', 'step', 'heading', 'stage', 'term']);
  take(n, 'note', ['note', 'description', 'desc', 'detail', 'details', 'sub', 'subtitle', 'explanation', 'info', 'body', 'summary']);
  take(n, 'date', ['date', 'year', 'time', 'when', 'period', 'era']);
  take(n, 'icon', ['icon', 'emoji', 'symbol', 'illustration', 'picture', 'image']);
  take(n, 'tone', ['tone', 'color', 'colour', 'mood']);
  take(n, 'parent', ['parent', 'parentId', 'parent_id', 'under', 'of']);
  if (isObj(n.text)) n.text = String(n.text.text ?? '');
  if (n.text != null && typeof n.text !== 'string') n.text = String(n.text);
  if (n.note != null && typeof n.note !== 'string') n.note = Array.isArray(n.note) ? n.note.join(' · ') : String(n.note);
  if (n.id == null || n.id === '') n.id = 'n' + i;
  n.id = String(n.id);
  if (n.parent != null) n.parent = String(n.parent);
  if (kind !== 'timeline' && n.date != null && n.note == null) { n.note = String(n.date); delete n.date; }
  for (const k of ACTIVE) if (n[k] === true) delete n[k];
  return n;
}

// a tree written with "children" inside its nodes: made flat, each child naming its parent
function flatten(list, parent, out, kind) {
  for (const o of list) {
    const kids = asList(o.children ?? o.kids ?? o.sub ?? o.subnodes);
    const n = node({ ...o }, out.length, kind);
    delete n.children; delete n.kids; delete n.subnodes;
    if (Array.isArray(o.sub) || isObj(o.sub)) delete n.sub;
    if (parent != null && n.parent == null) n.parent = parent;
    out.push(n);
    if (kids.length) flatten(kids, n.id, out, kind);
  }
  return out;
}

const listOf = (v, keys) => { const k = first(v, keys); return k ? asList(v[k]) : null; };

function link(o) {
  const l = { ...o };
  take(l, 'from', ['from', 'source', 'cause', 'start', 'a', 'src']);
  take(l, 'to', ['to', 'target', 'effect', 'end', 'b', 'dst', 'leadsTo', 'leads_to']);
  take(l, 'label', ['label', 'text', 'why', 'how', 'note']);
  if (l.from != null) l.from = String(l.from);
  if (l.to != null) l.to = String(l.to);
  return l;
}

/** Which node(s) are lit, from whatever the AI wrote ("highlight", "focus", a node marked active:true). */
function activeOf(v, nodes) {
  const k = first(v, ACTIVE);
  if (k) { const a = v[k]; return Array.isArray(a) ? a.map(String) : a === true || a === false ? null : String(a); }
  const lit = (nodes || []).filter((n) => ACTIVE.some((a) => n && n[a] === true)).map((n) => String(n.id));
  return lit.length ? (lit.length === 1 ? lit[0] : lit) : null;
}
function dropActiveKeys(o) { for (const k of ACTIVE) delete o[k]; return o; }

/** A whole idea picture (the start of a scene, or one half of a pair). */
export function tidyConceptVisual(v0) {
  if (!isObj(v0)) return v0;
  try {
    const v = { ...v0, kind: fixKind(v0.kind) };
    let rawNodes = listOf(v, NODE_LISTS);
    // a tree written as one "root" node with its children inside
    if ((!rawNodes || !rawNodes.length) && isObj(v.root)) { rawNodes = [v.root]; delete v.root; }
    const lit = activeOf(v, rawNodes);
    for (const k of NODE_LISTS) if (k !== 'nodes') delete v[k];
    dropActiveKeys(v);
    if (lit != null) v.active = lit;
    take(v, 'reveal', ['reveal', 'shown', 'upto', 'show']);
    switch (v.kind) {
      case 'compare': return compare(v, rawNodes);
      case 'plot': return plot(v);
      case 'labelled': return labelled(v, rawNodes);
      default: {
        const nodes = v.kind === 'tree' ? flatten(rawNodes || [], null, [], v.kind) : (rawNodes || []).map((n, i) => node(n, i, v.kind));
        v.nodes = nodes;
        if (v.kind === 'cycle') take(v, 'center', ['center', 'centre', 'middle', 'hub', 'title_center']);
        if (v.kind === 'cause') v.links = causeLinks(v, nodes);
        return v;
      }
    }
  } catch (e) { return v0; }
}

function causeLinks(v, nodes) {
  let links = (listOf(v, ['links', 'edges', 'arrows', 'connections', 'relations']) || []).map(link);
  delete v.edges; delete v.arrows; delete v.connections; delete v.relations;
  // arrows written inside the nodes ("to":["b"], "causes":["c"], "leadsTo":"d")
  for (const n of nodes) {
    for (const k of ['to', 'next', 'leadsTo', 'leads_to', 'causes', 'effects', 'results']) {
      if (n[k] == null) continue;
      for (const t of [].concat(n[k])) if (t != null && !isObj(t)) links.push({ from: n.id, to: String(t) });
      delete n[k];
    }
  }
  const ids = new Set(nodes.map((n) => n.id));
  // a link may name a node by its text instead of its id
  const byText = new Map(nodes.map((n) => [String(n.text || '').trim(), n.id]));
  links = links.map((l) => ({ ...l, from: ids.has(l.from) ? l.from : byText.get(l.from) || l.from, to: ids.has(l.to) ? l.to : byText.get(l.to) || l.to }))
    .filter((l) => ids.has(l.from) && ids.has(l.to) && l.from !== l.to);
  // no arrows at all: one after the other
  if (!links.length) for (let i = 1; i < nodes.length; i++) links.push({ from: nodes[i - 1].id, to: nodes[i].id });
  return links;
}

function compare(v, rawNodes) {
  let sides = listOf(v, ['sides', 'columns', 'options', 'groups', 'subjects', 'headers', 'things']) || rawNodes || [];
  for (const k of ['columns', 'options', 'groups', 'subjects', 'headers', 'things']) delete v[k];
  delete v.nodes;
  sides = sides.map((s, i) => node(s, i, 'compare')).slice(0, 4);
  let rows = listOf(v, ['rows', 'criteria', 'aspects', 'features', 'attributes', 'points', 'lines']);
  for (const k of ['criteria', 'aspects', 'features', 'attributes', 'points', 'lines']) delete v[k];
  if (!rows || !rows.length) {
    // each side with its own list ("pros":[...], "cons":[...]): row k = item k of every side
    const lists = sides.map((s) => asList(s.items ?? s.points ?? s.values ?? s.list ?? []).map((x) => String(x.text ?? x.value ?? '')));
    const n = Math.max(0, ...lists.map((l) => l.length));
    rows = [];
    for (let k = 0; k < n; k++) rows.push({ id: 'r' + k, values: lists.map((l) => l[k] ?? '') });
  }
  sides = sides.map((s) => { const o = { ...s }; delete o.items; delete o.points; delete o.values; delete o.list; return o; });
  v.sides = sides;
  v.rows = rows.map((r0, k) => {
    const r = { ...r0 };
    take(r, 'text', ['text', 'label', 'criterion', 'aspect', 'name', 'title', 'feature', 'attribute']);
    take(r, 'values', ['values', 'cells', 'vals', 'items', 'answers']);
    let vals = r.values;
    if (isObj(vals)) vals = sides.map((s) => vals[s.id] ?? vals[s.text] ?? '');
    else if (!Array.isArray(vals)) {
      // values written under each side's id or name ("a":"..", "Rome":"..")
      vals = sides.map((s) => r[s.id] ?? r[s.text] ?? '');
      for (const s of sides) { delete r[s.id]; delete r[s.text]; }
    }
    vals = vals.map((x) => (x == null ? '' : isObj(x) ? String(x.text ?? x.value ?? '') : String(x)));
    if (vals.some((x) => x !== '') || Array.isArray(r0.values)) r.values = vals; else delete r.values; // a step that renames a row keeps its cells
    r.id = String(r.id ?? 'r' + k);
    if (r.text != null) r.text = String(r.text);
    return r;
  });
  return v;
}

function axis(v, a) {
  const o = isObj(v[a]) ? { ...v[a] } : {};
  const ax = v[a + 'Axis'] || v[a + '_axis'];
  if (isObj(ax)) Object.assign(o, ax);
  take(o, 'label', ['label', 'title', 'name', 'text']);
  take(o, 'min', ['min', 'from', 'start']);
  take(o, 'max', ['max', 'to', 'end']);
  for (const [k, from] of [['label', a + 'Label'], ['label', a + '_label'], ['min', a + 'Min'], ['max', a + 'Max'], ['min', a + '_min'], ['max', a + '_max']])
    if (v[from] != null && o[k] == null) o[k] = v[from];
  for (const k of [a + 'Axis', a + '_axis', a + 'Label', a + '_label', a + 'Min', a + 'Max', a + '_min', a + '_max']) delete v[k];
  return o;
}

function plot(v) {
  v.x = axis(v, 'x');
  v.y = axis(v, 'y');
  let curves = listOf(v, ['curves', 'functions', 'lines', 'series', 'equations', 'plots']) || [];
  for (const k of ['functions', 'lines', 'series', 'equations', 'plots']) delete v[k];
  if (!curves.length && (v.f != null || v.expr != null)) { curves = [{ f: v.f ?? v.expr }]; delete v.f; delete v.expr; }
  v.curves = curves.map((c0, i) => {
    const c = { ...c0 };
    if (c.text != null && c.f == null && c.label == null) { c.f = c.text; delete c.text; }
    take(c, 'f', ['f', 'expr', 'expression', 'formula', 'fn', 'function', 'y', 'equation']);
    take(c, 'tone', ['tone', 'color', 'colour']);
    take(c, 'label', ['label', 'name', 'title', 'text']);
    c.id = String(c.id ?? 'c' + i);
    if (c.f != null) c.f = String(c.f);
    return c;
  }).filter((c) => c.f);
  const pts = listOf(v, ['points', 'markers', 'dots']) || [];
  delete v.markers; delete v.dots;
  v.points = pts.map((p0, i) => {
    const p = { ...p0 };
    if (Array.isArray(p.at)) { p.x = p.at[0]; if (p.at[1] != null) p.y = p.at[1]; delete p.at; }
    take(p, 'label', ['label', 'text', 'name', 'title']);
    take(p, 'tone', ['tone', 'color', 'colour']);
    p.id = String(p.id ?? 'p' + i);
    return p;
  });
  if (v.tex == null) take(v, 'tex', ['latex', 'formula', 'equation_tex']);
  return v;
}

// a part's drawing: the same shape words as a flat diagram, plus an ellipse
const PART_SHAPE = { rect: 'rect', rectangle: 'rect', box: 'rect', square: 'rect', circle: 'circle', dot: 'circle', ellipse: 'ellipse', oval: 'ellipse',
  polygon: 'polygon', triangle: 'polygon', poly: 'polygon', path: 'path', curve: 'path', line: 'line',
  spot: 'spot', point: 'spot', pin: 'spot', marker: 'spot', icon: 'icon', illustration: 'icon', image: 'icon', picture: 'icon' };
function labelled(v, rawNodes) {
  const parts = listOf(v, ['parts', 'regions', 'components', 'pieces', 'areas']) || rawNodes || [];
  for (const k of ['regions', 'components', 'pieces', 'areas']) delete v[k];
  delete v.nodes;
  // the whole object drawn as one illustration from the library (Dec 13)
  if (v.art == null) take(v, 'art', ['illustration', 'image', 'picture', 'background']);
  if (v.art != null && typeof v.art !== 'string') delete v.art;
  v.parts = parts.map((p0, i) => {
    const p = { ...p0 };
    const inner = PART_SHAPE[word(p.shape)] ? null : Object.keys(PART_SHAPE).find((k) => isObj(p[k]) || p[k] === true);
    if (inner) { const g = p[inner]; delete p[inner]; Object.assign(p, isObj(g) ? g : {}); p.shape = PART_SHAPE[inner]; }
    p.shape = PART_SHAPE[word(p.shape ?? p.type ?? '')] || p.shape;
    delete p.type;
    // an illustration part: its picture's name stays apart from the part's own text
    if (p.shape === 'icon' || (!p.shape && typeof p.icon === 'string' && p.w == null && p.r == null && p.points == null)) {
      p.shape = 'icon';
      const pic = [p.icon, p.src, p.name].find((x) => typeof x === 'string' && x.trim());
      delete p.icon; delete p.src; delete p.name;
      take(p, 'text', ['text', 'label', 'title']);
      if (pic) p.name = pic;
      take(p, 'size', ['size', 'w', 'width', 'r']);
    }
    if (p.shape !== 'icon') take(p, 'text', ['text', 'label', 'name', 'title']);
    take(p, 'note', ['note', 'description', 'desc', 'detail', 'function', 'role', 'info']);
    take(p, 'tone', ['tone', 'color', 'colour', 'fill']);
    take(p, 'w', ['w', 'width']); take(p, 'h', ['h', 'height']); take(p, 'r', ['r', 'radius']);
    take(p, 'x', ['x', 'cx']); take(p, 'y', ['y', 'cy']);
    if (!p.shape) p.shape = Array.isArray(p.points) ? 'polygon' : typeof p.d === 'string' ? 'path' : p.rx != null ? 'ellipse' : p.w != null ? 'rect' : p.x1 != null ? 'line'
      : p.r == null && v.art ? 'spot' : 'circle';
    if (p.shape === 'circle' && p.rx != null && p.ry != null) p.shape = 'ellipse';
    p.id = String(p.id ?? 'p' + i);
    return p;
  });
  // on an illustration with no view of its own, points written as percentages (all 0-100) are
  // spread over the default 300 x 300 view, so they land on the picture and not in its corner
  const viewless = !(Array.isArray(v.view) && +v.view[0] > 0 && +v.view[1] > 0);
  const nums = v.parts.flatMap((p) => [p.x, p.y].filter((n) => n != null).map(Number));
  if (v.art && viewless && nums.length && nums.every((n) => Number.isFinite(n) && n >= 0 && n <= 100)) {
    for (const p of v.parts) {
      if (p.x != null) p.x = +p.x * 3;
      if (p.y != null) p.y = +p.y * 3;
      if (p.shape === 'icon' && p.size != null && +p.size <= 100) p.size = +p.size * 3;
      if (p.r != null && +p.r <= 100) p.r = +p.r * 3;
    }
  }
  return v;
}

/** One step's change to an idea picture, read against the picture it changes. */
export function tidyConceptChange(change, base) {
  if (!isObj(change) || !isObj(base)) return change;
  try {
    if (change.kind && fixKind(change.kind) !== base.kind) return tidyConceptVisual(change); // a new picture altogether
    const c = { ...change };
    delete c.kind;
    const listKey = base.kind === 'compare' ? 'rows' : base.kind === 'plot' ? 'curves' : base.kind === 'labelled' ? 'parts' : 'nodes';
    const have = new Set((Array.isArray(base[listKey]) ? base[listKey] : []).map((n) => String(n && n.id)));
    if (base.kind === 'plot') for (const p of base.points || []) have.add(String(p && p.id));
    if (base.kind === 'compare') for (const p of base.sides || []) have.add(String(p && p.id));
    // {"n2":{"active":true}} or {"n2":{"note":".."}}: changes written under a node's id
    const under = Object.keys(c).filter((k) => have.has(k) && isObj(c[k]));
    const loose = under.map((k) => { const o = { id: k, ...c[k] }; delete c[k]; return o; });
    // {"id":"n2","active":true}: one node written as the whole change
    if (c.id != null && have.has(String(c.id))) { loose.push({ ...c }); for (const k of Object.keys(c)) if (k !== 'reveal') delete c[k]; }
    let lit = activeOf(c, loose);
    dropActiveKeys(c);
    take(c, 'reveal', ['reveal', 'shown', 'upto', 'show']);
    const changed = loose.filter((n) => Object.keys(n).some((k) => k !== 'id' && !ACTIVE.includes(k)));
    // a node list in the change (new nodes, or the same ids with new words)
    const listed = listOf(c, base.kind === 'compare' ? ['rows', 'criteria', 'aspects'] : base.kind === 'plot' ? ['curves', 'functions', 'lines']
      : base.kind === 'labelled' ? ['parts', 'regions', 'components'] : NODE_LISTS);
    if (listed || changed.length) {
      const all = [...(listed || []), ...changed];
      for (const k of NODE_LISTS.concat(['rows', 'criteria', 'aspects', 'curves', 'functions', 'lines', 'parts', 'regions', 'components'])) delete c[k];
      const shaped = tidyConceptVisual({ ...base, [listKey]: all, ...(base.kind === 'compare' ? { sides: base.sides } : {}) });
      c[listKey] = (shaped[listKey] || []).map((n, i) => {
        const o = { ...n };
        // keep only what the change said: a known node without new words is left out
        if (have.has(o.id) && !all.some((a) => String(a.id) === o.id && Object.keys(a).some((k) => k !== 'id'))) return null;
        return o;
      }).filter(Boolean);
      if (base.kind === 'cause' && shaped.links && (change.links || change.edges || change.arrows)) c.links = shaped.links;
    }
    if (base.kind === 'cause' && (c.edges || c.arrows)) { c.links = (asList(c.edges || c.arrows)).map(link); delete c.edges; delete c.arrows; }
    if (lit != null) c.active = lit;
    return c;
  } catch (e) { return change; }
}
