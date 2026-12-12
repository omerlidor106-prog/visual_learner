// Drawing a 3D scene's objects for the "scene3d" picture type (frame/plugins/scene3d.js):
// how far the scene reaches (sceneFit), colours with light and shade, and turning one object
// (box, sphere, line/arrow, label, flow) into flat shapes sorted back to front on a plain
// canvas. Split out of scene3d.js on Dec 12 (Omer's yes) with no change in what is drawn;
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

  // One painter per canvas: collect() adds an object's parts to the list to sort and draw.
  function painter(ctx) {
    function hint(W, H) {
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = VL.color('mute');
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillText(VL.texts.rotate, W - 10, H - 10);
    }

    function collect(o, a, now, proj, toCam, list, labels) {
      const col = VL.color(o.color);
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
          list.push({ z: zf, draw: () => {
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
        list.push({ z: p.z, draw: () => ball(p, (o.r || 0.2) * p.s, col, o.text, a) });
      } else if (o.shape === 'line' || o.shape === 'arrow') {
        const p = proj(o.from), q = proj(o.to);
        list.push({ z: (p.z + q.z) / 2, draw: () => {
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
        labels.push(labelAt(o.at || [0, 0, 0], o.text, o.color, o.size, a, proj));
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

    function ball(p, r, col, text, a) {
      const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r);
      g.addColorStop(0, shade(col, 1.45, a));
      g.addColorStop(1, shade(col, 0.85, a));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, r), 0, Math.PI * 2); ctx.fill();
      if (text && r > 6) {
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.font = `800 ${Math.round(r * 1.3)}px system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
        ctx.fillText(text, p.x, p.y + r * 0.06);
      }
    }

    function labelAt(at, text, color, size, a, proj) {
      const p = proj(at);
      return { z: p.z, draw: () => {
        ctx.font = `700 ${size || 15}px system-ui, "Noto Sans Hebrew", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.direction = VL.isHeb(text) ? 'rtl' : 'ltr';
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
