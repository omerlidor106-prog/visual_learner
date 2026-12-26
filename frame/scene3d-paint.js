// Painting a 3D scene's objects for the "scene3d" picture type (frame/plugins/scene3d.js) on a
// plain canvas, back to front. Dec 13, round 18 (Omer: "make the 3D as beautiful as possible"):
// every surface is lit by frame/scene3d-light.js (key and fill light, a shiny spot, a soft rim,
// what it is made of: `mat`); round things are shaded smoothly (cylinders, cones and rods
// side by side in soft bands, balls and egg shapes with a highlight and a rim); arrows are
// solid (a rod and a cone) unless `flat` or `dash`; tubes have a real thickness `w` in scene
// units, with a darker edge and a light streak; solid things cast soft shadows on the floor.
// With `lite` (a slow device) the gradients and shadows are left out.
// The shapes as numbers are in frame/scene3d-geom.js, the labels in frame/scene3d-labels.js.
(function () {
  const L = VL.light, G = VL.geom3d;
  const css = L.css;
  const mixc = (c, d, u) => [c[0] + (d[0] - c[0]) * u, c[1] + (d[1] - c[1]) * u, c[2] + (d[2] - c[2]) * u];
  const scale = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const avg = (pts) => pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);

  // One painter per canvas: collect() adds an object's parts to the list to sort and draw.
  function painter(ctx) {
    function hint(W, H, a) {
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = VL.color('mute');
      ctx.globalAlpha = a;
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillText(VL.texts.rotate, W - 10, H - 10);
      ctx.globalAlpha = 1;
    }

    const glass = (o) => o.mat === 'glass';
    const seeA = (o, a) => (glass(o) ? a * L.MATS.glass.see : a);

    // A flat polygon: fill (a gradient across it if g is given), and a hairline in the same colour
    // so neighbouring faces meet without a gap.
    function poly(S, fill, edge, lw) {
      ctx.beginPath();
      S.forEach((p, q) => (q ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw || 0.7; ctx.lineJoin = 'round'; ctx.stroke(); }
    }

    // ---- solids ----
    function boxOf(o, a, env, col) {
      const { P, faces, nrm } = G.box(o);
      const C = P.map(env.toCam), S = P.map(env.proj);
      const aa = seeA(o, a);
      faces.forEach((f, i) => {
        const n = env.toCam(nrm[i]);
        if (aa > 0.95 && n[2] < -0.02) return; // a solid box: its back faces are hidden
        const zf = f.reduce((s, k) => s + C[k][2], 0) / 4;
        const near = env.near(zf);
        const c = L.lit(col, n, o.mat, near, env.boost(o));
        env.list.push({ z: zf + (+o.zb || 0), draw: () => {
          const pts = f.map((k) => S[k]);
          let fill = css(c, aa);
          if (!env.lite) { // a soft sheen across the face, lighter toward the light
            const g = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[2].x, pts[2].y);
            g.addColorStop(0, css(scale(c, 1.07), aa));
            g.addColorStop(1, css(scale(c, 0.9), aa));
            fill = g;
          }
          poly(pts, fill, css(scale(c, 0.78), Math.min(1, aa + 0.15)), 0.8);
        } });
      });
      if (o.label) env.labels.push(VL.labels3d.plain(ctx, [o.at[0], o.at[1] + o.size[1] / 2 + 0.35, o.at[2]], o.label, o.labelColor || o.color, o.labelSize, a, env.proj));
    }

    function cylOf(o, a, env, col) {
      const c = G.cylinder(o);
      const aa = seeA(o, a), boost = env.boost(o), zb = +o.zb || 0;
      const Slo = c.lo.map(env.proj), Shi = c.hi.map(env.proj);
      const N = c.nrm.map(env.toCam);
      const near = env.near(env.toCam(c.centre)[2]);
      const colAt = c.nrm.map((_, i) => L.lit(col, N[i], o.mat, near, boost));
      const smooth = c.n > 8;
      for (let i = 0; i < c.n && o.edge !== false; i++) {
        const j = (i + 1) % c.n;
        const nm = [(N[i][0] + N[j][0]) / 2, (N[i][1] + N[j][1]) / 2, (N[i][2] + N[j][2]) / 2];
        if (aa > 0.95 && nm[2] < -0.12) continue;
        const pts = c.r2 > 0.001 ? [Slo[i], Slo[j], Shi[j], Shi[i]] : [Slo[i], Slo[j], Shi[0]];
        const z = (Slo[i].z + Slo[j].z + Shi[i].z + Shi[j].z) / 4;
        const ci = colAt[i], cj = colAt[j];
        env.list.push({ z: z + zb, draw: () => {
          let fill;
          if (smooth && !env.lite) {
            const ax = (pts[0].x + pts[pts.length - 1].x) / 2, ay = (pts[0].y + pts[pts.length - 1].y) / 2;
            const bx = (pts[1].x + pts[2].x) / 2, by = (pts[1].y + pts[2].y) / 2;
            const g = ctx.createLinearGradient(ax, ay, bx, by);
            g.addColorStop(0, css(ci, aa)); g.addColorStop(1, css(cj, aa));
            fill = g;
          } else fill = css(smooth ? mixc(ci, cj, 0.5) : L.lit(col, nm, o.mat, near, boost), aa);
          poly(pts, fill, smooth ? fill : css(scale(mixc(ci, cj, 0.5), 0.75), Math.min(1, aa + 0.15)), smooth ? 0.9 : 0.8);
        } });
      }
      // the end caps
      for (const [ring, sgn, rr] of [[c.lo, -1, c.r], [c.hi, 1, c.r2]]) {
        if (rr <= 0.001) continue;
        const n = env.toCam(scale(c.A, sgn));
        if (aa > 0.95 && n[2] < -0.02) continue;
        const S = ring.map(env.proj);
        const z = S.reduce((s, p) => s + p.z, 0) / S.length;
        const cc = L.lit(col, n, o.mat, near, boost);
        env.list.push({ z: z + zb + 0.001, draw: () => {
          let fill = css(cc, aa);
          if (!env.lite && o.edge !== false) {
            const m = S.reduce((s, p) => ({ x: s.x + p.x / S.length, y: s.y + p.y / S.length }), { x: 0, y: 0 });
            const R = Math.max(...S.map((p) => Math.hypot(p.x - m.x, p.y - m.y))) || 1;
            const g = ctx.createRadialGradient(m.x - R * 0.3, m.y - R * 0.3, R * 0.1, m.x, m.y, R);
            g.addColorStop(0, css(scale(cc, 1.1), aa)); g.addColorStop(1, css(scale(cc, 0.88), aa));
            fill = g;
          }
          // `edge: false`: no side, dark rim, sheen or shadow, so flat discs side by side read as one patch (the globe's land)
          poly(S, fill, o.edge === false ? fill : css(scale(cc, 0.72), Math.min(1, aa + 0.15)), 0.9);
        } });
      }
      if (o.label) {
        const top = c.A[1] >= 0 ? avg(c.hi) : avg(c.lo);
        env.labels.push(VL.labels3d.plain(ctx, [top[0], top[1] + 0.35, top[2]], o.label, o.labelColor || o.color, o.labelSize, a, env.proj));
      }
    }

    // A ball (or an egg shape drawn into a squashed, turned frame): a lit gradient, a shiny
    // spot, a rim on the edge, and for metal a reflected band.
    function ballPaint(x, y, r, col, a, mat, boost, near, text) {
      const m = L.matOf(mat);
      const aa = mat === 'glass' ? a * m.see : a;
      const hx = x + L.KEY[0] * r * 0.42, hy = y - L.KEY[1] * r * 0.42;
      if (env0.lite) {
        ctx.fillStyle = css(L.lit(col, [0, 0, 1], mat, near, boost), aa);
        ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2); ctx.fill();
      } else {
        const g = ctx.createRadialGradient(hx, hy, r * 0.04, x, y, r);
        g.addColorStop(0, css(L.lit(col, L.HALF, mat, near, boost), aa));
        g.addColorStop(0.35, css(L.lit(col, L.KEY, mat, near, boost), aa));
        g.addColorStop(m.bands ? 0.62 : 0.75, css(L.lit(col, L.unit([0.55, -0.2, 0.8]), mat, near, boost), aa));
        if (m.bands) g.addColorStop(0.8, css(scale(L.rgb(col), 0.45), aa));
        g.addColorStop(1, css(L.lit(col, L.unit([0.75, -0.55, 0.2]), mat, near, boost), aa));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2); ctx.fill();
        if (r > 4) {
          // the rim: light on the edge that turns away (reads on any background)
          const rim = ctx.createRadialGradient(x, y, r * 0.72, x, y, r);
          const rc = mat === 'soft' ? [255, 220, 200] : VL.dark() ? [170, 200, 255] : [255, 255, 255];
          rim.addColorStop(0, css(rc, 0));
          rim.addColorStop(1, css(rc, Math.min(0.7, m.rim * 1.1) * aa));
          ctx.fillStyle = rim;
          ctx.fill();
          // the shiny spot
          if (m.ks > 0.1) {
            const sr = r * (mat === 'glass' ? 0.3 : 0.34);
            const sp = ctx.createRadialGradient(hx - r * 0.06, hy - r * 0.06, 0, hx, hy, sr);
            sp.addColorStop(0, `rgba(255,255,255,${Math.min(0.95, m.ks) * aa})`);
            sp.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = sp;
            ctx.beginPath(); ctx.arc(hx, hy, sr, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      if (text && r > 6) {
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.font = `800 ${Math.round(r * 1.25)}px system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
        ctx.lineWidth = Math.max(1.5, r * 0.12); ctx.strokeStyle = css(scale(L.rgb(col), 0.55), 0.6 * a);
        ctx.strokeText(text, x, y + r * 0.06);
        ctx.fillText(text, x, y + r * 0.06);
      }
    }
    let env0 = { lite: false };

    // A soft halo that breathes slowly (the part being read, a sun).
    function halo(x, y, r, col, a, now) {
      const k = 1.6 + (VL.still ? 0 : 0.14 * Math.sin(now / 420));
      const g = ctx.createRadialGradient(x, y, r * 0.75, x, y, r * k);
      const c = L.rgb(col);
      g.addColorStop(0, css(scale(c, 1.25), 0.5 * a));
      g.addColorStop(0.5, css(scale(c, 1.25), 0.16 * a));
      g.addColorStop(1, css(c, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r * k, 0, Math.PI * 2); ctx.fill();
    }

    function sphereOf(o, a, env, col) {
      const p = env.proj(o.at || [0, 0, 0]);
      const r = (o.r || 0.2) * p.s;
      env.list.push({ z: p.z + (+o.zb || 0), draw: () => {
        if (o.glow || o.mat === 'glow') halo(p.x, p.y, r, col, a, env.now);
        ballPaint(p.x, p.y, r, col, a, o.mat, env.boost(o), env.near(p.z), o.text);
      } });
    }

    function eggOf(o, a, env, col) {
      const p = env.proj(o.at || [0, 0, 0]);
      const e = G.ellipse(o, env.toCam);
      env.list.push({ z: p.z + (+o.zb || 0), draw: () => {
        const A = e.a * p.s, B = e.b * p.s;
        if (o.glow) halo(p.x, p.y, Math.max(A, B) * 0.85, col, a, env.now);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(e.angle);
        ctx.scale(A / Math.max(A, B), B / Math.max(A, B));
        ctx.rotate(-e.angle);
        ballPaint(0, 0, Math.max(A, B), col, a, o.mat, env.boost(o), env.near(p.z), null);
        ctx.restore();
      } });
      if (o.label) env.labels.push(VL.labels3d.plain(ctx, [o.at[0], o.at[1] + Math.max(...o.size) + 0.3, o.at[2]], o.label, o.labelColor || o.color, o.labelSize, a, env.proj));
    }

    // ---- lines, tubes, arrows ----
    function tubeOf(o, a, env, col) {
      const P = (o.path || []).map(env.proj);
      const zb = +o.zb || 0, aa = seeA(o, a), boost = env.boost(o);
      const stops = Array.isArray(o.colors) && o.colors.length > 1 ? o.colors.map((c) => L.rgb(VL.color(c))) : null;
      // where two pieces meet, both end on the same slanted line (a mitre), so a bend has no gap and no
      // bead; a sharp bend (over about 80 degrees) and the tube's two ends are round instead
      const dirs = [];
      for (let i = 1; i < P.length; i++) {
        const dx = P[i].x - P[i - 1].x, dy = P[i].y - P[i - 1].y, l = Math.hypot(dx, dy);
        dirs.push(l > 0.01 ? [dx / l, dy / l] : dirs[i - 2] || [1, 0]);
      }
      const last = P.length - 1;
      const closed = P.length > 3 && Math.hypot(P[0].x - P[last].x, P[0].y - P[last].y) < 0.5;
      const joints = P.map((_, i) => {
        const a = dirs[i - 1] || (closed ? dirs[last - 1] : null), b = dirs[i] || (closed ? dirs[0] : null);
        const c = a && b ? a[0] * b[0] + a[1] * b[1] : -1;
        if (c < 0.17) return null; // round
        const k = 1 / (1 + c);
        return [-(a[1] + b[1]) * k, (a[0] + b[0]) * k];
      });
      for (let i = 1; i < P.length; i++) {
        const p = P[i - 1], q = P[i];
        // `colors`: the tube's colour moves from the first to the last along it (a light ray, a flow)
        let base = L.rgb(col);
        if (stops) { const u = ((i - 0.5) / (P.length - 1)) * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(u)); base = mixc(stops[k], stops[k + 1], u - k); }
        const near = env.near((p.z + q.z) / 2);
        const w = o.w ? Math.max(1, o.w * (p.s + q.s)) : o.sw || 3; // w is a radius in scene units
        env.list.push({ z: (p.z + q.z) / 2 + zb, draw: () => {
          ctx.lineCap = 'round';
          ctx.setLineDash(o.dash ? [6, 6] : []);
          const line = (lw, c) => { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); };
          const body = L.lit(base, [0, 0, 1], o.mat, near, boost);
          if (env.lite || w < 2.5 || o.dash) line(w, css(body, aa));
          else {
            const d = dirs[i - 1], nP = joints[i - 1] || [-d[1], d[0]], nQ = joints[i] || [-d[1], d[0]];
            const piece = (h, c, x, tp = 0, tq = 0) => {
              const px = p.x + nP[0] * tp, py = p.y + nP[1] * tp, qx = q.x + nQ[0] * tq, qy = q.y + nQ[1] * tq;
              ctx.fillStyle = c;
              ctx.beginPath();
              // the body is half a pixel longer (x) at both ends, so no hairline shows between pieces
              ctx.moveTo(px + nP[0] * h - d[0] * x, py + nP[1] * h - d[1] * x);
              ctx.lineTo(qx + nQ[0] * h + d[0] * x, qy + nQ[1] * h + d[1] * x);
              if (!joints[i]) { const t = Math.atan2(d[0], -d[1]); ctx.arc(qx, qy, h, t, t - Math.PI, true); }
              ctx.lineTo(qx - nQ[0] * h + d[0] * x, qy - nQ[1] * h + d[1] * x);
              ctx.lineTo(px - nP[0] * h - d[0] * x, py - nP[1] * h - d[1] * x);
              if (!joints[i - 1]) { const t = Math.atan2(-d[0], d[1]); ctx.arc(px, py, h, t, t - Math.PI, true); }
              ctx.closePath();
              ctx.fill();
            };
            piece(w / 2 + 0.6, css(scale(body, 0.62), aa), 0);
            piece(w / 2, css(body, aa), 0.5);
            // the light streak, moved across the tube toward the light (never along it: it would break at the joints)
            const toLight = (n) => ((L.KEY[0] * n[0] - L.KEY[1] * n[1]) / Math.hypot(n[0], n[1])) * w * 0.22;
            piece(Math.max(0.5, w * 0.16), css(L.lit(base, L.HALF, o.mat, near, boost), aa), 0.5, toLight(nP), toLight(nQ));
          }
          ctx.setLineDash([]);
        } });
      }
    }

    function flatLine(o, a, env, col) {
      const p = env.proj(o.from), q = env.proj(o.to);
      env.list.push({ z: (p.z + q.z) / 2 + (+o.zb || 0), draw: () => {
        const c = css(L.rgb(col), a);
        ctx.strokeStyle = c; ctx.fillStyle = c;
        ctx.lineWidth = o.sw || 2.2;
        ctx.lineCap = 'round';
        ctx.setLineDash(o.dash ? [6, 6] : []);
        let ex = q.x, ey = q.y;
        const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
        const hl = o.shape === 'arrow' ? Math.min(12, len * 0.4) : 0;
        if (hl) { ex -= (dx / len) * hl; ey -= (dy / len) * hl; }
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.setLineDash([]);
        if (hl) {
          const w = hl * 0.55, ux = dx / len, uy = dy / len;
          ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(ex - uy * w, ey + ux * w); ctx.lineTo(ex + uy * w, ey - ux * w); ctx.closePath(); ctx.fill();
        }
      } });
    }

    // A solid arrow: a rod and a cone, as thick as `w` (default: a little of the scene's size).
    function arrowOf(o, a, env, col) {
      const d = o.to.map((v, j) => v - o.from[j]);
      const len = Math.hypot(...d);
      if (len < 1e-4) return;
      const w = +o.w > 0 ? +o.w : Math.max(0.02, Math.min(0.09, env.fit * 0.018));
      const head = Math.min(len * 0.38, w * 6.5);
      const neck = o.from.map((v, j) => v + d[j] * ((len - head) / len));
      const rest = { color: o.color, mat: o.mat, zb: o.zb, pulse: o.pulse, sides: 14 };
      if (len - head > 1e-3) cylOf({ shape: 'cylinder', from: o.from, to: neck, r: w, ...rest }, a, env, col);
      cylOf({ shape: 'cylinder', from: neck, to: o.to, r: w * 2.5, r2: 0, ...rest, sides: 16 }, a, env, col);
    }

    function flowOf(o, a, env, col) {
      const path = o.path || [];
      if (path.length < 2) return;
      const segs = [];
      let total = 0;
      for (let i = 1; i < path.length; i++) { const Ls = Math.hypot(...path[i].map((v, j) => v - path[i - 1][j])); segs.push(Ls); total += Ls; }
      const n = Math.round(o.count || 6);
      const speed = o.speed == null ? 0.12 : o.speed;
      for (let i = 0; i < n; i++) {
        let d = (((VL.still ? 0 : (env.now / 1000) * speed) + i / n) % 1) * total;
        let si = 0;
        while (si < segs.length - 1 && d > segs[si]) { d -= segs[si]; si++; }
        const u = segs[si] ? d / segs[si] : 0;
        const pt = path[si].map((v, j) => v + (path[si + 1][j] - v) * u);
        const p = env.proj(pt);
        env.list.push({ z: p.z + (+o.zb || 0), draw: () => {
          const r = (o.r || 0.12) * p.s;
          if (o.glow) halo(p.x, p.y, r, col, a * 0.7, env.now);
          ballPaint(p.x, p.y, r, col, a, o.mat || 'glossy', env.boost(o), env.near(p.z), o.text);
        } });
      }
    }

    // ---- shadows on the floor ----
    // A soft dark patch under each solid thing, fainter the higher it floats; and one wide, very
    // soft patch under the whole scene, so the model stands on something.
    function shadowOf(o, a, env) {
      if (env.floor == null || env.lite || o.edge === false || (o.opacity != null && o.opacity < 0.35) || o.mat === 'glow' || glass(o)) return;
      let c, R, low;
      if (o.shape === 'box') { c = o.at; R = Math.hypot(o.size[0], o.size[2]) / 2; low = o.at[1] - o.size[1] / 2; }
      else if (o.shape === 'sphere') { c = o.at; R = o.r; low = o.at[1] - o.r; }
      else if (o.shape === 'ellipsoid') { c = o.at; R = Math.max(o.size[0], o.size[2]); low = o.at[1] - o.size[1]; }
      else if (o.shape === 'cylinder') {
        const g = G.cylinder(o);
        c = g.centre; R = Math.max(g.r, g.r2, Math.abs(g.A[1]) < 0.7 ? g.h / 2 : 0);
        low = Math.min(...g.lo.concat(g.hi).map((p) => p[1]));
      } else return;
      const height = Math.max(0, low - env.floor);
      const k = Math.max(0, 1 - height / (env.fit * 0.8));
      if (k <= 0.02 || R <= 0) return;
      env.shadows.push({ at: [c[0] + R * 0.18, env.floor, c[2] - R * 0.1], R: R * (1 + height / env.fit * 0.6), alpha: 0.26 * k * a });
    }
    function drawShadows(env) {
      if (env.floor == null || env.lite) return;
      const blob = (at, R, alpha) => {
        const p = env.proj(at), px = env.proj([at[0] + R, at[1], at[2]]), pz = env.proj([at[0], at[1], at[2] + R]);
        ctx.save();
        ctx.transform(px.x - p.x, px.y - p.y, pz.x - p.x, pz.y - p.y, p.x, p.y);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        const ink = VL.dark() ? [0, 0, 0] : [30, 40, 60];
        g.addColorStop(0, css(ink, alpha)); g.addColorStop(0.55, css(ink, alpha * 0.55)); g.addColorStop(1, css(ink, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      };
      blob([0, env.floor, 0], env.fit * 0.95, VL.dark() ? 0.32 : 0.1);
      for (const s of env.shadows) blob(s.at, s.R, VL.dark() ? s.alpha * 1.3 : s.alpha);
    }

    function collect(o, a, env) {
      env0 = env;
      // `spin`: keeps turning (radians a second) on top of `rot` (round 25: gears, propellers)
      if (o.spin && !VL.still) o = { ...o, rot: (+o.rot || 0) + o.spin * env.now / 1000 };
      const col = VL.color(o.color);
      shadowOf(o, a, env);
      if (o.shape === 'box') boxOf(o, a, env, col);
      else if (o.shape === 'cylinder') cylOf(o, a, env, col);
      else if (o.shape === 'sphere') sphereOf(o, a, env, col);
      else if (o.shape === 'ellipsoid') eggOf(o, a, env, col);
      else if (o.shape === 'tube') tubeOf(o, a, env, col);
      else if (o.shape === 'arrow' && !o.flat && !o.dash) arrowOf(o, a, env, col);
      else if (o.shape === 'line' || o.shape === 'arrow') flatLine(o, a, env, col);
      else if (o.shape === 'flow') flowOf(o, a, env, col);
      else if (o.shape === 'extrude' || o.shape === 'lathe') VL.solids3d.collect(ctx, o, a, env, col);
      else if (o.shape === 'label') {
        if (o.pin) env.callouts.push({ pin: o.pin, text: o.text, color: o.color, active: !!o.pill, minor: !!o.minor, a });
        else env.labels.push(VL.labels3d.plain(ctx, o.at || [0, 0, 0], o.text, o.color, o.size, a, env.proj, o.pill));
      }
    }
    return { hint, collect, drawShadows };
  }

  // kept for older callers: a CSS colour from a colour, a brightness and an opacity
  const shade = (hex, k, a = 1) => css(scale(L.rgb(hex), k), a);
  VL.scene3d = { sceneFit: G.sceneFit, shade, painter };
})();
