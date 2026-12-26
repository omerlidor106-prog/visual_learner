// The shapes of a 3D scene as numbers, before anything is painted (frame/scene3d-paint.js
// paints them): how far the scene reaches (sceneFit), where its floor is (floorOf), the corners
// of a box, the rings of a cylinder / cone / pyramid / rod between two points with the direction
// each side faces (for smooth shading), and the outline an egg shape ("ellipsoid") makes on the
// screen. Split from scene3d-paint.js on Dec 13 (round 18: richer 3D drawing).
(function () {
  const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

  // A cylinder's own directions: A along it, U and W across it.
  function basis(o) {
    if (Array.isArray(o.dir) && Math.hypot(...o.dir) > 1e-6) {
      const A = unit(o.dir);
      const ref = Math.abs(A[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const U = unit(cross(ref, A));
      return { A, U, W: cross(A, U) };
    }
    if (o.axis === 'x') return { A: [1, 0, 0], U: [0, 1, 0], W: [0, 0, 1] };
    if (o.axis === 'z') return { A: [0, 0, 1], U: [1, 0, 0], W: [0, 1, 0] };
    return { A: [0, 1, 0], U: [1, 0, 0], W: [0, 0, 1] };
  }

  // A cylinder written as a rod from one point to another → centre, direction and length.
  function rod(o) {
    if (!(Array.isArray(o.from) && Array.isArray(o.to))) return o;
    const d = o.to.map((v, j) => v - o.from[j]);
    return { ...o, at: o.from.map((v, j) => (v + o.to[j]) / 2), dir: d, h: Math.hypot(...d) || 0.01 };
  }

  /**
   * A cylinder (r2 = 0: a cone; few sides: a pyramid) as rings of points with the direction
   * each corner faces. Returns { lo, hi, nrm, n, centre, A, r, r2, h }.
   */
  function cylinder(o) {
    o = rod(o);
    const c = o.at || [0, 0, 0];
    const r = o.r == null ? 0.5 : +o.r, r2 = o.r2 == null ? r : +o.r2, H = o.h == null ? 1 : +o.h;
    const n = Math.max(3, Math.min(48, Math.round(o.sides || 24)));
    const rot = +o.rot || 0;
    const { A, U, W } = basis(o);
    const slope = (r - r2) / Math.max(1e-6, H); // a cone's sides lean toward its axis
    const lo = [], hi = [], nrm = [];
    for (let i = 0; i < n; i++) {
      const t = rot + (i / n) * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t);
      const out = [U[0] * ct + W[0] * st, U[1] * ct + W[1] * st, U[2] * ct + W[2] * st];
      lo.push(add3(add3(c, A, -H / 2), out, r));
      hi.push(add3(add3(c, A, H / 2), out, r2));
      nrm.push(unit(add3(out, A, slope)));
    }
    return { lo, hi, nrm, n, centre: c, A, r, r2, h: H };
  }

  const BOX_FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]];
  const BOX_NRM = [[0, 0, -1], [0, 0, 1], [0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0]];
  function box(o) {
    const [x, y, z] = o.at || [0, 0, 0];
    const [w, h, d] = (o.size || [1, 1, 1]).map((v) => v / 2);
    const C = [[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d], [-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]];
    if (!Array.isArray(o.tilt)) return { P: C.map(([i, j, l]) => [x + i, y + j, z + l]), faces: BOX_FACES, nrm: BOX_NRM };
    // a turned box (gear teeth, a leaning wall): corners and face directions turned by `tilt`
    const T = tiltMatrix(o.tilt), turn = (v) => T.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
    return { P: C.map((c) => turn(c)).map(([i, j, l]) => [x + i, y + j, z + l]), faces: BOX_FACES, nrm: BOX_NRM.map(turn) };
  }

  // Turning by `tilt` [about x, about y, about z] (radians) as a 3 x 3 matrix (rows).
  function tiltMatrix(t) {
    const [a, b, c] = Array.isArray(t) ? t.map((v) => +v || 0) : [0, 0, 0];
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    const X = [[1, 0, 0], [0, ca, -sa], [0, sa, ca]], Y = [[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]], Z = [[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]];
    const mul = (P, Q) => P.map((row) => [0, 1, 2].map((j) => row[0] * Q[0][j] + row[1] * Q[1][j] + row[2] * Q[2][j]));
    return mul(Z, mul(Y, X));
  }

  /**
   * The outline an egg shape makes on screen: radii `size` [rx, ry, rz] turned by `tilt`, seen
   * through `toCam` (a pure turn). Returns { a, b, angle } in world units: the half-lengths of
   * the ellipse and the screen angle of its long side (y pointing down, as on the canvas).
   */
  function ellipse(o, toCam) {
    const s = Array.isArray(o.size) ? o.size.map((v) => Math.abs(+v) || 0.05) : [+o.r || 0.3, +o.r || 0.3, +o.r || 0.3];
    const T = tiltMatrix(o.tilt);
    // columns of T·diag(s), each seen by the camera
    const cols = [0, 1, 2].map((j) => toCam([T[0][j] * s[j], T[1][j] * s[j], T[2][j] * s[j]]));
    let p = 0, q = 0, r = 0; // the 2 x 2 matrix B·Bᵀ of the screen part (y flipped)
    for (const v of cols) { p += v[0] * v[0]; q += -v[0] * v[1]; r += v[1] * v[1]; }
    const m = (p + r) / 2, d = Math.sqrt(((p - r) / 2) ** 2 + q * q);
    return { a: Math.sqrt(m + d), b: Math.sqrt(Math.max(1e-6, m - d)), angle: 0.5 * Math.atan2(2 * q, p - r) };
  }

  // How far the scene reaches from the centre. The AI's own `fit` is used unless the objects
  // reach past it (they would be cut off) or it is far too big (they would be tiny).
  function reachOf(o) {
    if (!o) return [];
    if (o.shape === 'box' || o.shape === 'ellipsoid') {
      // the corners of the box around it (exact for a shape that isn't tilted; a tilted one gets a margin)
      const sz = Array.isArray(o.size) ? o.size.map((n) => Math.abs(+n || 0)) : [o.shape === 'box' ? 1 : 0.6, 0.6, 0.6];
      const h = o.shape === 'box' ? sz.map((n) => n / 2) : sz;
      const c = Array.isArray(o.at) ? o.at.map((n) => +n || 0) : [0, 0, 0];
      const pad = Array.isArray(o.tilt) ? Math.max(...h) * 0.4 : 0;
      const out = [];
      for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) out.push([[c[0] + i * h[0], c[1] + j * h[1], c[2] + k * h[2]], pad]);
      return out;
    }
    if (o.shape === 'cylinder') {
      if (Array.isArray(o.from) && Array.isArray(o.to)) return [[o.from, +o.r || 0.2], [o.to, +o.r || 0.2]];
      return [[o.at, Math.hypot(Math.max(+o.r || 0.5, +o.r2 || 0), (+o.h || 1) / 2)]];
    }
    if ((o.shape === 'extrude' || o.shape === 'lathe') && VL.solids3d) return VL.solids3d.reach(o);
    if (o.shape === 'tube' || o.shape === 'flow') return (o.path || []).map((p) => [p, +o.w || 0]);
    if (o.shape === 'sphere') return [[o.at, +o.r || 0.2]];
    if (o.shape === 'line' || o.shape === 'arrow') return [[o.from, 0], [o.to, 0]];
    if (o.shape === 'label' && o.pin) return [[o.pin, 0]]; // a side label: only its point counts
    return [[o.at, 0.3]];
  }
  function sceneFit(v, old, first) {
    let far = 0;
    for (const o of v.objects || []) {
      for (const [p, extra] of reachOf(o)) {
        if (!Array.isArray(p)) continue;
        const d = Math.hypot(+p[0] || 0, +p[1] || 0, +p[2] || 0) + (extra || 0);
        if (Number.isFinite(d)) far = Math.max(far, d);
      }
    }
    const asked = +v.fit > 0 ? +v.fit : 0;
    if (!far) return asked || old;
    if (!asked && !first && old >= far && old <= far * 3) return old; // no jump between steps
    if (!asked || asked < far || asked > far * 3) return far * 1.12;
    return asked;
  }

  // The floor: just under the lowest solid thing (shadows fall on it). null when the scene says
  // ground: false (things floating in space: an atom, the planets, a molecule).
  const SOLID = { box: 1, sphere: 1, cylinder: 1, ellipsoid: 1, extrude: 1, lathe: 1 };
  function floorOf(v, fit) {
    if (v.ground === false) return null;
    let lo = Infinity;
    for (const o of v.objects || []) {
      if (!o || !SOLID[o.shape] || (o.opacity != null && o.opacity < 0.3)) continue;
      if (o.shape === 'box') lo = Math.min(lo, o.at[1] - o.size[1] / 2);
      else if (o.shape === 'sphere') lo = Math.min(lo, o.at[1] - o.r);
      else if (o.shape === 'ellipsoid') lo = Math.min(lo, o.at[1] - (Array.isArray(o.tilt) ? Math.max(...o.size) : o.size[1]));
      else if (o.shape !== 'cylinder') lo = Math.min(lo, ...reachOf(o).map(([p]) => p[1]));
      else { const c = cylinder(o); for (const p of c.lo.concat(c.hi)) lo = Math.min(lo, p[1]); }
    }
    return Number.isFinite(lo) ? lo - fit * 0.02 : null;
  }

  VL.geom3d = { unit, cross, basis, rod, cylinder, box, ellipse, sceneFit, floorOf, reachOf };
})();
