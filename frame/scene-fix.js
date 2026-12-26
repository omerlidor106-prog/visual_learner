// Makes a 3D scene drawable whatever way the AI wrote it (Omer, Dec 12: with a real Gemini
// key the 3D half stayed empty). The AI often writes the picture language a little
// differently from what the drawer reads: "type" for "shape", "cube" for a box, "rod" or "cone" for a cylinder,
// "position" or {x,y,z} for [x,y,z], "d/2" without the "=" in front, a colour name, angles in
// degrees, or a scene far from the centre. VL.fix3d turns all of that into the exact shape
// scene3d.js draws, drops only what truly can't be drawn, and says what it changed and what it
// dropped (for the report the person can send, js/app/report.js). It never throws.
//
// VL.fix3d(visual, vars) → { spec, notes: { given, usable, renamed: [...], dropped: [...] } }
//   vars = the current slider values (VL.vars, set by host.js), for numbers written as formulas.
(function () {
  const SHAPES = {
    box: 'box', cube: 'box', cuboid: 'box', plate: 'box', slab: 'box', plane: 'box', board: 'box', block: 'box', rect: 'box',
    rectangle: 'box', wall: 'box', panel: 'box', sheet: 'box', prism: 'box',
    cylinder: 'cylinder', rod: 'cylinder', disc: 'cylinder', disk: 'cylinder', cone: 'cylinder', pyramid: 'cylinder', pipe: 'cylinder', column: 'cylinder',
    tube: 'tube', curve: 'tube', ring: 'tube', orbit: 'tube', helix: 'tube', spline: 'tube',
    ellipsoid: 'ellipsoid', egg: 'ellipsoid', oval: 'ellipsoid', blob: 'ellipsoid', spheroid: 'ellipsoid', ellipse: 'ellipsoid', leaf: 'ellipsoid',
    sphere: 'sphere', ball: 'sphere', point: 'sphere', charge: 'sphere', particle: 'sphere', electron: 'sphere', proton: 'sphere',
    ion: 'sphere', dot: 'sphere', circle: 'sphere', atom: 'sphere',
    line: 'line', segment: 'line', wire: 'line', edge: 'line', polyline: 'line',
    arrow: 'arrow', vector: 'arrow', force: 'arrow', field: 'arrow', fieldline: 'arrow',
    label: 'label', text: 'label', caption: 'label', tag: 'label',
    flow: 'flow', current: 'flow', stream: 'flow', particles: 'flow',
    extrude: 'extrude', extrusion: 'extrude', lathe: 'lathe', revolve: 'lathe', revolution: 'lathe',
  };
  const POS = ['at', 'position', 'pos', 'center', 'centre', 'location', 'xyz', 'origin', 'p'];
  const FROM = ['from', 'start', 'p1', 'a', 'begin', 'tail'];
  const TO = ['to', 'end', 'p2', 'b', 'finish', 'head', 'tip'];

  const MATS = { plastic: 1, matte: 1, glossy: 1, metal: 1, glass: 1, soft: 1, glow: 1 };
  const MAT_WORDS = { metallic: 'metal', steel: 'metal', iron: 'metal', copper: 'metal', gold: 'metal', silver: 'metal', shiny: 'glossy',
    gloss: 'glossy', wet: 'glossy', transparent: 'glass', clear: 'glass', crystal: 'glass', flesh: 'soft', tissue: 'soft', skin: 'soft',
    organic: 'soft', rubber: 'matte', stone: 'matte', rock: 'matte', wood: 'matte', clay: 'matte', paper: 'matte', light: 'glow',
    emissive: 'glow', lamp: 'glow', fire: 'glow', lava: 'glow', sun: 'glow' };
  const matOf = (m) => { const k = String(m || '').toLowerCase().trim(); return MATS[k] ? k : MAT_WORDS[k]; };
  const first = (o, keys) => { for (const k of keys) if (o[k] != null) return o[k]; return undefined; };

  // One number from anything: a number, "1.5", "d/2", "=d/2", "2 cm" (the unit is dropped).
  function num(x, vars, fallback) {
    if (typeof x === 'number') return Number.isFinite(x) ? x : fallback;
    if (typeof x !== 'string') return fallback;
    let s = x.trim();
    if (s[0] === '=') s = s.slice(1);
    const plain = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s);
    if (plain && /^\s*[A-Za-zµ°%]*\s*$/.test(s.slice(plain[0].length))) return parseFloat(plain[0]);
    try { const v = VL.calc(s, vars); return Number.isFinite(v) ? v : fallback; } catch (e) { return fallback; }
  }

  // A point [x, y, z] from [x,y,z], [x,y], {x,y,z} or "1, 2, 3"; null if none.
  function point(p, vars) {
    if (p == null) return null;
    if (typeof p === 'string') p = p.replace(/[()[\]]/g, '').split(/[,;]/);
    if (Array.isArray(p)) {
      if (!p.length) return null;
      const v = [0, 1, 2].map((i) => num(p[i], vars, 0));
      return v.every(Number.isFinite) ? v : null;
    }
    if (typeof p === 'object') {
      if (p.x == null && p.y == null && p.z == null) return null;
      return [num(p.x, vars, 0), num(p.y, vars, 0), num(p.z, vars, 0)];
    }
    return null;
  }

  // A colour the drawer can shade: named picture colours stay; any CSS colour becomes #rrggbb.
  let probe = null;
  function colour(c) {
    if (c == null || c === '') return undefined;
    c = String(c).trim();
    if (/^#[0-9a-f]{6}$/i.test(c)) return c;
    if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map((h) => h + h).join('');
    const named = VL.color(c);
    if (/^#[0-9a-f]{6}$/i.test(named)) return c; // one of the picture's own colour names
    try {
      if (!probe) probe = document.createElement('canvas').getContext('2d');
      probe.fillStyle = '#000000';
      probe.fillStyle = c;
      const got = String(probe.fillStyle || '');
      if (/^#[0-9a-f]{6}$/i.test(got)) return got;
      const m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(got);
      if (m) return '#' + [m[1], m[2], m[3]].map((n) => (+n).toString(16).padStart(2, '0')).join('');
    } catch (e) { /* no canvas: fall through */ }
    return 'acc';
  }

  function size(o, vars) {
    let s = o.size != null ? o.size : o.dims != null ? o.dims : o.dimensions;
    if (s != null && !Array.isArray(s) && typeof s === 'object') s = [s.w ?? s.width ?? s.x, s.h ?? s.height ?? s.y, s.d ?? s.depth ?? s.z];
    if (s != null && !Array.isArray(s)) { const n = num(s, vars, 1); s = [n, n, n]; }
    if (!s) s = [o.width ?? o.w, o.height ?? o.h, o.depth ?? o.d];
    // a cylinder or rod given by radius and length
    if (o.radius != null || o.r != null) {
      const r = num(o.radius ?? o.r, vars, 0.5);
      const len = num(o.length ?? o.height ?? o.h, vars, r * 2);
      if (s.every((x) => x == null)) s = [r * 2, len, r * 2];
    }
    return [0, 1, 2].map((i) => Math.abs(num(s[i], vars, 1)) || 0.05);
  }

  function one(o, i, vars, notes) {
    if (!o || typeof o !== 'object') { notes.dropped.push('#' + i + ': not an object'); return null; }
    const said = String(o.shape ?? o.type ?? o.kind ?? o.geometry ?? '').toLowerCase().replace(/[\s_-]/g, '');
    let shape = SHAPES[said];
    // no shape word, but a flag such as "box": true or "arrow": true
    if (!shape) for (const f of ['box', 'cube', 'sphere', 'ball', 'arrow', 'vector', 'line', 'flow', 'label']) if (o[f] === true) { shape = SHAPES[f]; break; }
    // no shape word: guess it from the fields
    if (!shape) {
      if (o.path) shape = 'flow';
      else if (first(o, FROM) != null && first(o, TO) != null) shape = 'line';
      else if (o.size != null || o.width != null) shape = 'box';
      else if (o.r != null || o.radius != null) shape = 'sphere';
      else if (o.text != null && first(o, POS) != null) shape = 'label';
    }
    if (!shape) { notes.dropped.push((o.id || '#' + i) + ': unknown shape "' + said + '"'); return null; }
    if (said && said !== shape) notes.renamed.push((o.id || '#' + i) + ': ' + said + '→' + shape);
    const out = { id: o.id != null ? String(o.id) : 'o' + i, shape };
    const col = colour(o.color ?? o.colour ?? o.fill);
    if (col) out.color = col;
    if (o.opacity != null) out.opacity = Math.max(0.05, Math.min(1, num(o.opacity, vars, 1)));
    if (o.text != null) out.text = String(o.text);
    else if (shape === 'label' && o.label != null) out.text = String(o.label);
    if (o.label != null && shape !== 'label') out.label = String(o.label);
    for (const k of ['dash', 'labelColor', 'glow', 'pill', 'axis']) if (o[k] != null) out[k] = o[k];
    if (o.edge === false) out.edge = false;
    for (const k of ['zb', 'rot', 'sides', 'labelSize', 'spin']) if (o[k] != null) out[k] = num(o[k], vars, 0);
    for (const k of ['pulse', 'flat', 'minor']) if (o[k]) out[k] = true;
    const mat = matOf(o.mat ?? o.material);
    if (mat) out.mat = mat;
    if (o.w != null && shape !== 'box') { const w = Math.abs(num(o.w, vars, 0)); if (w > 0) out.w = Math.min(2, w); }
    const pin = point(o.pin, vars);
    if (pin && shape === 'label') out.pin = pin;
    if (o.sw != null) out.sw = num(o.sw, vars, 2);
    if (shape === 'box') {
      out.at = point(first(o, POS), vars) || [0, 0, 0];
      out.size = size(o, vars);
      const t = point(o.tilt ?? o.rotation, vars);
      if (t) out.tilt = t.map((a) => (Math.abs(a) > 2 * Math.PI ? (a * Math.PI) / 180 : a));
    } else if (shape === 'cylinder') {
      const fa = point(first(o, FROM), vars), fb = point(first(o, TO), vars);
      if (fa && fb) { out.from = fa; out.to = fb; }
      out.at = point(first(o, POS), vars) || (fa && fb ? fa.map((v, j) => (v + fb[j]) / 2) : [0, 0, 0]);
      const dir = point(o.dir ?? o.direction, vars);
      if (dir && !(fa && fb)) out.dir = dir;
      out.r = Math.abs(num(o.r ?? o.radius ?? (o.d != null ? num(o.d, vars, 1) / 2 : undefined), vars, 0.5));
      out.h = Math.abs(num(o.h ?? o.height ?? o.length, vars, 1)) || 0.05;
      const top = o.r2 ?? o.rTop ?? o.top;
      if (top != null) out.r2 = Math.abs(num(top, vars, out.r));
      else if (said === 'cone' || said === 'pyramid') out.r2 = 0;
      if (said === 'pyramid' && out.sides == null) { out.sides = 4; out.rot = out.rot || Math.PI / 4; }
      if (said === 'disc' || said === 'disk') { if (o.h == null && o.height == null) out.h = 0.1; }
      if (!/^[xyz]$/.test(String(out.axis || ''))) delete out.axis;
    } else if (shape === 'ellipsoid') {
      out.at = point(first(o, POS), vars) || [0, 0, 0];
      let rr = o.size ?? o.radii;
      if (rr == null && (o.rx != null || o.ry != null || o.rz != null)) rr = [o.rx, o.ry, o.rz];
      if (rr != null && !Array.isArray(rr) && typeof rr === 'object') rr = [rr.x, rr.y, rr.z];
      if (rr == null) { const r = num(o.r ?? o.radius, vars, 0.4); rr = [r, r * 0.7, r]; }
      if (!Array.isArray(rr)) { const r = num(rr, vars, 0.4); rr = [r, r, r]; }
      out.size = [0, 1, 2].map((i) => Math.abs(num(rr[i] ?? rr[0], vars, 0.4)) || 0.05);
      const t = point(o.tilt ?? o.rotation, vars);
      if (t) out.tilt = t.map((a) => (Math.abs(a) > 2 * Math.PI ? (a * Math.PI) / 180 : a));
    } else if (shape === 'tube') {
      const path = (Array.isArray(o.path) ? o.path : Array.isArray(o.points) ? o.points : []).map((p) => point(p, vars)).filter(Boolean);
      if (path.length < 2) { notes.dropped.push(out.id + ': tube without a path'); return null; }
      out.path = path;
      if (Array.isArray(o.colors) && o.colors.length > 1) out.colors = o.colors.slice(0, 6).map(colour).filter(Boolean);
    } else if (shape === 'sphere') {
      out.at = point(first(o, POS), vars) || [0, 0, 0];
      out.r = Math.abs(num(o.r ?? o.radius ?? o.size, vars, 0.25)) || 0.25;
    } else if (shape === 'label') {
      out.at = point(first(o, POS), vars) || [0, 0, 0];
      if (o.size != null) out.size = Math.max(9, Math.min(28, num(o.size, vars, 15)));
      if (!out.text) { notes.dropped.push(out.id + ': label without text'); return null; }
    } else if (shape === 'line' || shape === 'arrow') {
      let a = point(first(o, FROM), vars), b = point(first(o, TO), vars);
      // an arrow written as a start and a direction
      if (a && !b && o.dir != null) { const d = point(o.dir ?? o.direction, vars); if (d) b = a.map((v, j) => v + d[j]); }
      if (!a && Array.isArray(o.points) && o.points.length >= 2) { a = point(o.points[0], vars); b = point(o.points[o.points.length - 1], vars); }
      if (!a || !b) { notes.dropped.push(out.id + ': ' + shape + ' without both ends'); return null; }
      out.from = a; out.to = b;
    } else if (shape === 'extrude' || shape === 'lathe') {
      // a flat outline made thick, or a side profile turned round an axis (frame/scene3d-solids.js)
      const flat = (list) => (Array.isArray(list) ? list : []).map((p) => point(p, vars)).filter(Boolean).map((p) => [p[0], p[1]]);
      out.at = point(first(o, POS), vars) || [0, 0, 0];
      const dir = point(o.dir ?? o.direction, vars);
      if (dir && Math.hypot(...dir) > 1e-6) out.dir = dir;
      if (!/^[xyz]$/.test(String(out.axis || ''))) delete out.axis;
      if (shape === 'extrude') {
        out.outline = flat(o.outline ?? o.points ?? o.profile);
        if (out.outline.length < 3) { notes.dropped.push(out.id + ': extrude without an outline'); return null; }
        const hole = typeof o.hole === 'object' ? flat(o.hole) : num(o.hole, vars, 0);
        if (Array.isArray(hole) ? hole.length > 2 : hole > 0) out.hole = hole;
        out.depth = Math.abs(num(o.depth ?? o.thick ?? o.h, vars, 0.2)) || 0.05;
      } else {
        out.profile = flat(o.profile ?? o.points ?? o.outline).map(([r, y]) => [Math.abs(r), y]);
        if (out.profile.length < 2) { notes.dropped.push(out.id + ': lathe without a profile'); return null; }
        if (o.open) out.open = true;
      }
    } else if (shape === 'flow') {
      const path = (Array.isArray(o.path) ? o.path : Array.isArray(o.points) ? o.points : []).map((p) => point(p, vars)).filter(Boolean);
      if (path.length < 2) {
        const a = point(first(o, FROM), vars), b = point(first(o, TO), vars);
        if (a && b) path.push(a, b);
      }
      if (path.length < 2) { notes.dropped.push(out.id + ': flow without a path'); return null; }
      out.path = path;
      out.count = Math.max(1, Math.min(40, Math.round(num(o.count, vars, 6))));
      if (o.r != null) out.r = Math.abs(num(o.r, vars, 0.12)) || 0.12;
      if (o.speed != null) out.speed = num(o.speed, vars, 0.12);
    }
    return out;
  }

  // Every point an object reaches, for the scene's centre and size.
  function reach(o) {
    if (o.shape === 'box') { const h = o.size.map((n) => n / 2); return [o.at.map((v, j) => v - h[j]), o.at.map((v, j) => v + h[j])]; }
    if (o.shape === 'sphere') return [o.at.map((v) => v - o.r), o.at.map((v) => v + o.r)];
    if (o.shape === 'line' || o.shape === 'arrow') return [o.from, o.to];
    if (o.shape === 'flow' || o.shape === 'tube') return o.path;
    if (o.shape === 'ellipsoid') { const m = Math.max(...o.size); return [o.at.map((v) => v - m), o.at.map((v) => v + m)]; }
    if (o.shape === 'cylinder' && o.from && o.to) return [o.from, o.to];
    if (o.shape === 'label' && o.pin) return [o.pin];
    if (o.shape === 'extrude' || o.shape === 'lathe') {
      const R = Math.max(0, ...(o.outline || o.profile).map((p) => Math.hypot(p[0], p[1])), (o.depth || 0) / 2);
      return [o.at.map((v) => v - R), o.at.map((v) => v + R)];
    }
    if (o.shape === 'cylinder') { const m = Math.max(o.r, o.r2 || 0, o.h / 2); return [o.at.map((v) => v - m), o.at.map((v) => v + m)]; }
    return [o.at];
  }

  VL.fix3d = function (v, vars) {
    const notes = { given: 0, usable: 0, renamed: [], dropped: [], moved: null, scaled: null };
    v = v && typeof v === 'object' ? v : {};
    let list = v.objects ?? v.items ?? v.shapes ?? v.elements ?? v.children ?? [];
    if (!Array.isArray(list) && list && typeof list === 'object') list = Object.keys(list).map((k) => ({ id: k, ...list[k] }));
    if (!Array.isArray(list)) list = [];
    notes.given = list.length;
    let objects = list.map((o, i) => one(o, i, vars || {}, notes)).filter(Boolean);

    // Bounds, and a scene far from the centre or far too big/small brought back to about 3 units.
    const pts = [];
    for (const o of objects) for (const p of reach(o)) pts.push(p);
    let lo = [0, 0, 0], hi = [0, 0, 0];
    if (pts.length) {
      lo = [0, 1, 2].map((j) => Math.min(...pts.map((p) => p[j])));
      hi = [0, 1, 2].map((j) => Math.max(...pts.map((p) => p[j])));
      const mid = lo.map((a, j) => (a + hi[j]) / 2);
      const span = Math.max(...hi.map((b, j) => b - lo[j]));
      const off = Math.hypot(...mid);
      const scale = span > 12 ? 6 / span : span > 0 && span < 0.3 ? 2 / span : 1;
      const shift = off > Math.max(1.5, span * 0.75) ? mid : [0, 0, 0];
      if (scale !== 1 || shift.some((s) => s)) {
        const P = (p) => p.map((c, j) => (c - shift[j]) * scale);
        objects = objects.map((o) => {
          const n = { ...o };
          if (n.at) n.at = P(n.at);
          if (n.from) n.from = P(n.from);
          if (n.to) n.to = P(n.to);
          if (n.path) n.path = n.path.map(P);
          if (n.pin) n.pin = P(n.pin);
          if (n.size && (n.shape === 'box' || n.shape === 'ellipsoid')) n.size = n.size.map((s) => s * scale);
          if (n.w) n.w *= scale;
          if (n.r) n.r *= scale;
          if (n.r2) n.r2 *= scale;
          if (n.h) n.h *= scale;
          if (n.depth) n.depth *= scale;
          for (const k of ['outline', 'profile']) if (n[k]) n[k] = n[k].map((p) => p.map((c) => c * scale));
          if (n.hole) n.hole = Array.isArray(n.hole) ? n.hole.map((p) => p.map((c) => c * scale)) : n.hole * scale;
          return n;
        });
        if (shift.some((s) => s)) notes.moved = shift.map((s) => Math.round(s * 100) / 100);
        if (scale !== 1) notes.scaled = Math.round(scale * 1000) / 1000;
        lo = P(lo); hi = P(hi);
      }
    }
    notes.usable = objects.length;
    notes.bounds = [lo, hi].map((p) => p.map((c) => Math.round(c * 100) / 100));

    const spec = { kind: 'scene3d', objects };
    const fit = num(v.fit, vars || {}, 0);
    if (fit > 0 && fit < 50) spec.fit = fit;
    if (v.ground === false || v.floor === false) spec.ground = false;
    // the camera: radians or degrees, sane distance
    const c = v.camera && typeof v.camera === 'object' ? v.camera : null;
    if (c) {
      const ang = (x, lim) => { let a = num(x, vars || {}, NaN); if (!Number.isFinite(a)) return undefined; if (Math.abs(a) > 2 * Math.PI) a = (a * Math.PI) / 180; return Math.max(-lim, Math.min(lim, a)); };
      const cam = {};
      const yaw = ang(c.yaw ?? c.azimuth ?? c.theta, 2 * Math.PI);
      const pitch = ang(c.pitch ?? c.elevation ?? c.phi, 1.3);
      if (yaw !== undefined) cam.yaw = yaw;
      if (pitch !== undefined) cam.pitch = pitch;
      const d = num(c.dist ?? c.distance ?? c.zoom, vars || {}, NaN);
      if (Number.isFinite(d) && d > 0) cam.dist = Math.max(4, Math.min(30, d));
      if (Object.keys(cam).length) spec.camera = cam;
    }
    return { spec, notes };
  };
})();
