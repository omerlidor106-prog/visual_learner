// Ready-made mechanical and flow parts for 3D scenes (Dec 19, round 25, the Visualize experiment).
// The AI never writes code: it writes a part as data, e.g. {"id":"r1","shape":"rotor","at":[1,1,0],
// "blades":2,"r":0.6}, and VL.parts3d.expand turns it into plain 3D objects that the drawer
// already knows (box, cylinder, sphere, tube, flow, and extrude / lathe in scene3d-solids.js).
// Then VL.fix3d (scene-fix.js) checks the result like any other scene.
// The parts and their proportions follow Visualize's spatial engine (github.com/Aaryan1524/Visualize,
// commit b4811cf, src/engines/spatial: mechanics, hardware, rotors, mist, ribbons, vessels),
// redrawn here in plain canvas code, without three.js. MIT licence: frame/LICENSE-visualize.txt.
//
// Parts (shape word → what it becomes; every size in scene units):
//   gear     teeth, r (outer), thick, axis/dir, spin          → a toothed wheel with a bore
//   spring   from/to or at+length+axis, r, turns, wire        → a coil and two end rings
//   shaft    from/to or at+length+axis, r                     → a rod with two collars
//   pipe     path (points), r, flow                           → a bent pipe with flanges (+ moving dots)
//   struts   at (hub), ends [[x,y,z]...], r                   → arms from a hub, a ball at each end
//   fins     at, count, gap, size [w,h,d], axis               → a row of thin plates (cooling fins)
//   bolts    at, radius, count, r, axis                       → a ring of hex bolt heads
//   rotor    at, r (tip), blades, axis, spin                  → a hub and flat blades that turn
//   spray    from, dir or to, length, spread, drift, count    → a mist cone of moving drops
//   ribbon   path, w, colors [start, ..., end], count, speed  → a smooth band changing colour, dots along it
//   vessel   at (bottom), r, h, fill (0-1), liquid            → a glass beaker with liquid in it
// Every part takes id, color, mat, opacity, pulse, glow, label; its pieces get ids "<id>.<piece>",
// a `label` becomes a name at the picture's edge pointing at the part. A step that changes the part (by its id) changes it whole.
(function () {
  const G = VL.geom3d;
  const WORDS = {
    gear: 'gear', cog: 'gear', cogwheel: 'gear', gearwheel: 'gear', sprocket: 'gear',
    spring: 'spring', coil: 'spring', coilspring: 'spring',
    shaft: 'shaft', axle: 'shaft', spindle: 'shaft',
    pipe: 'pipe', duct: 'pipe', hose: 'pipe', pipeline: 'pipe',
    struts: 'struts', strut: 'struts', truss: 'struts', arms: 'struts',
    fins: 'fins', fin: 'fins', heatsink: 'fins', radiator: 'fins', louvers: 'fins',
    bolts: 'bolts', bolt: 'bolts', fasteners: 'bolts', boltring: 'bolts',
    rotor: 'rotor', propeller: 'rotor', prop: 'rotor', fan: 'rotor', blades: 'rotor', impeller: 'rotor',
    spray: 'spray', mist: 'spray', nozzle: 'spray', spraycone: 'spray',
    ribbon: 'ribbon', flowribbon: 'ribbon', lightbeam: 'ribbon', ray: 'ribbon',
    vessel: 'vessel', beaker: 'vessel', jar: 'vessel', cup: 'vessel', glass: 'vessel', tank: 'vessel',
  };
  const n = (x, d) => { const v = typeof x === 'number' ? x : parseFloat(x); return Number.isFinite(v) ? v : d; };
  const pt = (p, d) => {
    if (Array.isArray(p) && p.length >= 2) return [n(p[0], 0), n(p[1], 0), n(p[2], 0)];
    if (p && typeof p === 'object') return [n(p.x, 0), n(p.y, 0), n(p.z, 0)];
    return d;
  };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const len = (v) => Math.hypot(v[0], v[1], v[2]);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const R3 = (p) => p.map((v) => Math.round(v * 1000) / 1000);

  // A part's own axis: A along it, U and W across it (from `dir`, or axis x | y | z).
  function axisOf(o, dflt) {
    const dir = pt(o.dir ?? o.direction, null);
    return G.basis(dir && len(dir) > 1e-6 ? { dir } : { axis: /^[xyz]$/.test(o.axis) ? o.axis : dflt });
  }
  // the two ends: from/to, or a centre `at` with a length along the axis
  function ends(o, dfltLen, dfltAxis) {
    const a = pt(o.from ?? o.start, null), b = pt(o.to ?? o.end, null);
    if (a && b && len(sub(b, a)) > 1e-6) return [a, b];
    const at = pt(o.at ?? o.position ?? o.pos, [0, 0, 0]), L = n(o.length ?? o.h ?? o.height, dfltLen);
    const { A } = axisOf(o, dfltAxis);
    return [add(at, A, -L / 2), add(at, A, L / 2)];
  }

  // a smooth curve through the points (Catmull-Rom), about `each` points per stretch
  function smooth(path, each) {
    if (path.length < 3) {
      const out = [];
      for (let i = 0; i <= each; i++) out.push(add(path[0], sub(path[1], path[0]), i / each));
      return out;
    }
    const P = [path[0], ...path, path[path.length - 1]], out = [];
    for (let i = 1; i < P.length - 2; i++) {
      for (let k = 0; k < each; k++) {
        const t = k / each, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map((j) => 0.5 * (2 * P[i][j] + (-P[i - 1][j] + P[i + 1][j]) * t +
          (2 * P[i - 1][j] - 5 * P[i][j] + 4 * P[i + 1][j] - P[i + 2][j]) * t2 + (-P[i - 1][j] + 3 * P[i][j] - 3 * P[i + 1][j] + P[i + 2][j]) * t3)));
      }
    }
    out.push(path[path.length - 1]);
    return out.map(R3);
  }

  const BUILD = {
    // proportions from Visualize's gear(): pitch radius = teeth·module/2, tip = pitch + 0.95 module
    gear(o, base) {
      const teeth = clamp(Math.round(n(o.teeth, 12)), 6, 40);
      const rOut = n(o.r ?? o.radius, 0.7);
      const mod = (2 * rOut) / (teeth + 1.9), rP = (teeth * mod) / 2;
      const rRoot = Math.max(0.8 * mod, rP - 1.2 * mod);
      const outline = [];
      const prof = [[0, rRoot], [0.16, rRoot], [0.24, rP], [0.31, rOut], [0.49, rOut], [0.56, rP], [0.64, rRoot], [0.82, rRoot]];
      for (let t = 0; t < teeth; t++) for (const [f, r] of prof) {
        const a = ((t + f) / teeth) * 2 * Math.PI;
        outline.push(R3([r * Math.cos(a), r * Math.sin(a)]));
      }
      const thick = n(o.thick ?? o.depth ?? o.width, Math.max(0.08, rOut * 0.3));
      const axis = /^[xyz]$/.test(o.axis) ? o.axis : undefined, dir = pt(o.dir, undefined);
      return [{ ...base, shape: 'extrude', at: pt(o.at ?? o.position, [0, 0, 0]), axis, dir, rot: n(o.rot, 0), outline, hole: 0.38 * rRoot, depth: thick, mat: base.mat || 'metal', spin: n(o.spin, 0.6) }];
    },
    spring(o, base) {
      const [a, b] = ends(o, 1.4, 'y');
      const d = sub(b, a), L = len(d);
      const { U, W } = G.basis({ dir: d });
      const r = n(o.r ?? o.radius, 0.25), turns = clamp(n(o.turns ?? o.coils, 6), 1, 24), wire = n(o.wire ?? o.w, Math.max(0.02, r * 0.14));
      const N = Math.round(clamp(turns * 14, 24, 160));
      const path = Array.from({ length: N + 1 }, (_, i) => {
        const u = i / N, t = u * turns * 2 * Math.PI;
        return R3(add(add(add(a, d, u), U, r * Math.cos(t)), W, r * Math.sin(t)));
      });
      return [
        { ...base, shape: 'tube', path, w: wire, mat: base.mat || 'metal' },
        { ...base, id: base.id + '.a', label: undefined, shape: 'cylinder', from: add(a, d, -wire / L), to: add(a, d, wire / L), r: r * 1.15, mat: base.mat || 'metal' },
        { ...base, id: base.id + '.b', label: undefined, shape: 'cylinder', from: add(b, d, -wire / L), to: add(b, d, wire / L), r: r * 1.15, mat: base.mat || 'metal' },
      ];
    },
    // Visualize's shaft(): collars at 1.38 × the radius
    shaft(o, base) {
      const [a, b] = ends(o, 2, 'x');
      const d = sub(b, a), r = n(o.r ?? o.radius, 0.08), c = Math.min(0.08, len(d) * 0.04) / len(d);
      const collar = (u, s) => ({ ...base, id: base.id + s, label: undefined, shape: 'cylinder', from: add(a, d, u - c), to: add(a, d, u + c), r: r * 1.38 });
      return [{ ...base, shape: 'cylinder', from: a, to: b, r, mat: base.mat || 'metal', sides: 18 }, collar(0.12, '.c1'), collar(0.88, '.c2')];
    },
    pipe(o, base) {
      const path = (o.path || o.points || []).map((p) => pt(p, null)).filter(Boolean);
      if (path.length < 2) return null; // no route: let fix3d read it as a plain cylinder
      const r = n(o.r ?? o.radius ?? o.w, 0.1);
      const out = [{ ...base, shape: 'tube', path, w: r, mat: base.mat || 'metal' }];
      const flange = (p, q, s) => {
        const d = sub(q, p), k = (r * 0.25) / (len(d) || 1);
        out.push({ ...base, id: base.id + s, label: undefined, shape: 'cylinder', from: add(p, d, -k), to: add(p, d, k), r: r * 1.6, mat: 'metal' });
      };
      flange(path[0], path[1], '.f1');
      flange(path[path.length - 1], path[path.length - 2], '.f2');
      if (o.flow) out.push({ id: base.id + '.flow', shape: 'flow', path, count: clamp(Math.round(n(o.count, 7)), 2, 16), r: r * 0.5, color: o.flowColor || 'info', glow: true, speed: n(o.speed, typeof o.flow === 'number' ? o.flow : 0.25) });
      return out;
    },
    struts(o, base) {
      const hub = pt(o.at ?? o.from ?? o.hub, [0, 0, 0]);
      const list = (o.ends || o.to || o.points || []).map((p) => pt(p, null)).filter(Boolean).slice(0, 12);
      const r = n(o.r ?? o.radius, 0.05);
      const out = [];
      list.forEach((e, i) => {
        out.push({ ...base, id: base.id + '.s' + i, label: i ? undefined : base.label, shape: 'cylinder', from: hub, to: e, r, sides: 12 });
        out.push({ ...base, id: base.id + '.j' + i, label: undefined, shape: 'sphere', at: e, r: r * 1.7 });
      });
      return out.length ? out : null;
    },
    fins(o, base) {
      const at = pt(o.at ?? o.position, [0, 0, 0]);
      const count = clamp(Math.round(n(o.count, 7)), 2, 16), gap = n(o.gap ?? o.spacing, 0.16);
      const sz = Array.isArray(o.size) ? o.size.map((v) => n(v, 0.5)) : [0.04, 0.6, 0.8];
      const { A } = axisOf(o, 'x');
      return Array.from({ length: count }, (_, i) => ({ ...base, id: base.id + '.' + i, label: i ? undefined : base.label,
        shape: 'box', at: R3(add(at, A, (i - (count - 1) / 2) * gap)), size: sz, mat: base.mat || 'metal' }));
    },
    // Visualize's fastenerRing(): hex bolt heads round a circle
    bolts(o, base) {
      const at = pt(o.at ?? o.position, [0, 0, 0]);
      const R = n(o.radius ?? o.ring, 0.6), count = clamp(Math.round(n(o.count, 8)), 3, 24), r = n(o.r ?? o.size, 0.06);
      const { A, U, W } = axisOf(o, 'y');
      return Array.from({ length: count }, (_, i) => {
        const t = (i / count) * 2 * Math.PI, c = add(add(at, U, R * Math.cos(t)), W, R * Math.sin(t));
        return { ...base, id: base.id + '.' + i, label: i ? undefined : base.label, shape: 'cylinder', from: R3(c), to: R3(add(c, A, r * 1.1)), r, sides: 6, mat: base.mat || 'metal' };
      });
    },
    // Visualize's bladeRing(): flat blades from a hub, here one thin cut-out that turns
    rotor(o, base) {
      const at = pt(o.at ?? o.position, [0, 0, 0]);
      const rTip = n(o.r ?? o.radius, 0.6), blades = clamp(Math.round(n(o.blades ?? o.count, 3)), 2, 12);
      const rHub = n(o.hub, rTip * 0.18), span = rTip - rHub;
      const tipW = (n(o.chord, span * 0.32) / rTip) / 2, rootW = Math.min(Math.PI / blades * 0.8, (span * 0.22) / rHub / 2);
      const outline = [];
      for (let k = 0; k < blades; k++) {
        const c = (k / blades) * 2 * Math.PI;
        const pol = (r, a) => R3([r * Math.cos(a), r * Math.sin(a)]);
        outline.push(pol(rHub, c - rootW), pol(rTip * 0.97, c - tipW), pol(rTip, c), pol(rTip * 0.97, c + tipW), pol(rHub, c + rootW));
        const next = ((k + 1) / blades) * 2 * Math.PI;
        for (let s = 1; s < 4; s++) outline.push(pol(rHub, c + rootW + ((next - rootW - (c + rootW)) * s) / 4));
      }
      const axis = o.dir ? undefined : /^[xyz]$/.test(o.axis) ? o.axis : 'y';
      const dir = o.dir ? pt(o.dir, undefined) : undefined;
      const spin = n(o.spin, 5);
      const { A } = axisOf(o, 'y');
      const out = [
        { ...base, shape: 'extrude', at, outline, depth: n(o.thick, Math.max(0.02, rTip * 0.05)), axis, dir, spin },
        { ...base, id: base.id + '.hub', label: undefined, shape: 'cylinder', from: R3(add(at, A, -rTip * 0.06)), to: R3(add(at, A, rTip * 0.1)), r: rHub * 0.8, r2: rHub * 0.35, mat: 'metal' },
      ];
      // a turning blade leaves a faint disc behind it
      if (Math.abs(spin) > 3) out.push({ id: base.id + '.blur', shape: 'cylinder', from: R3(add(at, A, -0.004)), to: R3(add(at, A, 0.004)), r: rTip, color: base.color, mat: 'glass', opacity: 0.35, sides: 32 });
      return out;
    },
    // Visualize's mistCone(): drops leave a nozzle and spread in a cone; `drift` bends it (wind)
    spray(o, base) {
      const from = pt(o.from ?? o.at ?? o.origin, [0, 0, 0]);
      const to = pt(o.to, null);
      let dir = to ? sub(to, from) : pt(o.dir ?? o.direction, [0, -1, 0]);
      const L = to ? len(dir) : n(o.length, 1.2);
      const D = G.unit(dir), end = add(from, D, L);
      const spread = n(o.spread ?? o.r2 ?? o.radius, L * 0.4);
      const drift = pt(o.drift, [0, 0, 0]);
      const { U, W } = G.basis({ dir: D });
      const lines = clamp(Math.round(n(o.count ?? o.lines, 6)), 3, 10);
      const col = base.color || 'info';
      const out = [{ ...base, shape: 'cylinder', from, to: R3(add(end, drift)), r: spread * 0.06, r2: spread, color: col, mat: 'glass', opacity: n(o.opacity, 0.3), sides: 20, zb: -0.05 }];
      for (let i = 0; i < lines; i++) {
        const t = (i / lines) * 2 * Math.PI + 0.3, k = i % 2 ? 0.55 : 0.95;
        const tip = add(add(add(end, U, spread * k * Math.cos(t)), W, spread * k * Math.sin(t)), drift);
        const mid = add(add(from, sub(tip, from), 0.5), drift, -0.2);
        out.push({ id: base.id + '.d' + i, shape: 'flow', path: [from, R3(mid), R3(tip)], count: 3, r: n(o.drop, 0.035), color: col, mat: 'glossy', speed: n(o.speed, 0.55) * (0.85 + 0.1 * (i % 3)) });
      }
      return out;
    },
    // Visualize's flowRibbon(): a band through the points, its colour moving from start to end
    ribbon(o, base) {
      const path = (o.path || o.points || []).map((p) => pt(p, null)).filter(Boolean);
      if (path.length < 2) return null;
      const cols = Array.isArray(o.colors) && o.colors.length ? o.colors : [o.color || 'acc', o.toColor || o.color || 'acc'];
      const P = smooth(path, path.length < 3 ? 12 : 6), w = n(o.w ?? o.r ?? o.width, 0.05);
      const out = [{ ...base, shape: 'tube', path: P, w, colors: cols.slice(0, 6), color: cols[0], mat: base.mat || 'glossy', opacity: n(o.opacity, 0.9) }];
      const count = clamp(Math.round(n(o.count, 5)), 0, 16);
      if (count) out.push({ id: base.id + '.dots', shape: 'flow', path: P, count, r: w * 1.15, color: cols[cols.length - 1], glow: true, speed: n(o.speed, 0.2) });
      return out;
    },
    // Visualize's glassVessel() + liquidVolume(): a beaker, open at the top, with liquid up to `fill`
    vessel(o, base) {
      const at = pt(o.at ?? o.position, [0, 0, 0]);
      const r = n(o.r ?? o.radius, 0.45), h = n(o.h ?? o.height, 1), fill = clamp(n(o.fill ?? o.level, 0.55), 0, 1);
      const out = [{ ...base, shape: 'lathe', at, profile: [[0, 0], [r, 0], [r, h], [r * 1.08, h * 1.02]], open: true, mat: 'glass', color: base.color || '#a8d8f0', sides: 26 }];
      if (fill > 0.02) out.push({ id: base.id + '.liquid', shape: 'lathe', at, profile: [[0, 0.01], [r * 0.93, 0.01], [r * 0.93, h * fill], [0, h * fill]],
        color: o.liquid || o.liquidColor || 'info', opacity: 0.85, sides: 22, zb: -0.01, pulse: base.pulse });
      return out;
    },
  };

  // where a part's name points: the middle of its first piece
  function anchorOf(p) {
    if (p.from && p.to) return R3(add(p.from, sub(p.to, p.from), 0.5));
    if (p.path) return p.path[Math.floor(p.path.length / 2)];
    return p.at || [0, 0, 0];
  }

  function one(o, i) {
    if (!o || typeof o !== 'object') return [o];
    const said = String(o.shape ?? o.type ?? o.kind ?? '').toLowerCase().replace(/[\s_-]/g, '');
    const part = WORDS[said];
    if (!part) return [o];
    const id = o.id != null ? String(o.id) : 'p' + i;
    const base = { id };
    for (const k of ['color', 'mat', 'opacity', 'pulse', 'glow', 'zb']) if (o[k] != null) base[k] = o[k];
    if (base.color == null && o.colour != null) base.color = o.colour;
    let out = null;
    try { out = BUILD[part](o, base); } catch (e) { out = null; }
    if (!out || !out.length) return [o];
    out = out.map((p) => { const q = {}; for (const k in p) if (p[k] !== undefined && k !== 'label') q[k] = p[k]; return q; });
    // the part's name stands at the picture's edge with a line to the part (frame/scene3d-labels.js)
    const name = o.label ?? o.name;
    if (name != null && String(name).trim()) out.push({ id: id + '.name', shape: 'label', text: String(name), pin: anchorOf(out[0]), color: o.labelColor || base.color, pill: !!o.pulse });
    return out;
  }

  // A scene with parts → the same scene with plain objects in their place.
  function expand(v) {
    if (!v || typeof v !== 'object') return v;
    const key = ['objects', 'items', 'shapes', 'elements'].find((k) => Array.isArray(v[k]));
    if (!key || !v[key].some((o) => o && WORDS[String(o.shape ?? o.type ?? o.kind ?? '').toLowerCase().replace(/[\s_-]/g, '')])) return v;
    return { ...v, [key]: v[key].flatMap((o, i) => one(o, i)) };
  }

  VL.parts3d = { expand, names: () => Object.keys(BUILD), words: WORDS };
})();
