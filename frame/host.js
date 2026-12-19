// Draws the pictures: finds the matching picture type (plugin) and draws it in `root`. The
// same scene moving to its next step is updated in place (smooth); a new scene fades in over
// the old one. If a picture breaks, it reports "failed" and shows an empty space instead of
// failing loudly. Used inside the sealed-off frame (frame.js); it only ever hears about
// pictures through receive(m).
//
// Picture levels: level 1 pictures stand still (no movement at all). Level 4 pictures
// ("a model to play with") may list sliders (visual.controls); numbers in the picture
// written as "=expression" follow the sliders, and such pictures can be zoomed (buttons,
// mouse wheel, two fingers). A picture can also ask for zoom alone with zoom: true.
//
// How much text a picture shows (Omer, Dec 13: "the text often hides the picture, maybe because
// of the small screen"): VL.textMode is "full" (names and explanations), "names" (names only; an
// explanation shows on the card being read, or on a card he taps) or "none" (Omer, Dec 19: the labels
// that name parts of the picture go, the board's own text such as formulas and card names stays).
// The app's setting picText may also be "auto": names only when the picture is small. A round
// "Aa" button in the picture's corner moves between the three, and the app keeps the choice.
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

    // ---- how much text: full / names / none ----
    let asked = 'auto';
    const MODES = ['full', 'names', 'none'];
    const small = () => (root.clientWidth || 999) < 520 || (root.clientHeight || 999) < 340;
    let tmBtn = null;
    function applyText() {
      const m = MODES.includes(asked) ? asked : small() ? 'names' : 'full';
      const changed = m !== VL.textMode;
      VL.textMode = m;
      for (const x of MODES) root.classList.toggle('tm-' + x, x === m);
      if (tmBtn) {
        tmBtn.dataset.mode = m;
        const label = (VL.texts && VL.texts['text_' + m]) || m;
        tmBtn.title = label;
        tmBtn.setAttribute('aria-label', label);
      }
      if (changed) dispatchEvent(new Event('vl-textmode'));
    }
    function textButton() {
      tmBtn = VL.el('button', 'vl-textmode', 'Aa');
      tmBtn.type = 'button';
      tmBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        asked = MODES[(MODES.indexOf(VL.textMode) + 1) % MODES.length];
        applyText();
        post({ type: 'textMode', mode: asked });
      });
      root.appendChild(tmBtn);
      applyText();
    }
    addEventListener('resize', () => { if (asked === 'auto') applyText(); });
    // names only: a tap on a card shows its explanation (and a second tap hides it again)
    root.addEventListener('click', (e) => {
      if (VL.textMode === 'full' || !e.target || !e.target.closest) return;
      const card = e.target.closest('.vl-node, .side, .ev');
      if (card) card.classList.toggle('open');
    });

    function failed(key, err) {
      post({ type: 'failed', key, message: String((err && err.message) || err) });
      if (cur) { try { cur.inst && cur.inst.destroy && cur.inst.destroy(); } catch (e) { /* already broken */ } cur.el.remove(); }
      cur = null;
      root.textContent = '';
      root.appendChild(VL.el('div', 'broken', '·'));
      textButton();
    }

    function clear() {
      if (cur) { try { cur.inst.destroy && cur.inst.destroy(); } catch (e) { /* ignore */ } }
      cur = null;
      root.textContent = '';
      root.classList.remove('zoomable');
      textButton();
    }

    // ---- sliders (level 4) ----
    const okControl = (c) => c && /^[A-Za-z_][A-Za-z_0-9]*$/.test(String(c.id)) && Number.isFinite(+c.min) && Number.isFinite(+c.max) && +c.max > +c.min;
    // A slider that nothing in the picture uses is left out (Omer, Dec 19: moving it changed nothing).
    // Used = its id appears in a "=..." value, a "{...}" in a text, or a curve's formula.
    const FORMULA_KEYS = new Set(['f', 'fx', 'y', 'expr', 'formula_js']);
    function usedNames(raw) {
      const out = [];
      const walk = (x, key) => {
        if (typeof x === 'string') {
          if (x[0] === '=' || FORMULA_KEYS.has(key) || /^[\w.()*\/+\-^ ]*[*\/+\-^][\w.()*\/+\-^ ]*$/.test(x)) out.push(x);
          const br = x.match(/\{[^{}]*\}|(?:^|\s)=\S+/g);
          if (br) out.push(...br);
        } else if (Array.isArray(x)) x.forEach((y) => walk(y, key));
        else if (x && typeof x === 'object') for (const k in x) if (k !== 'controls') walk(x[k], k);
      };
      walk(raw, '');
      return out.join(' ');
    }
    const used = (id, text) => new RegExp('(^|[^A-Za-z_0-9])' + id + '($|[^A-Za-z_0-9])').test(text);
    const controlsOf = (raw) => {
      if (!Array.isArray(raw.controls)) return [];
      const text = usedNames(raw);
      return raw.controls.filter((c) => okControl(c) && used(c.id, text)).slice(0, 4);
    };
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
        const name = VL.el('span', 'name', String(c.label || c.id).replace(/\$/g, ''));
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
          VL.vars = cur.vars;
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
        // Nothing changes from the last sentence (Omer, Dec 19: the picture "jumped onto the screen
        // again" on every sentence): leave it exactly as it is, sliders and all.
        const sig = m.level + '|' + JSON.stringify(raw);
        if (cur && cur.kind === v.kind && cur.sig === sig && !root.querySelector('.broken')) {
          cur.key = m.key;
          cur.scene = m.scene;
          post({ type: 'shown', key: m.key, kind: v.kind, controls: list.length });
          return;
        }
        const same = cur && cur.scene === m.scene && cur.kind === v.kind;
        const vars = {};
        for (const c of list) vars[c.id] = same && c.id in cur.vars ? cur.vars[c.id] : (Number.isFinite(+c.value) ? +c.value : +c.min);
        const pic = resolved(raw, vars);
        VL.vars = vars; // for numbers the AI wrote as formulas without "=" (scene-fix.js)
        if (same && cur.inst && cur.inst.update) {
          cur.key = m.key;
          cur.raw = raw;
          cur.vars = vars;
          cur.sig = sig;
          cur.inst.update(pic);
        } else {
          const broken = root.querySelector('.broken');
          if (broken) broken.remove();
          const el = VL.el('div', 'visual entering');
          root.appendChild(el);
          const inst = plugin.mount(el, pic) || {};
          const old = cur;
          cur = { scene: m.scene, kind: v.kind, el, inst, key: m.key, raw, vars, sig, zoom: 1 };
          VL.raf(() => VL.raf(() => el.classList.remove('entering')));
          setTimeout(() => el.classList.remove('entering'), 300); // never stays see-through
          if (old) {
            old.el.classList.add('leaving');
            setTimeout(() => { try { old.inst.destroy && old.inst.destroy(); } catch (e) { /* ignore */ } old.el.remove(); }, 450);
          }
        }
        const ctlSig = JSON.stringify(list);
        if (!same || cur.ctlSig !== ctlSig) { drawControls(list); cur.ctlSig = ctlSig; }
        drawZoom(list.length > 0 || raw.zoom === true);
        post({ type: 'shown', key: m.key, kind: v.kind, controls: list.length });
        reportSoon(m.key);
      } catch (err) {
        failed(m.key, err);
      }
    }

    // A moment after a picture is drawn: what it really put on screen (draw-report.js), for the
    // report the person can send. Only the picture still showing is described.
    let reportTimer = 0;
    function reportSoon(key) {
      clearTimeout(reportTimer);
      reportTimer = setTimeout(() => {
        if (!cur || cur.key !== key) return;
        let info = null;
        try {
          info = { kind: cur.kind, ...(cur.inst.report ? cur.inst.report() : {}), seen: VL.describe ? VL.describe(cur.el) : null,
            theme: VL.theme, dark: VL.dark(), sliders: cur.vars };
        } catch (e) { info = { error: String((e && e.message) || e) }; }
        post({ type: 'drawInfo', key, info });
      }, 1200);
    }

    let latest = null;
    function receive(m) {
      if (!m || typeof m !== 'object') return;
      if (m.type === 'show') {
        // A picture that names ready-made 3D models whose family file isn't here yet waits for it
        // (a moment, the first time only); a newer picture that arrives meanwhile wins.
        latest = m;
        const missing = VL.models ? VL.models.missingIn(m.visual) : [];
        if (!missing.length) show(m);
        else VL.models.need(missing).then(() => { if (latest === m) show(m); });
      }
      else if (m.type === 'clear') { latest = null; clear(); }
      else if (m.type === 'texts') { VL.texts = m.texts || {}; applyText(); }
      else if (m.type === 'textMode') { asked = String(m.mode || 'auto'); applyText(); }
      else if (m.type === 'theme') {
        VL.theme = m.theme === 'light' || m.theme === 'dark' ? m.theme : 'auto';
        schemeEl.style.colorScheme = VL.theme === 'auto' ? 'light dark' : VL.theme;
        VL.darkAgain();
        dispatchEvent(new Event('vl-theme'));
      }
    }
    // A picture that breaks later (while moving) is reported through fail().
    const fail = (err) => { if (cur) failed(cur.key, err); };

    textButton();
    return { receive, fail };
  };
})();
