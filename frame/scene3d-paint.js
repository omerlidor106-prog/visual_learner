// Drawing a 3D scene's objects for the "scene3d" picture type (frame/plugins/scene3d.js):
// how far the scene reaches (sceneFit), colours with light and shade, and turning one object
// (box, cylinder, sphere, line/arrow, tube, label, flow) into flat shapes sorted back to front
// on a plain canvas. Cylinders (and cones and pyramids: r2 = 0, few sides) and tubes (a thick
// line through many points: orbits, helices, wires) were added on Dec 13 for the ready-made
// models (frame/model-kit.js); `zb` nudges an object in the back-to-front order (nested layers)
// and `glow` puts a soft halo round a sphere. Split out of scene3d.js on Dec 12 (Omer's yes) with no change in what is drawn;
// scene3d.js keeps the motion between steps, the camera, turning by hand and the frame loop.
(function () {
  // How far the scene reaches from the centre. The AI's own `fit` is used unless the objects
  // reach past it (they would be cut off) or it is far too big (they would be tiny).
  function sceneFit(v, old, first) {
    let far = 0;
    const add = (p, extra) => {
      if (!Array.isArray(p)) return;
      const d = Math.hypot(+p[0] || 0, +p[1] || 0, +p[2] || 0) + (extra || 0);
      if (Number.isFinite(d)) far = Math.max(far, d);
    };
    for (const o of v.objects || []) {
      if (!o) continue;
      if (o.shape === 'box') add(o.at, Math.hypot(...(Array.isArray(o.size) ? o.size : [1, 1, 1]).map((n) => (+n || 0) / 2)));
      else if (o.shape === 'cylinder') add(o.at, Math.hypot(Math.max(+o.r || 0.5, +o.r2 || 0), (+o.h || 1) / 2));
      else if (o.shape === 'tube') for (const p of o.path || []) add(p);
      else if (o.shape === 'sphere') add(o.at, +o.r || 0.2);
      else if (o.shape === 'line' || o.shape === 'arrow') { add(o.from); add(o.to); }
      else if (o.shape === 'flow') for (const p of o.path || []) add(p);
      else add(o.at, 0.3);
    }
    const asked = +v.fit > 0 ? +v.fit : 0;
    if (!far) return asked || old;
    if (!asked && !first && old >= far && old <= far * 3) return old; // no jump between steps
    if (!asked || asked < far || asked > far * 3) return far * 1.12;
    return asked;
  }

  const FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]];

  const rgb = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return [128, 128, 128];
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  };
  const shade = (hex, k, a = 1) => {
    const [r, g, b] = rgb(hex);
    const f = (c) => Math.max(0, Math.min(255, Math.round(c * k)));
    return `rgba(${f(r)},${f(g)},${f(b)},${a})`;
  };

  // The corners of a cylinder (or cone / pyramid) as faces: `sides` around, along `axis`.
  function cylFaces(o) {
    const [x, y, z] = o.at || [0, 0, 0];
    const r = o.r == null ? 0.5 : +o.r, r2 = o.r2 == null ? r : +o.r2, h = (o.h == null ? 1 : +o.h) / 2;
    const n = Math.max(3, Math.min(48, Math.round(o.sides || 22)));
    const rot = +o.rot || 0;
    const put = (a, b, c) => (o.axis === 'x' ? [x + c, y + a, z + b] : o.axis === 'z' ? [x + a, y + b, z + c] : [x + a, y + c, z + b]);
    const ring = (rr, hh) => Array.from({ length: n }, (_, i) => { const t = rot + (i / n) * Math.PI * 2; return put(rr * Math.cos(t), rr * Math.sin(t), hh); });
    const lo = ring(r, -h), hi = ring(r2, h);
    const faces = [];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; faces.push(r2 > 0.001 ? [lo[i], lo[j], hi[j], hi[i]] : [lo[i], lo[j], hi[0]]); }
    if (r > 0.001) faces.push(lo.slice().reverse());
    if (r2 > 0.001) faces.push(hi);
    return { faces, centre: [x, y, z], smooth: n > 8 };
  }

  // One painter per canvas: collect() adds an object's parts to the list to sort and draw.
  function painter(ctx) {
    function hint(W, H) {
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = VL.color('mute');
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillText(VL.texts.rotate, W - 10, H - 10);
    }

    // Flat faces of a solid, lit by their direction; the back ones are skipped when solid.
    function solid(faces, centre, col, a, zb, smooth, list) {
      const cc = toCamOf(centre);
      for (const f of faces) {
        const C = f.map(toCamOf), S = f.map(projOf);
        const fc = C.reduce((s, p) => [s[0] + p[0] / C.length, s[1] + p[1] / C.length, s[2] + p[2] / C.length], [0, 0, 0]);
        const u = C[1].map((v, j) => v - C[0][j]), w = C[C.length - 1].map((v, j) => v - C[0][j]);
        let nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
        const ln = Math.hypot(...nn) || 1;
        nn = nn.map((q) => q / ln);
        if ((fc[0] - cc[0]) * nn[0] + (fc[1] - cc[1]) * nn[1] + (fc[2] - cc[2]) * nn[2] < 0) nn = nn.map((q) => -q);
        if (a > 0.95 && nn[2] < -0.02) continue;
        const light = 0.58 + 0.42 * Math.max(0, nn[0] * 0.3 + nn[1] * 0.55 + nn[2] * 0.78);
        list.push({ z: fc[2] + zb, draw: () => {
          ctx.beginPath();
          S.forEach((p, q) => (q ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          ctx.closePath();
          ctx.fillStyle = shade(col, light, a);
          ctx.fill();
          ctx.strokeStyle = smooth ? shade(col, light, a) : shade(col, 0.7, Math.min(1, a + 0.2));
          ctx.lineWidth = smooth ? 0.8 : 1;
          ctx.stroke();
        } });
      }
    }
    let toCamOf = null, projOf = null;

    function collect(o, a, now, proj, toCam, list, labels) {
      const col = VL.color(o.color);
      toCamOf = toCam; projOf = proj;
      const zb = +o.zb || 0;
      if (o.shape === 'cylinder') {
        const c = cylFaces(o);
        solid(c.faces, c.centre, col, a, zb, c.smooth, list);
        if (o.label) labels.push(labelAt([c.centre[0], c.centre[1] + Math.max(+o.h || 1, 0) / 2 + 0.35, c.centre[2]], o.label, o.labelColor || o.color, o.labelSize, a, proj));
        return;
      }
      if (o.shape === 'tube') {
        const path = o.path || [];
        const P = path.map(proj);
        for (let i = 1; i < P.length; i++) {
          const p = P[i - 1], q = P[i];
          list.push({ z: (p.z + q.z) / 2 + zb, draw: () => {
            ctx.strokeStyle = shade(col, 0.82 + 0.25 * Math.max(0, Math.min(1, (p.z + q.z) / 6 + 0.5)), a);
            ctx.lineWidth = o.sw || 3;
            ctx.lineCap = 'round';
            ctx.setLineDash(o.dash ? [6, 6] : []);
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            ctx.setLineDash([]);
          } });
        }
        return;
      }
      if (o.shape === 'box') {
        const [x, y, z] = o.at || [0, 0, 0];
        const [w, h, d] = (o.size || [1, 1, 1]).map((n) => n / 2);
        const P = [[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d], [-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]].map(([i, j, l]) => [x + i, y + j, z + l]);
        const S = P.map(proj);
        const C = P.map(toCam);
        for (const f of FACES) {
          const zf = f.reduce((s, i) => s + C[i][2], 0) / 4;
          // Face normal (in view space) for simple light-and-shade.
          const [a0, a1, a3] = [C[f[0]], C[f[1]], C[f[3]]];
          const u = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]], v = [a3[0] - a0[0], a3[1] - a0[1], a3[2] - a0[2]];
          let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          const ln = Math.hypot(...n) || 1;
          n = n.map((q) => q / ln);
          const cx = (C[0][0] + C[6][0]) / 2, cyy = (C[0][1] + C[6][1]) / 2, cz = (C[0][2] + C[6][2]) / 2;
          const fc = f.reduce((s, i) => [s[0] + C[i][0] / 4, s[1] + C[i][1] / 4, s[2] + C[i][2] / 4], [0, 0, 0]);
          if ((fc[0] - cx) * n[0] + (fc[1] - cyy) * n[1] + (fc[2] - cz) * n[2] < 0) n = n.map((q) => -q);
          if (a > 0.95 && n[2] < -0.02) continue; // solid box: its back faces are hidden
          const light = 0.62 + 0.38 * Math.max(0, n[0] * 0.3 + n[1] * 0.55 + n[2] * 0.78);
          list.push({ z: zf + zb, draw: () => {
            ctx.beginPath();
            f.forEach((i, q) => (q ? ctx.lineTo(S[i].x, S[i].y) : ctx.moveTo(S[i].x, S[i].y)));
            ctx.closePath();
            ctx.fillStyle = shade(col, light, a);
            ctx.fill();
            ctx.strokeStyle = shade(col, 0.7, Math.min(1, a + 0.2));
            ctx.lineWidth = 1;
            ctx.stroke();
          } });
        }
        if (o.label) labels.push(labelAt([x, y + h + 0.35, z], o.label, o.labelColor || o.color, o.labelSize, a, proj));
      } else if (o.shape === 'sphere') {
        const p = proj(o.at || [0, 0, 0]);
        list.push({ z: p.z + zb, draw: () => {
          if (o.glow) halo(p, (o.r || 0.2) * p.s, col, a, now);
          ball(p, (o.r || 0.2) * p.s, col, o.text, a);
        } });
      } else if (o.shape === 'line' || o.shape === 'arrow') {
        const p = proj(o.from), q = proj(o.to);
        list.push({ z: (p.z + q.z) / 2 + zb, draw: () => {
          ctx.strokeStyle = shade(col, 1, a);
          ctx.fillStyle = shade(col, 1, a);
          ctx.lineWidth = o.sw || 2.2;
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
      } else if (o.shape === 'label') {
        labels.push(labelAt(o.at || [0, 0, 0], o.text, o.color, o.size, a, proj, o.pill));
      } else if (o.shape === 'flow') {
        const path = o.path || [];
        if (path.length < 2) return;
        const segs = [];
        let total = 0;
        for (let i = 1; i < path.length; i++) { const L = Math.hypot(...path[i].map((v, j) => v - path[i - 1][j])); segs.push(L); total += L; }
        const n = Math.round(o.count || 6);
        const speed = o.speed == null ? 0.12 : o.speed;
        for (let i = 0; i < n; i++) {
          let d = (((VL.still ? 0 : (now / 1000) * speed) + i / n) % 1) * total;
          let si = 0;
          while (si < segs.length - 1 && d > segs[si]) { d -= segs[si]; si++; }
          const u = segs[si] ? d / segs[si] : 0;
          const pt = path[si].map((v, j) => v + (path[si + 1][j] - v) * u);
          const p = proj(pt);
          list.push({ z: p.z, draw: () => ball(p, (o.r || 0.12) * p.s, col, o.text, a) });
        }
      }
    }

    // A soft halo that breathes slowly (the part being read, a sun).
    function halo(p, r, col, a, now) {
      const k = 1.55 + (VL.still ? 0 : 0.12 * Math.sin(now / 420));
      const g = ctx.createRadialGradient(p.x, p.y, r * 0.8, p.x, p.y, r * k);
      g.addColorStop(0, shade(col, 1.3, 0.45 * a));
      g.addColorStop(1, shade(col, 1.3, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, Math.PI * 2); ctx.fill();
    }

    function ball(p, r, col, text, a) {
      const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, r * 0.05, p.x, p.y, r);
      g.addColorStop(0, shade(col, 1.6, a));
      g.addColorStop(0.45, shade(col, 1.08, a));
      g.addColorStop(1, shade(col, 0.72, a));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, r), 0, Math.PI * 2); ctx.fill();
      if (r > 5) { // a thin rim so a ball reads on any background
        ctx.strokeStyle = shade(col, 0.6, 0.5 * a);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (text && r > 6) {
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.font = `800 ${Math.round(r * 1.3)}px system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
        ctx.fillText(text, p.x, p.y + r * 0.06);
      }
    }

    // A label; `pill` puts it on a rounded coloured badge (the part being read in a model).
    function labelAt(at, text, color, size, a, proj, pill) {
      const p = proj(at);
      return { z: p.z, draw: () => {
        const fs = Math.round(size || 15);
        ctx.font = `700 ${fs}px system-ui, "Noto Sans Hebrew", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.direction = VL.isHeb(text) ? 'rtl' : 'ltr';
        if (pill) {
          const w = ctx.measureText(text).width + fs * 1.1, h = fs * 1.75;
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,' + 0.28 * a + ')'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
          ctx.fillStyle = shade(VL.color(color || 'acc'), 1, 0.95 * a);
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(p.x - w / 2, p.y - h / 2, w, h, h / 2); else ctx.rect(p.x - w / 2, p.y - h / 2, w, h);
          ctx.fill();
          ctx.restore();
          ctx.fillStyle = `rgba(255,255,255,${a})`;
          ctx.fillText(text, p.x, p.y + 1);
          return;
        }
        ctx.lineWidth = 4; ctx.lineJoin = 'round';
        ctx.strokeStyle = shade(VL.color('paper'), 1, 0.85 * a);
        ctx.strokeText(text, p.x, p.y);
        ctx.fillStyle = shade(VL.color(color || 'ink'), 1, a);
        ctx.fillText(text, p.x, p.y);
      } };
    }
    return { hint, collect };
  }

  VL.scene3d = { sceneFit, shade, painter };
})();
