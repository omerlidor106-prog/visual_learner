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
//     { id, shape: 'cylinder', at, r, h, r2? (top radius: 0 = cone), axis? 'x'|'y'|'z', sides?, rot? }
//     { id, shape: 'tube',   path: [[x, y, z], ...], color, sw? }      (a thick line through points)
//     { id, shape: 'model',  model: name, active?: part id(s), labels?: { part: text }, at?, scale? }
//          (a ready-made model from frame/models/, see frame/model-kit.js; Dec 13)
//   ] }
// Directions: x to the right, y up, z toward the viewer. Drawing is done on a plain
// canvas (no 3D library), back to front. Level 1 ("still") pictures don't sway and their
// flows stand still; level 4 pictures can be zoomed and change instantly with a slider.
// Whatever the AI wrote first goes through VL.fix3d (scene-fix.js), which turns other
// spellings into this shape; a scene with nothing drawable fails instead of staying blank.
// The drawing of each object (shapes, light and shade) is in frame/scene3d-paint.js.
(function () {
  const { sceneFit, painter } = VL.scene3d; // frame/scene3d-paint.js
  const NUM = ['at', 'size', 'r', 'r2', 'h', 'zb', 'from', 'to', 'opacity', 'path', 'count', 'speed'];

  function mount(el, visual) {
    const canvas = VL.el('canvas', 'vl-canvas');
    el.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const { hint, collect } = painter(ctx);
    const objs = new Map(); // id → { shown, from, target, t0, alpha, alphaFrom, alphaTo, dying }
    const cam = { from: null, to: { yaw: -0.55, pitch: 0.32, dist: 10 }, t0: 0 };
    let fit = 4;
    let user = { yaw: 0, pitch: 0, last: -1e9 };
    let alive = true;
    let zoomZ = 1;

    let fixNotes = null;
    let drawnLast = 0;
    function setSpec(v, first, instant) {
      if (VL.models) v = VL.models.expand(v); // ready-made models (frame/model-kit.js) → plain shapes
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
      // No panel of its own: the model sits on the app's own background (Omer, Dec 12).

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
