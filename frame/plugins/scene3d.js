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
//     { id, shape: 'cylinder', from: [x, y, z], to: [x, y, z], r }    (a rod between two points)
//     { id, shape: 'ellipsoid', at, size: [rx, ry, rz], tilt?: [ax, ay, az] } (an egg / leaf / blob)
//     { id, shape: 'tube',   path: [[x, y, z], ...], color, w? (thickness in scene units) | sw? (px) }
//     { id, shape: 'model',  model: name, active?: part id(s), labels?: { part: text }, at?, scale? }
//          (a ready-made model from frame/models/, see frame/model-kit.js; Dec 13)
//   ] }
// Directions: x to the right, y up, z toward the viewer. Drawing is done on a plain
// canvas (no 3D library), back to front. Level 1 ("still") pictures don't sway and their
// flows stand still; level 4 pictures can be zoomed and change instantly with a slider.
// Whatever the AI wrote first goes through VL.fix3d (scene-fix.js), which turns other
// spellings into this shape; a scene with nothing drawable fails instead of staying blank.
// Any object may say what it is made of (mat: plastic, matte, glossy, metal, glass, soft, glow,
// frame/scene3d-light.js) and `pulse` (it glows gently: the part being read). The scene may say
// ground: false (floating things: no floor, no shadows).
// Round 18 (Dec 13, Omer: "as beautiful as possible"; "the text hides the picture"): a picture
// first arrives with a short entrance (the parts rise into place, the camera glides in); names
// that point at a part stand beside the model (frame/scene3d-labels.js), which is drawn in the
// space left; a slow device drops the costly effects by itself (`lite`).
// The drawing of each object is in frame/scene3d-paint.js, the shapes as numbers in scene3d-geom.js.
(function () {
  const { painter } = VL.scene3d; // frame/scene3d-paint.js
  const G = VL.geom3d; // frame/scene3d-geom.js
  const NUM = ['at', 'size', 'r', 'r2', 'h', 'w', 'zb', 'from', 'to', 'opacity', 'path', 'count', 'speed', 'pin', 'tilt', 'dir'];
  const INTRO_CAM = 1500;

  // the same object, lower down (where an entrance starts)
  function lowered(o, dy) {
    const n = { ...o };
    const down = (p) => (Array.isArray(p) ? [p[0], p[1] - dy, p[2]] : p);
    for (const k of ['at', 'from', 'to', 'pin']) if (n[k]) n[k] = down(n[k]);
    if (n.path) n.path = n.path.map(down);
    return n;
  }

  function mount(el, visual) {
    const canvas = VL.el('canvas', 'vl-canvas');
    el.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const { hint, collect, drawShadows } = painter(ctx);
    const objs = new Map(); // id → { from, target, t0, alphaFrom, alphaTo, dying }
    const cam = { from: null, to: { yaw: -0.55, pitch: 0.32, dist: 10 }, t0: 0, ms: 900 };
    let fit = 4, floor = null;
    let user = { yaw: 0, pitch: 0, last: -1e9 };
    let alive = true;
    let zoomZ = 1;
    let view = null; // how big and where the model is drawn, eased towards what fills the room (frameTo)
    const born = performance.now();
    let lite = false, slow = 0, frames = 0, before = 0;

    let fixNotes = null;
    let drawnLast = 0;
    function setSpec(v, first, instant) {
      if (VL.models) v = VL.models.expand(v); // ready-made models (frame/model-kit.js) → plain shapes
      if (VL.parts3d) v = VL.parts3d.expand(v); // ready-made parts: gear, spring, rotor, spray ... (frame/parts3d.js)
      const fx = VL.fix3d(v, VL.vars || {});
      fixNotes = fx.notes;
      if (!fx.spec.objects.length) {
        if (first) throw new Error('3D picture has nothing to draw (' + (fx.notes.dropped.slice(0, 3).join('; ') || 'no objects') + ')');
        return; // a step that would empty the scene keeps what is there
      }
      v = fx.spec;
      const now = performance.now();
      const intro = first && !instant && !VL.still;
      if (instant) first = true; // straight to the new state, no gliding
      fit = G.sceneFit(v, fit, first);
      floor = G.floorOf(v, fit);
      const target = { ...cam.to, ...(v.camera || {}) };
      cam.from = intro ? { yaw: target.yaw + 0.75, pitch: target.pitch + 0.2, dist: target.dist * 1.3 } : first ? target : camNow(now);
      cam.ms = intro ? INTRO_CAM : 900;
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
          // read how far it has faded in BEFORE the clock restarts (Omer, Dec 19: the model flashed
          // in again from nothing on every sentence because this was read after)
          rec.alphaFrom = alphaOf(rec, now); rec.alphaTo = 1; rec.dying = false;
          rec.from = current(rec, now);
          rec.target = o;
          rec.t0 = now;
        } else if (intro) { // the entrance: each part rises into place a moment after the one before
          objs.set(id, { from: lowered(o, fit * 0.35), target: o, t0: now + Math.min(900, i * 22), alphaFrom: 0, alphaTo: 1, dying: false });
        } else {
          objs.set(id, { from: o, target: o, t0: now, alphaFrom: first ? 1 : 0, alphaTo: 1, dying: false });
        }
      });
      for (const [id, rec] of objs) {
        if (seen.has(id) || rec.dying) continue;
        rec.alphaFrom = alphaOf(rec, now); rec.alphaTo = 0; rec.dying = true;
        rec.from = current(rec, now); rec.target = rec.from; rec.t0 = now;
      }
    }

    const prog = (t0, now, ms) => VL.ease(Math.max(0, Math.min(1, (now - t0) / ms)));
    function current(rec, now) {
      const u = prog(rec.t0, now, 700);
      if (u >= 1) return rec.target;
      const o = { ...rec.target };
      for (const k of NUM) if (k in rec.from && k in rec.target) o[k] = VL.mix(rec.from[k], rec.target[k], u);
      return o;
    }
    const alphaOf = (rec, now) => VL.mix(rec.alphaFrom, rec.alphaTo, prog(rec.t0, now, 500));
    function camNow(now) {
      const u = prog(cam.t0, now, cam.ms);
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

    // The model fills the room left beside the names: the size and centre that make what is on
    // the scene now, as seen from the camera, take up most of that room (Omer, Dec 13: the model
    // was small, with much empty space around it). Never more than twice the plain fit.
    function frameTo(live, toCam, dist, fit, x0, x1, y0, y1) {
      let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
      for (const [o, al] of live) {
        if (al < 0.15) continue;
        for (const [p, extra] of G.reachOf(o)) {
          if (!Array.isArray(p)) continue;
          const [x, y, z] = toCam(p.map((n) => +n || 0));
          const s = dist / Math.max(0.5, dist - z), e = (extra || 0) * 0.8;
          a = Math.min(a, (x - e) * s); b = Math.max(b, (x + e) * s);
          c = Math.min(c, (y - e) * s); d = Math.max(d, (y + e) * s);
        }
      }
      const w = x1 - x0, h = y1 - y0, plain = (Math.max(40, Math.min(w, h)) * 0.46) / fit;
      if (!(b > a) || !(d > c)) return { k: plain, cx: 0, cy: 0 };
      const k = Math.max(plain * 0.8, Math.min(plain * 2, Math.min((w * 0.86) / (b - a), (h * 0.8) / (d - c))));
      return { k, cx: (a + b) / 2, cy: (c + d) / 2 };
    }

    // ---- drawing ----
    function frame(now) {
      if (!alive) return;
      VL.raf(frame);
      const t0 = performance.now();
      const dpr = Math.min(devicePixelRatio || 1, lite ? 1.25 : 2);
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
      const toCam = ([x, y, z]) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
      };

      // what is on the scene now; names pointing at a part are laid out beside the model first
      const live = [];
      const pinned = [];
      for (const [id, rec] of objs) {
        const o = current(rec, now);
        const a = alphaOf(rec, now) * (o.opacity == null ? 1 : o.opacity);
        if (rec.dying && a <= 0.001 && now - rec.t0 > 500) { objs.delete(id); continue; }
        if (a <= 0.001) continue;
        if (o.shape === 'label' && o.pin) pinned.push({ pin: o.pin, text: o.text, color: o.color, active: !!o.pill, minor: !!o.minor, a });
        else live.push([o, a]);
      }
      const room = VL.labels3d.reserve(ctx, pinned, W, H, (p) => toCam(p));
      const x0 = room.left, x1 = W - room.right, y0 = room.top, y1 = H - room.bottom;
      const aim = frameTo(live, toCam, c.dist, fit, x0, x1, y0, y1);
      if (!view) view = aim;
      else for (const key of ['k', 'cx', 'cy']) view[key] += (aim[key] - view[key]) * 0.07;
      const k = view.k * zoomZ;
      const mx = (x0 + x1) / 2 - view.cx * k, my = (y0 + y1) / 2 + view.cy * k;
      const proj = (p) => {
        const [x, y, z] = toCam(p);
        const s = (c.dist / Math.max(0.5, c.dist - z)) * k;
        return { x: mx + x * s, y: my - y * s, z, s };
      };
      const env = {
        now, proj, toCam, fit, lite, floor, list: [], labels: [], callouts: [], shadows: [],
        near: (z) => Math.max(0, Math.min(1, (z / fit + 1) / 2)),
        boost: (o) => (o.pulse && !VL.still ? 1 + 0.08 * Math.sin(now / 330) : 1),
      };
      for (const [o, a] of live) collect(o, a, env);
      env.list.sort((p, q) => p.z - q.z);
      drawnLast = env.list.length + env.labels.length + room.items.length;
      drawShadows(env);
      for (const d of env.list) d.draw();
      for (const d of env.labels) d.draw();
      VL.labels3d.draw(ctx, room, W, H, proj);
      const age = now - born;
      if (VL.texts.rotate && age < 7000 && VL.textMode !== 'none') hint(W, H, Math.min(1, (7000 - age) / 800));

      // a device that can't keep up gets the plain drawing (no gradients, no shadows)
      const took = performance.now() - t0;
      frames++;
      // the browser paints after this function ends, so a long gap between frames counts too (under 45 ms is a phone
      // saving battery; a very long one is a hidden page, so one gap never counts for more than 100)
      const gap = t0 - before;
      before = t0;
      slow = slow * 0.92 + Math.max(took, gap > 45 ? Math.min(gap, 100) : 0) * 0.08;
      if (!lite && frames > 20 && slow > 24) lite = true;
    }

    setSpec(visual, true);
    VL.raf(frame);
    return {
      update: (v, opt) => setSpec(v, false, !!(opt && opt.instant)),
      zoom(z) { zoomZ = z; },
      destroy() { alive = false; },
      // what was drawn, for the report the person can send (js/app/report.js)
      report: () => ({ fix: fixNotes, fit: Math.round(fit * 100) / 100, camera: cam.to, objectsLive: objs.size, drawnLastFrame: drawnLast,
        lite, frameMs: Math.round(slow * 10) / 10, textMode: VL.textMode,
        canvas: [canvas.clientWidth, canvas.clientHeight], ink: VL.inkOf ? VL.inkOf(canvas) : null }),
    };
  }

  VL.register('scene3d', { mount });
})();
