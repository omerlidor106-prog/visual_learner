// Ready-made 3D models for the "scene3d" picture type (Omer, Dec 13: polished 3D pictures
// across many fields). The AI no longer has to build a cell or an atom from loose shapes: it
// names a model and the part the text is talking about, e.g.
//   { id: 'm', shape: 'model', model: 'cell', active: 'nucleus', labels: { nucleus: 'גרעין התא' } }
// (or, for the whole scene, visual.model / visual.active / visual.labels). VL.models.expand
// turns that into plain shapes (box, sphere, cylinder, tube, flow, label …) before VL.fix3d
// and the drawer see it: the part being read keeps its colour and gets a coloured name badge,
// the other parts fade back, and the camera turns so that part faces the reader. Because every
// shape keeps the same id from step to step, the change glides (scene3d.js).
//
// A model file (frame/models/<field>.js) calls
//   VL.models.add(name, { title, camera?, turn?: false, parts: { partId: { name, objects, pin?, at? } } })
// `name` is the part's Hebrew name (shown unless the AI gives its own label); `pin` is the point
// its name's line points at (default: the middle of its shapes). `ground: false` = a model that
// floats (no floor shadow). Shapes may say what they are made of (`mat`) and how thick a tube is (`w`). The helpers in VL.models.make
// (ball, box, cyl, egg, rod, tube, ring, helix, flow, label) keep the model files short.
//
// Families (Omer, Dec 17: "families of subjects, like the emoji"): each file in frame/models/ is
// one small family (heart and lungs, machines, ancient buildings ...) and starts with
//   VL.models.family('body_organs', 'איברי הגוף')
// The page loads no family at first: frame/models/index.js (made by tools/build-model-list.mjs)
// says which family holds which model, and a family's file is loaded only the first time a
// picture names one of its models (VL.models.need / missingIn, called by host.js), so hundreds
// of models cost nothing until they are used. A model may also list `words`: Hebrew and English
// words a text about it would use; the app uses them to show the AI only the models that fit
// the part being read (js/ai/model-pick.js).
(function () {
  const models = {};
  const DIM = 0.38; // how far the other parts fade while one is being read
  let family = ''; // the family whose file is running now (files run one at a time)
  const loaded = {}; // family -> true once its file has run
  const waiting = {}; // family -> [callbacks]
  const failed = {};

  const add = (name, def) => { models[name] = { ...def, family: def.family || family }; };
  const setFamily = (id) => { family = id; loaded[id] = true; const w = waiting[id] || []; delete waiting[id]; setTimeout(() => w.forEach((f) => f(true)), 0); };
  const norm = (n) => String(n || '').toLowerCase().trim().replace(/[\s-]+/g, '_');
  const index = () => VL.modelIndex || {};

  // Load one family's file once; done(true/false) when it has run (or failed to load).
  function loadFamily(fam, done) {
    if (loaded[fam]) { done(true); return; }
    if (failed[fam]) { done(false); return; }
    (waiting[fam] = waiting[fam] || []).push(done);
    if (waiting[fam].length > 1) return;
    try {
      const s = document.createElement('script');
      s.src = 'models/' + fam + '.js';
      s.onerror = () => { failed[fam] = true; const w = waiting[fam] || []; delete waiting[fam]; w.forEach((f) => f(false)); };
      (document.head || document.documentElement).appendChild(s);
    } catch (e) { failed[fam] = true; delete waiting[fam]; done(false); }
  }
  /** The models named anywhere in a picture (also inside pairs and steps) that are not loaded yet. */
  function missingIn(v) {
    const out = new Set();
    const walk = (x, depth) => {
      if (!x || typeof x !== 'object' || depth > 8) return;
      if (Array.isArray(x)) { x.forEach((y) => walk(y, depth + 1)); return; }
      if (typeof x.model === 'string') { const n = norm(x.model); if (!models[n] && index()[n]) out.add(n); }
      for (const k in x) if (x[k] && typeof x[k] === 'object') walk(x[k], depth + 1);
    };
    walk(v, 0);
    return [...out];
  }
  /** Loads the families of these models; resolves (never rejects) when all have run or failed. */
  function need(names) {
    const fams = [...new Set((names || []).map(norm).filter((n) => !models[n] && index()[n]).map((n) => index()[n]))];
    return Promise.all(fams.map((f) => new Promise((res) => loadFamily(f, res))));
  }
  const has = (name) => !!models[name];
  const names = () => Object.keys(models);
  const partsOf = (name) => (models[name] ? Object.keys(models[name].parts).filter((p) => models[name].parts[p].name) : []);

  // ---- small helpers for the model files ----
  const P = (p) => p.map((v) => Math.round(v * 1000) / 1000);
  // a circle of points round `c` with radius r, tilted by tx (about x) then ty (about y)
  function ring(c, r, tx = 0, ty = 0, n = 48, from = 0, to = Math.PI * 2) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = from + ((to - from) * i) / n;
      let x = r * Math.cos(t), y = 0, z = r * Math.sin(t);
      // about x
      const y1 = y * Math.cos(tx) - z * Math.sin(tx), z1 = y * Math.sin(tx) + z * Math.cos(tx);
      // about y
      const x2 = x * Math.cos(ty) + z1 * Math.sin(ty), z2 = -x * Math.sin(ty) + z1 * Math.cos(ty);
      pts.push(P([c[0] + x2, c[1] + y1, c[2] + z2]));
    }
    return pts;
  }
  // a helix along y: radius r, from y0 to y1, `turns` turns, starting at angle a0
  function helix(r, y0, y1, turns, a0 = 0, n = 64) {
    return Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n, t = a0 + u * turns * Math.PI * 2;
      return P([r * Math.cos(t), y0 + (y1 - y0) * u, r * Math.sin(t)]);
    });
  }
  // a small fixed scatter of points inside a ball (same every time: no Math.random)
  function scatter(n, rMin, rMax, seed = 1, squash = 1) {
    let s = seed * 9301 + 49297;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: n }, () => {
      const t = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), r = rMin + (rMax - rMin) * Math.cbrt(rnd());
      return P([r * Math.sin(ph) * Math.cos(t), r * Math.cos(ph) * squash, r * Math.sin(ph) * Math.sin(t)]);
    });
  }
  // a smooth line through a few points, flat [x, y] or in space (Catmull-Rom); closed = back to the start
  function curve(pts, n = 8, closed = false) {
    const N = pts.length, at = (i) => (closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
    const out = [];
    for (let i = 0; i < (closed ? N : N - 1); i++) for (let k = 0; k < n; k++) {
      const u = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push(P(b.map((v, j) => 0.5 * (2 * v + (c[j] - a[j]) * u + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * u * u + (3 * v - a[j] - 3 * c[j] + d[j]) * u * u * u))));
    }
    if (!closed) out.push(P(pts[N - 1]));
    return out;
  }
  const make = {
    ball: (at, r, color, more) => ({ shape: 'sphere', at, r, color, ...more }),
    box: (at, size, color, more) => ({ shape: 'box', at, size, color, ...more }),
    cyl: (at, r, h, color, more) => ({ shape: 'cylinder', at, r, h, color, ...more }),
    tube: (path, color, sw, more) => ({ shape: 'tube', path, color, sw, ...more }),
    arrow: (from, to, color, more) => ({ shape: 'arrow', from, to, color, ...more }),
    line: (from, to, color, more) => ({ shape: 'line', from, to, color, ...more }),
    flow: (path, count, color, more) => ({ shape: 'flow', path, count, color, ...more }),
    label: (at, text, color, more) => ({ shape: 'label', at, text, color, ...more }),
    // an ellipsoid: size = its three half-widths [x, y, z]; tilt (radians) leans it about z
    egg: (at, size, color, more) => ({ shape: 'ellipsoid', at, size, color, ...more }),
    // a round rod (or a cone with r2) from one point to another
    rod: (from, to, r, color, more) => ({ shape: 'cylinder', from, to, r, color, ...more }),
    // a flat outline [[x, y], ...] made thick (it faces the reader; axis: 'y' lays it flat, [x, z])
    slab: (at, outline, depth, color, more) => ({ shape: 'extrude', at, outline, depth, color, ...more }),
    // a side profile [[r, height], ...] turned round an axis (default y)
    turned: (at, profile, color, more) => ({ shape: 'lathe', at, profile, color, sides: 36, ...more }),
    ring, helix, scatter, curve,
  };

  // ---- expanding a model into plain shapes ----
  const middle = (objs) => {
    const pts = [];
    for (const o of objs) {
      if (o.at) pts.push(o.at);
      if (o.from) pts.push(o.from, o.to);
      if (o.path) pts.push(o.path[0], o.path[Math.floor(o.path.length / 2)]);
    }
    if (!pts.length) return [0, 0, 0];
    return [0, 1, 2].map((j) => pts.reduce((s, p) => s + p[j], 0) / pts.length);
  };
  const list = (x) => (Array.isArray(x) ? x : x == null || x === '' ? [] : String(x).split(/[,\s]+/)).map((s) => String(s).trim()).filter(Boolean);

  // The model's part ids for what the AI wrote: exact, case/space-free, or by the part's name.
  function findPart(def, said) {
    const w = String(said).toLowerCase().replace(/[\s_-]/g, '');
    for (const id of Object.keys(def.parts)) if (id.toLowerCase().replace(/[\s_-]/g, '') === w) return id;
    for (const id of Object.keys(def.parts)) if ((def.parts[id].name || '') === String(said).trim()) return id;
    return null;
  }

  function expandOne(m, notes) {
    const name = String(m.model || m.name || '').toLowerCase().replace(/[\s-]/g, '_');
    const def = models[name];
    if (!def) { notes.push('unknown model "' + name + '"'); return null; }
    const id = m.id != null ? String(m.id) : 'model';
    const at = Array.isArray(m.at) ? m.at.map(Number) : [0, 0, 0];
    const k = +m.scale > 0 ? +m.scale : 1;
    const T = (p) => p.map((v, j) => at[j] + v * k);
    const active = list(m.active).map((a) => findPart(def, a)).filter(Boolean);
    let labels = m.labels;
    if (Array.isArray(labels)) labels = Object.fromEntries(labels.filter((l) => l && l.part).map((l) => [l.part, l.text]));
    const own = {};
    if (labels && typeof labels === 'object') for (const [k2, v] of Object.entries(labels)) { const p = findPart(def, k2); if (p) own[p] = String(v); }
    const showNames = m.names !== false;
    // "flow": how fast the model's moving particles go (1 normal, 0 still), usually a slider ("=I/2")
    const fk = m.flow != null && m.flow !== true && Number.isFinite(+m.flow) ? Math.max(0, +m.flow) : 1;
    const out = [];
    let focus = null;
    const centre = middle(Object.values(def.parts).flatMap((p) => p.objects));
    for (const [pid, part] of Object.entries(def.parts)) {
      const lit = active.includes(pid);
      const fade = active.length && !lit ? DIM : 1;
      part.objects.forEach((o, i) => {
        const n = { ...o, id: id + '.' + pid + '.' + i };
        if (n.at) n.at = T(n.at);
        if (n.from) n.from = T(n.from);
        if (n.to) n.to = T(n.to);
        if (n.path) n.path = n.path.map(T);
        if (n.pin) n.pin = T(n.pin);
        for (const f of ['r', 'r2', 'h', 'w', 'depth']) if (n[f] != null) n[f] *= k;
        for (const f of ['outline', 'profile', 'hole']) if (n[f] != null) n[f] = Array.isArray(n[f]) ? n[f].map((p) => p.map((v) => v * k)) : n[f] * k;
        if (n.size != null) n.size = Array.isArray(n.size) ? n.size.map((v) => v * k) : n.size;
        n.opacity = (o.opacity == null ? 1 : o.opacity) * fade;
        if (n.shape === 'flow' && fk !== 1) n.speed = (o.speed == null ? 0.12 : o.speed) * fk;
        if (lit && n.shape === 'sphere' && (o.r || 0) > 0.15 && part.objects.length <= 3) n.glow = true;
        if (lit && n.shape !== 'label' && n.shape !== 'line') n.pulse = true;
        out.push(n);
      });
      const pin = T(part.pin || middle(part.objects));
      if (lit) focus = pin;
      const text = own[pid] != null ? own[pid] : part.name;
      if (!showNames || !text) continue;
      // The name stands beside the model with a thin line to the part (frame/scene3d-labels.js
      // lays the names out where they cover nothing). When a part is being read, the other
      // names are "minor": shown only in full text mode.
      const minor = !!(active.length && !lit && own[pid] == null && !m.allNames);
      out.push({ id: id + '.' + pid + '.name', shape: 'label', at: pin, pin, text, color: lit ? (part.tone || 'hl') : 'ink', pill: lit, minor, opacity: lit ? 1 : 0.9 });
    }
    return { objects: out, focus, def, centre: T(centre) };
  }

  const firstModel = (objs) => { for (const o of objs) if (o && (o.shape === 'model' || o.type === 'model' || o.model)) return String(o.model || o.name || '').toLowerCase().replace(/[\s-]/g, '_'); return ''; };

  // A scene that may hold models → the same scene with plain shapes only. Never throws.
  function expand(v) {
    if (!v || typeof v !== 'object') return v;
    let objects = v.objects ?? v.items ?? v.shapes ?? [];
    if (!Array.isArray(objects)) objects = [];
    if (typeof v.model === 'string') objects = [{ id: 'model', shape: 'model', model: v.model, active: v.active, labels: v.labels, names: v.names, flow: v.flow }, ...objects];
    if (!objects.some((o) => o && (o.shape === 'model' || o.type === 'model' || (o.model && !o.shape)))) return v;
    const notes = [];
    const flat = [];
    let cam = null;
    for (const o of objects) {
      if (!(o && (o.shape === 'model' || o.type === 'model' || (o.model && !o.shape)))) { flat.push(o); continue; }
      const got = expandOne(o, notes);
      if (!got) continue;
      flat.push(...got.objects);
      if (!cam) {
        cam = { ...(got.def.camera || {}) };
        // turn the part being read toward the reader (a three-quarter view, not head on)
        if (got.focus && got.def.turn !== false) {
          const x = got.focus[0] - got.centre[0], z = got.focus[2] - got.centre[2];
          if (Math.hypot(x, z) > 0.45) {
            // never more than a little past side-on from the model's own view: its back is rarely the
            // side that explains it (round 18: the eye was seen from behind, its nerve in front)
            const base = +cam.yaw || 0;
            const d = Math.atan2(Math.sin(Math.atan2(-x, z) - 0.35 - base), Math.cos(Math.atan2(-x, z) - 0.35 - base));
            cam.yaw = base + Math.max(-1.1, Math.min(1.1, d));
          }
        }
      }
    }
    const out = { ...v, objects: flat };
    if (models[firstModel(objects)] && models[firstModel(objects)].ground === false && v.ground == null) out.ground = false;
    delete out.items; delete out.shapes; delete out.model;
    if (cam && Object.keys(cam).length && !(v.camera && typeof v.camera === 'object')) out.camera = cam;
    if (notes.length) out.modelNotes = notes;
    return out;
  }

  VL.models = { add, family: setFamily, has, names, partsOf, expand, make, info: (n) => models[n], need, missingIn, loaded: () => Object.keys(loaded) };
})();
