// Picture type "scene3d": a small 3D scene that can be turned by dragging it, and sways
// gently by itself. It is built from simple solids listed in the plan, and anything that
// changes between steps (same id) moves smoothly to its new place, size or look.
//
// visual = { kind: 'scene3d', fit?: radius of the scene, camera?: { yaw, pitch, dist },
//   objects: [
//     { id, shape: 'box',    at: [x, y, z], size: [w, h, d], color, opacity?, label? }
//     { id, shape: 'sphere', at, r, color, text? (a sign inside, like + or −) }
//     { id, shape: 'line' | 'arrow', from: [x, y, z], to: [x, y, z], color, dash?, sw? }
//     { id, shape: 'label',  at, text, color?, size? }
//     { id, shape: 'flow',   path: [[x, y, z], ...], count, r?, color, text?, speed? }
//          (small balls travelling along a path: electrons in a wire, for example)
//   ] }
// Directions: x to the right, y up, z toward the viewer. Drawing is done on a plain
// canvas (no 3D library), back to front. Level 1 ("still") pictures don't sway and their
// flows stand still; level 4 pictures can be zoomed and change instantly with a slider.
// Whatever the AI wrote first goes through VL.fix3d (scene-fix.js), which turns other
// spellings into this shape; a scene with nothing drawable fails instead of staying blank.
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

  const NUM = ['at', 'size', 'r', 'from', 'to', 'opacity', 'path', 'count', 'speed'];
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

  function mount(el, visual) {
    const canvas = VL.el('canvas', 'vl-canvas');
    el.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const objs = new Map(); // id → { shown, from, target, t0, alpha, alphaFrom, alphaTo, dying }
    const cam = { from: null, to: { yaw: -0.55, pitch: 0.32, dist: 10 }, t0: 0 };
    let fit = 4;
    let user = { yaw: 0, pitch: 0, last: -1e9 };
    let alive = true;
    let zoomZ = 1;

    let fixNotes = null;
    let drawnLast = 0;
    function setSpec(v, first, instant) {
      const fx = VL.fix3d(v, VL.vars || {});
      fixNotes = fx.notes;
      if (!fx.spec.objects.length) {
        if (first) throw new Error('3D picture has nothing to draw (' + (fx.notes.dropped.slice(0, 3).join('; ') || 'no objects') + ')');
        return; // a step that would empty the scene keeps what is there
      }
      v = fx.spec;
      const now = performance.now();
      if (instant) first = true; // straight to the new state, no gliding
      fit = sceneFit(v, fit, first);
      const target = { ...cam.to, ...(v.camera || {}) };
      cam.from = first ? target : camNow(now);
      cam.to = target;
      cam.t0 = now;
      const seen = new Set();
      (v.objects || []).forEach((o, i) => {
        const id = o.id != null ? String(o.id) : 'o' + i;
        seen.add(id);
        const rec = objs.get(id);
        if (rec && rec.target.shape === o.shape && instant) {
          rec.from = o; rec.target = o; rec.t0 = now - 1e4;
          rec.alphaFrom = 1; rec.alphaTo = 1; rec.dying = false;
        } else if (rec && rec.target.shape === o.shape) {
          rec.from = current(rec, now);
          rec.target = o;
          rec.t0 = now;
          rec.alphaFrom = alphaOf(rec, now); rec.alphaTo = 1; rec.dying = false;
        } else {
          objs.set(id, { from: o, target: o, t0: now, alphaFrom: first ? 1 : 0, alphaTo: 1, dying: false });
        }
      });
      for (const [id, rec] of objs) {
        if (seen.has(id) || rec.dying) continue;
        rec.from = current(rec, now); rec.target = rec.from; rec.t0 = now;
        rec.alphaFrom = alphaOf(rec, now); rec.alphaTo = 0; rec.dying = true;
      }
    }

    const prog = (t0, now, ms) => VL.ease(Math.min(1, (now - t0) / ms));
    function current(rec, now) {
      const u = prog(rec.t0, now, 700);
      const o = { ...rec.target };
      for (const k of NUM) if (k in rec.from && k in rec.target) o[k] = VL.mix(rec.from[k], rec.target[k], u);
      return o;
    }
    const alphaOf = (rec, now) => VL.mix(rec.alphaFrom, rec.alphaTo, prog(rec.t0, now, 500));
    function camNow(now) {
      const u = prog(cam.t0, now, 900);
      return { yaw: VL.mix(cam.from.yaw, cam.to.yaw, u), pitch: VL.mix(cam.from.pitch, cam.to.pitch, u), dist: VL.mix(cam.from.dist, cam.to.dist, u) };
    }

    // ---- turning by hand ----
    let drag = null;
    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      user.yaw += (e.clientX - drag.x) * 0.01;
      user.pitch = Math.max(-1, Math.min(1, user.pitch + (e.clientY - drag.y) * 0.008));
      user.last = performance.now();
      drag = { x: e.clientX, y: e.clientY };
    });
    const stopDrag = () => { drag = null; };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);

    // ---- drawing ----
    function frame(now) {
      if (!alive) return;
      VL.raf(frame);
      const dpr = devicePixelRatio || 1;
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // A plain panel in the picture's own light/dark colour, so the model always stands out,
      // even where the page around it is drawn in the other theme (Dec 12).
      ctx.fillStyle = VL.color('paper');
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(0, 0, W, H, 12); else ctx.rect(0, 0, W, H);
      ctx.fill();

      const c = camNow(now);
      const idle = now - user.last > 5000 && !drag;
      const sway = idle && !VL.still ? 0.22 * Math.sin(now / 3200) : 0;
      const yaw = c.yaw + user.yaw + sway;
      const pitch = Math.max(-1.3, Math.min(1.3, c.pitch + user.pitch));
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const k = ((Math.min(W, H) * 0.46) / fit) * zoomZ;
      const toCam = ([x, y, z]) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
      };
      const proj = (p) => {
        const [x, y, z] = toCam(p);
        const s = (c.dist / Math.max(0.5, c.dist - z)) * k;
        return { x: W / 2 + x * s, y: H / 2 - y * s, z, s };
      };

      const list = [];
      const labels = [];
      for (const [id, rec] of objs) {
        const o = current(rec, now);
        const a = alphaOf(rec, now) * (o.opacity == null ? 1 : o.opacity);
        if (rec.dying && a <= 0.001 && now - rec.t0 > 500) { objs.delete(id); continue; }
        if (a <= 0.001) continue;
        collect(o, a, now, proj, toCam, list, labels);
      }
      list.sort((p, q) => p.z - q.z);
      drawnLast = list.length + labels.length;
      for (const d of list) d.draw();
      for (const d of labels) d.draw();
      if (VL.texts.rotate && idle) hint(W, H);
    }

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

    setSpec(visual, true);
    VL.raf(frame);
    return {
      update: (v, opt) => setSpec(v, false, !!(opt && opt.instant)),
      zoom(z) { zoomZ = z; },
      destroy() { alive = false; },
      // what was drawn, for the report the person can send (js/app/report.js)
      report: () => ({ fix: fixNotes, fit: Math.round(fit * 100) / 100, camera: cam.to, objectsLive: objs.size, drawnLastFrame: drawnLast,
        canvas: [canvas.clientWidth, canvas.clientHeight], ink: VL.inkOf ? VL.inkOf(canvas) : null }),
    };
  }

  VL.register('scene3d', { mount });
})();
