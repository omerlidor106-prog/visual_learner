// Draws the pictures: finds the matching picture type (plugin) and draws it in `root`. The
// same scene moving to its next step is updated in place (smooth); a new scene fades in over
// the old one. If a picture breaks, it reports "failed" and shows an empty space instead of
// failing loudly. Used in two places: inside the sealed-off frame (frame.js), and, where a
// sealed-off frame can't start (inside the Claude copy), straight in the app's page
// (js/visual/inpage.js). It only ever hears about pictures through receive(m).
//
// Picture levels: level 1 pictures stand still (no movement at all). Level 4 pictures
// ("a model to play with") may list sliders (visual.controls); numbers in the picture
// written as "=expression" follow the sliders, and such pictures can be zoomed (buttons,
// mouse wheel, two fingers). A picture can also ask for zoom alone with zoom: true.
(function () {
  /**
   * @param {HTMLElement} root  where pictures are drawn
   * @param {(m: object) => void} post  sends "shown" / "failed" back to the app
   * @param {{ schemeEl?: HTMLElement }} [opts]  the element whose colour scheme follows light/dark
   * @returns {{ receive: (m: object) => void, fail: (err: any) => void }}
   */
  VL.host = function (root, post, opts) {
    const schemeEl = (opts && opts.schemeEl) || document.documentElement;
    VL.schemeEl = schemeEl; // VL.dark() reads the text colour the page really uses here
    let cur = null; // { scene, kind, el, inst, key, raw, vars, zoom }
    const MAXZ = 6;

    function failed(key, err) {
      post({ type: 'failed', key, message: String((err && err.message) || err) });
      if (cur) { try { cur.inst && cur.inst.destroy && cur.inst.destroy(); } catch (e) { /* already broken */ } cur.el.remove(); }
      cur = null;
      root.textContent = '';
      root.appendChild(VL.el('div', 'broken', '·'));
    }

    function clear() {
      if (cur) { try { cur.inst.destroy && cur.inst.destroy(); } catch (e) { /* ignore */ } }
      cur = null;
      root.textContent = '';
      root.classList.remove('zoomable');
    }

    // ---- sliders (level 4) ----
    const okControl = (c) => c && /^[A-Za-z_][A-Za-z_0-9]*$/.test(String(c.id)) && Number.isFinite(+c.min) && Number.isFinite(+c.max) && +c.max > +c.min;
    const controlsOf = (raw) => (Array.isArray(raw.controls) ? raw.controls.filter(okControl).slice(0, 4) : []);
    const strip = (raw) => { const o = { ...raw }; delete o.controls; delete o.zoom; return o; };
    const resolved = (raw, vars) => (controlsOf(raw).length ? VL.resolve(strip(raw), vars) : raw);

    function drawControls(list) {
      const old = root.querySelector('.vl-controls');
      if (old) old.remove();
      root.style.setProperty('--ctl-h', '0px');
      if (!list.length) return;
      const box = VL.el('div', 'vl-controls');
      for (const c of list) {
        const row = VL.el('label', 'vl-ctl');
        const name = VL.el('span', 'name', c.label || c.id);
        const out = VL.el('output', 'val');
        const step = +c.step > 0 ? +c.step : (+c.max - +c.min) / 100;
        const input = document.createElement('input');
        input.type = 'range'; input.min = c.min; input.max = c.max; input.step = step;
        input.value = cur.vars[c.id];
        const dec = Math.max(0, Math.min(3, -Math.floor(Math.log10(step) + 1e-9)));
        const label = () => { out.textContent = (+cur.vars[c.id]).toFixed(dec) + (c.unit ? ' ' + c.unit : ''); };
        label();
        input.addEventListener('input', () => {
          cur.vars[c.id] = +input.value;
          label();
          try { cur.inst.update && cur.inst.update(resolved(cur.raw, cur.vars), { instant: true }); }
          catch (err) { failed(cur.key, err); }
        });
        row.append(name, input, out);
        box.appendChild(row);
      }
      root.appendChild(box);
      root.style.setProperty('--ctl-h', (box.offsetHeight + 16) + 'px'); // the picture sits above the sliders
    }

    // ---- zoom ----
    function setZoom(z) {
      if (!cur) return;
      cur.zoom = Math.max(1, Math.min(MAXZ, z));
      if (cur.inst.zoom) cur.inst.zoom(cur.zoom);
      else cur.el.style.transform = cur.zoom === 1 ? '' : `scale(${cur.zoom})`;
    }
    function drawZoom(on) {
      const old = root.querySelector('.vl-zoom');
      if (old) old.remove();
      root.classList.toggle('zoomable', on);
      if (!on) return;
      const box = VL.el('div', 'vl-zoom');
      const btn = (txt, label, f) => {
        const b = VL.el('button', '', txt);
        b.type = 'button';
        b.setAttribute('aria-label', label || txt);
        b.title = label || txt;
        b.addEventListener('click', f);
        box.appendChild(b);
      };
      btn('+', VL.texts.zoomIn, () => setZoom(cur.zoom * 1.4));
      btn('−', VL.texts.zoomOut, () => setZoom(cur.zoom / 1.4));
      btn('1:1', VL.texts.zoomReset, () => setZoom(1));
      root.appendChild(box);
    }
    root.addEventListener('wheel', (e) => {
      if (!cur || !root.classList.contains('zoomable')) return;
      e.preventDefault();
      setZoom(cur.zoom * Math.exp(-e.deltaY * 0.0015));
    }, { passive: false });
    let pinch = null;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    root.addEventListener('touchstart', (e) => {
      if (cur && root.classList.contains('zoomable') && e.touches.length === 2) pinch = { d: dist(e.touches), z: cur.zoom };
    }, { passive: true });
    root.addEventListener('touchmove', (e) => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      setZoom(pinch.z * (dist(e.touches) / pinch.d));
    }, { passive: false });
    root.addEventListener('touchend', () => { pinch = null; });

    function show(m) {
      const raw = m.visual || {};
      VL.still = m.level === 1;
      root.classList.toggle('still', VL.still);
      const plugin = VL.plugins[raw.kind];
      const v = raw;
      if (!plugin) { failed(m.key, 'unknown picture type: ' + v.kind); return; }
      try {
        // Slider values: the ones set so far in this scene stay; new sliders start at their value.
        const list = controlsOf(raw);
        const same = cur && cur.scene === m.scene && cur.kind === v.kind;
        const vars = {};
        for (const c of list) vars[c.id] = same && c.id in cur.vars ? cur.vars[c.id] : (Number.isFinite(+c.value) ? +c.value : +c.min);
        const pic = resolved(raw, vars);
        if (same && cur.inst && cur.inst.update) {
          cur.key = m.key;
          cur.raw = raw;
          cur.vars = vars;
          cur.inst.update(pic);
        } else {
          const broken = root.querySelector('.broken');
          if (broken) broken.remove();
          const el = VL.el('div', 'visual entering');
          root.appendChild(el);
          const inst = plugin.mount(el, pic) || {};
          const old = cur;
          cur = { scene: m.scene, kind: v.kind, el, inst, key: m.key, raw, vars, zoom: 1 };
          VL.raf(() => VL.raf(() => el.classList.remove('entering')));
          setTimeout(() => el.classList.remove('entering'), 300); // never stays see-through
          if (old) {
            old.el.classList.add('leaving');
            setTimeout(() => { try { old.inst.destroy && old.inst.destroy(); } catch (e) { /* ignore */ } old.el.remove(); }, 450);
          }
        }
        drawControls(list);
        drawZoom(list.length > 0 || raw.zoom === true);
        post({ type: 'shown', key: m.key, kind: v.kind, controls: list.length });
      } catch (err) {
        failed(m.key, err);
      }
    }

    function receive(m) {
      if (!m || typeof m !== 'object') return;
      if (m.type === 'show') show(m);
      else if (m.type === 'clear') clear();
      else if (m.type === 'texts') VL.texts = m.texts || {};
      else if (m.type === 'theme') {
        VL.theme = m.theme === 'light' || m.theme === 'dark' ? m.theme : 'auto';
        schemeEl.style.colorScheme = VL.theme === 'auto' ? 'light dark' : VL.theme;
        VL.darkAgain();
        dispatchEvent(new Event('vl-theme'));
      }
    }
    // A picture that breaks later (while moving) is reported through fail().
    const fail = (err) => { if (cur) failed(cur.key, err); };

    /** What is on screen right now, for the troubleshooting log: sizes and see-through-ness. */
    function inspect() {
      const size = (n) => { if (!n) return null; const r = n.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), x: r.left, y: r.top }; };
      const rootBox = size(root);
      if (!cur) return { root: rootBox, picture: null };
      const draw = cur.el.querySelector('svg, canvas, .vl-cards, .vl-formula');
      const cs = getComputedStyle(cur.el);
      return {
        key: cur.key, kind: cur.kind, root: rootBox, picture: size(cur.el), drawing: draw ? size(draw) : null,
        drawingTag: draw ? draw.tagName.toLowerCase() : 'none', opacity: cs.opacity, visibility: cs.visibility,
        entering: cur.el.classList.contains('entering'), frames: VL.frames,
      };
    }
    /** Make the current picture fully visible (used if a check finds it see-through). */
    function reveal() {
      if (!cur) return;
      cur.el.classList.remove('entering', 'leaving');
      for (const n of cur.el.querySelectorAll('.new')) n.classList.remove('new');
    }
    return { receive, fail, inspect, reveal };
  };
})();
