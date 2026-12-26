// Two more basic 3D shapes for the "scene3d" picture type, added Dec 19 (round 25, the Visualize
// experiment; idea from github.com/Aaryan1524/Visualize, MIT licence, see frame/LICENSE-visualize.txt):
//   extrude: a flat outline [[x, y], ...] made thick (`depth`), with an optional `hole` (an outline,
//            or a number = a round hole of that radius): a gear, a carbon plate, a propeller's blades.
//   lathe:   a side profile [[r, y], ...] turned round an axis (a pot on a wheel): a beaker, a vase,
//            a bottle, a shoe's foam heel. `open: true` leaves the top open (a glass you can see into).
// Both stand at `at`, along `axis` x | y | z or `dir` (extrude: z, facing the viewer; lathe: y),
// turn by `rot` (radians) and keep turning with `spin` (radians a second; frame/scene3d-paint.js).
// Here: the faces as numbers (mesh) and their painting, flat-lit face by face, back to front.
(function () {
  const L = VL.light, G = VL.geom3d;
  const css = L.css;
  const scale = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const circle = (r, n = 18) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * 2 * Math.PI), r * Math.sin((i / n) * 2 * Math.PI)]);
  const area = (pts) => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

  function frameOf(o, axis) {
    const b = G.basis({ dir: o.dir, axis: o.axis || axis });
    const rot = +o.rot || 0, c = Math.cos(rot), s = Math.sin(rot);
    const at = o.at || [0, 0, 0];
    // a point (u, v across the axis; a along it) in the scene
    const P = (u, v, a) => {
      const x = u * c - v * s, y = u * s + v * c;
      return [0, 1, 2].map((j) => at[j] + b.U[j] * x + b.W[j] * y + b.A[j] * a);
    };
    const D = (u, v, a) => { const x = u * c - v * s, y = u * s + v * c; return G.unit([0, 1, 2].map((j) => b.U[j] * x + b.W[j] * y + b.A[j] * a)); };
    return { P, D };
  }

  // → { P: points, faces: [{ k: corner numbers, h?: hole's corner numbers, n: direction it faces }] }
  function extrude(o) {
    const { P, D } = frameOf(o, 'z');
    let out = (o.outline || []).slice();
    if (out.length < 3) return { P: [], faces: [] };
    if (area(out) < 0) out.reverse(); // counter-clockwise: the sides then face outward
    let hole = typeof o.hole === 'number' ? circle(o.hole) : Array.isArray(o.hole) && o.hole.length > 2 ? o.hole.slice() : null;
    if (hole && area(hole) > 0) hole.reverse(); // a hole goes the other way round: its sides face inward
    const d = (+o.depth || 0.2) / 2;
    const pts = [], faces = [];
    function walls(ring) {
      const b0 = pts.length;
      ring.forEach(([u, v]) => pts.push(P(u, v, -d), P(u, v, d)));
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length;
        const du = ring[j][0] - ring[i][0], dv = ring[j][1] - ring[i][1];
        // a gentle bend to the next side: part of a curve, drawn without a seam line
        const m = (i + 2) % ring.length, eu = ring[m][0] - ring[j][0], ev = ring[m][1] - ring[j][1];
        const smooth = du * eu + dv * ev > 0.8 * Math.hypot(du, dv) * Math.hypot(eu, ev);
        faces.push({ k: [b0 + 2 * i, b0 + 2 * j, b0 + 2 * j + 1, b0 + 2 * i + 1], n: D(dv, -du, 0), smooth });
      }
      return { lo: ring.map((_, i) => b0 + 2 * i), hi: ring.map((_, i) => b0 + 2 * i + 1) };
    }
    const w = walls(out), wh = hole ? walls(hole) : null;
    faces.push({ k: w.hi, h: wh && wh.hi, n: D(0, 0, 1), cap: true });
    faces.push({ k: w.lo, h: wh && wh.lo, n: D(0, 0, -1), cap: true });
    return { P: pts, faces };
  }

  function lathe(o) {
    const { P, D } = frameOf(o, 'y');
    const prof = o.profile || [];
    if (prof.length < 2) return { P: [], faces: [] };
    const n = Math.max(8, Math.min(36, Math.round(o.sides || 22)));
    const ang = Array.from({ length: n }, (_, i) => (i / n) * 2 * Math.PI);
    const pts = [], faces = [];
    prof.forEach(([r, y]) => ang.forEach((t) => pts.push(P(r * Math.cos(t), r * Math.sin(t), y))));
    // which way round the profile goes decides which side is "out"
    const up = prof[prof.length - 1][1] >= prof[0][1] ? 1 : -1;
    for (let k = 0; k + 1 < prof.length; k++) {
      const dr = prof[k + 1][0] - prof[k][0], dy = prof[k + 1][1] - prof[k][1];
      if (Math.hypot(dr, dy) < 1e-6) continue;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, tm = (ang[i] + (j ? ang[j] : 2 * Math.PI)) / 2;
        const nr = dy * up, na = -dr * up; // across the profile, outward
        faces.push({ k: [k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i], n: D(nr * Math.cos(tm), nr * Math.sin(tm), na), smooth: true });
      }
    }
    const ends = [[0, -up], [prof.length - 1, up]];
    for (const [k, sg] of ends) {
      if (prof[k][0] < 0.005 || (o.open && sg === up)) continue;
      faces.push({ k: ang.map((_, i) => k * n + i), n: D(0, 0, sg), cap: true });
    }
    return { P: pts, faces };
  }

  // How far one reaches: the corners of the box round it (for framing the scene and finding the floor).
  function reach(o) {
    const P = (o.shape === 'extrude' ? extrude(o) : lathe(o)).P;
    if (!P.length) return [[o.at || [0, 0, 0], 0]];
    const lo = [0, 1, 2].map((j) => Math.min(...P.map((p) => p[j]))), hi = [0, 1, 2].map((j) => Math.max(...P.map((p) => p[j])));
    return [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [[0, 1, 2].map((j) => ((k >> j) & 1 ? hi[j] : lo[j])), 0]);
  }

  // Adds the faces to the scene's list to sort and draw (called by scene3d-paint.js collect).
  function collect(ctx, o, a, env, col) {
    const m = o.shape === 'extrude' ? extrude(o) : lathe(o);
    if (!m.faces.length) return;
    const glassy = o.mat === 'glass';
    const aa = glassy ? a * L.MATS.glass.see : a;
    const S = m.P.map(env.proj);
    const boost = env.boost(o), zb = +o.zb || 0;
    for (const f of m.faces) {
      const n = env.toCam(f.n);
      if (aa > 0.95 && n[2] < -0.02) continue; // a solid one: faces turned away are hidden
      const z = f.k.reduce((s, i) => s + S[i].z, 0) / f.k.length;
      const c = L.lit(col, n, o.mat, env.near(z), boost);
      env.list.push({ z: z + zb + (f.cap ? 0.002 : 0), draw: () => {
        ctx.beginPath();
        for (const ring of f.h ? [f.k, f.h] : [f.k]) {
          ring.forEach((i, q) => (q ? ctx.lineTo(S[i].x, S[i].y) : ctx.moveTo(S[i].x, S[i].y)));
          ctx.closePath();
        }
        let fill = css(c, aa);
        if (f.cap && !env.lite) { // a soft sheen across a flat side, lighter toward the light (as on a box)
          const xs = f.k.map((i) => S[i].x), ys = f.k.map((i) => S[i].y);
          const g = ctx.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
          g.addColorStop(0, css(scale(c, 1.1), aa)); g.addColorStop(1, css(scale(c, 0.88), aa));
          fill = g;
        }
        ctx.fillStyle = fill;
        ctx.fill('evenodd');
        // a hairline: the same colour on round sides (no seams), a darker edge on flat ones
        ctx.strokeStyle = f.smooth ? fill : css(scale(c, 0.74), Math.min(1, aa + 0.15));
        ctx.lineWidth = f.smooth ? 0.8 : 0.9;
        ctx.lineJoin = 'round';
        ctx.stroke();
      } });
    }
    if (o.label) {
      const c = reach(o), lo = c[0][0], hi = c[7][0];
      env.labels.push(VL.labels3d.plain(ctx, [(lo[0] + hi[0]) / 2, hi[1] + 0.3, (lo[2] + hi[2]) / 2], o.label, o.labelColor || o.color, o.labelSize, a, env.proj));
    }
  }

  VL.solids3d = { extrude, lathe, reach, collect, circle };
})();
