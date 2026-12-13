// Shared tools for the eight general "idea" picture types (Omer, Dec 12: the tool must suit any
// study text, not only physics): process, timeline, compare, cycle, tree, cause, plot, labelled.
// Each type is drawn from a short description the AI fills in (nodes with a title, a one-line
// note, an emoji and a colour by meaning); the type decides the layout. What lives here:
//   VL.looksTex / C.rich   text that may hold formulas ($…$, or a whole formula) drawn with KaTeX
//   C.tone                 a colour by meaning ("good", "bad", "warn", a colour name) or by order
//   C.fillNode             the inside of a node card (icon or emoji, date, title, note, formula)
//   C.states               which nodes are shown, lit or still faint ("build up with the reading")
//   C.keyed                cards kept by id, so a step changes them instead of redrawing
//   C.pos / C.clip         where a card is inside its picture, and where a line meets its edge
//   C.links                the arrows between cards (an SVG layer), lit ones with a travelling dot
//   C.watch                redraw the arrows when the size changes or the cards settle
(function () {
  const C = (VL.concept = {});
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag) => document.createElementNS(NS, tag);

  // ---- formulas inside texts ----
  /** True when a short text with no Hebrew is really a formula ("W = U_f - U_i", "\Delta U"). */
  VL.looksTex = (s) => {
    s = String(s == null ? '' : s).trim();
    if (!s || s.length > 90 || VL.isHeb(s) || /[.!?]\s+[A-Z]/.test(s)) return false;
    return /\\[A-Za-z]{2,}|\\[,;{}]|[A-Za-z0-9)}][_^][A-Za-z0-9{\\]|\\frac|\\sqrt/.test(s);
  };
  /** Write `s` into `el`: plain text, with any $…$ (or \(…\)) part, or a text that is all formula, drawn as math. */
  C.rich = (el, s) => {
    s = String(s == null ? '' : s).replace(/\\\((.+?)\\\)/g, '$$$1$$');
    el.textContent = '';
    if (s.indexOf('$') >= 0) {
      for (const part of s.split(/(\$[^$]+\$)/)) {
        if (!part) continue;
        if (/^\$[^$]+\$$/.test(part)) { const m = VL.el('span', 'vl-m'); VL.tex(m, part.slice(1, -1), false); el.appendChild(m); }
        else el.appendChild(VL.el('span', '', part));
      }
      return;
    }
    if (VL.looksTex(s)) { const m = VL.el('span', 'vl-m'); VL.tex(m, s, false); el.appendChild(m); return; }
    el.textContent = s;
  };

  // ---- colour by meaning ----
  const TONES = { good: 'green', positive: 'green', yes: 'green', success: 'green', growth: 'green',
    bad: 'plus', negative: 'plus', no: 'plus', danger: 'plus', hot: 'plus', problem: 'plus',
    warn: 'field', warning: 'field', energy: 'field', cold: 'minus', calm: 'minus',
    info: 'acc', main: 'acc', key: 'acc', neutral: 'mute', other: 'mute' };
  const PALETTE = [['#2f6fdf', '#6ea8ff'], ['#1f9d55', '#4cd38a'], ['#d9822b', '#ffb366'], ['#8a4bd6', '#c39bff'],
    ['#d6453d', '#ff7b72'], ['#0f8f9c', '#4fd6e0'], ['#a8790a', '#f0c44c']];
  /** A node's colour: its tone word or colour if it has one, otherwise the next colour in a calm palette. */
  C.tone = (t, i) => {
    if (t != null && t !== '') { const w = String(t).toLowerCase().trim(); return VL.color(TONES[w] || w); }
    const p = PALETTE[Math.abs(i | 0) % PALETTE.length];
    return p[VL.dark() ? 1 : 0];
  };

  // an emoji or a symbol (a word such as "sun" is not drawn as an icon)
  const iconOf = (x) => {
    const s = String(x == null ? '' : x).trim();
    if (!s || /[A-Za-z֐-׿]{2,}/.test(s)) return '';
    return Array.from(s).slice(0, 3).join('');
  };

  /** Fill one node card. opt.date: show the node's date above its title. */
  C.fillNode = (el, n, i, opt) => {
    el.textContent = '';
    el.style.setProperty('--c', C.tone(n.tone, i));
    // an icon from the library (frame/icon-kit.js) by name or emoji; any other emoji is shown as is
    let ic = false;
    if (n.icon != null && n.icon !== '') {
      const box = VL.el('div', 'ic');
      if (VL.icons && VL.icons.put(box, n.icon)) { box.classList.add('art'); ic = true; }
      else { const e = iconOf(n.icon); if (e) { box.textContent = e; ic = true; } }
      if (ic) el.appendChild(box);
    }
    const body = VL.el('div', 'bd');
    if (opt && opt.date && n.date != null && n.date !== '') body.appendChild(VL.el('div', 'dt', String(n.date)));
    const t = VL.el('div', 'tt');
    C.rich(t, n.text == null ? '' : n.text);
    body.appendChild(t);
    if (n.note) { const s = VL.el('div', 'nt'); C.rich(s, n.note); body.appendChild(s); }
    if (n.tex) { const f = VL.el('div', 'fx'); VL.tex(f, n.tex, false); body.appendChild(f); }
    el.appendChild(body);
    el.setAttribute('dir', VL.isHeb(String(n.text || '') + String(n.note || '')) ? 'rtl' : 'auto');
    el.classList.toggle('has-ic', !!ic);
  };

  /**
   * Which nodes show: "now" (lit: the reading is here), "on" (already shown) or "ghost" (still
   * faint, coming later). The picture builds up: everything up to the furthest lit node is shown;
   * `reveal: n` shows exactly the first n. With nothing lit and no reveal, all show.
   */
  C.active = (v) => [].concat(v.active == null ? [] : v.active).map(String);
  C.states = (v, ids) => {
    const act = C.active(v);
    let upto = ids.length;
    if (v.reveal != null && Number.isFinite(+v.reveal)) upto = Math.max(0, Math.min(ids.length, Math.round(+v.reveal)));
    else if (act.length) { const k = Math.max(...act.map((a) => ids.indexOf(a))); if (k >= 0) upto = k + 1; }
    return ids.map((id, i) => (act.includes(id) ? 'now' : i < upto ? 'on' : 'ghost'));
  };
  C.setState = (el, st) => { for (const s of ['now', 'on', 'ghost']) el.classList.toggle(s, s === st); };
  C.idOf = (n, i) => String(n && n.id != null ? n.id : 'n' + i);

  /** Cards kept by id inside `box` (made with make(n, i), filled with fill(el, n, i) when they change). */
  C.keyed = (box, make, fill) => {
    const map = new Map();
    return {
      map,
      sync(list) {
        const seen = new Set();
        const order = [];
        (list || []).forEach((n, i) => {
          const id = C.idOf(n, i);
          seen.add(id);
          let r = map.get(id);
          if (!r) {
            r = { el: make(n, i), json: '' };
            map.set(id, r);
            r.el.classList.add('new');
            VL.raf(() => VL.raf(() => r.el.classList.remove('new')));
            setTimeout(() => r.el.classList.remove('new'), 320);
          }
          const json = JSON.stringify(n) + '|' + i + '|' + VL.dark();
          if (r.json !== json) { fill(r.el, n, i); r.json = json; }
          order.push(r.el);
        });
        for (const [id, r] of map) if (!seen.has(id)) { r.el.remove(); map.delete(id); }
        const now = Array.from(box.children || []).filter((e) => order.includes(e));
        if (now.length !== order.length || now.some((e, k) => e !== order[k])) order.forEach((e) => box.appendChild(e));
        return order;
      },
    };
  };

  // ---- where things are ----
  /** A card's box inside `box` (not counting scaling, so lit cards don't move the arrows). */
  C.pos = (el, box) => {
    let x = 0, y = 0, e = el;
    while (e && e !== box) { x += e.offsetLeft || 0; y += e.offsetTop || 0; e = e.offsetParent; }
    const w = el.offsetWidth || 0, h = el.offsetHeight || 0;
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  };
  /** Where the line from the centre of rect `r` toward point (tx, ty) leaves the rect (plus a gap). */
  C.clip = (r, tx, ty, gap) => {
    const dx = tx - r.cx, dy = ty - r.cy;
    if (!dx && !dy) return [r.cx, r.cy];
    const sx = dx ? (r.w / 2) / Math.abs(dx) : Infinity, sy = dy ? (r.h / 2) / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    const len = Math.hypot(dx, dy) || 1;
    const g = gap == null ? 6 : gap;
    return [r.cx + dx * s + (dx / len) * g, r.cy + dy * s + (dy / len) * g];
  };

  // ---- arrows ----
  /**
   * An SVG layer over `box` for arrows. draw(list): list of { id, d (path), end: [x, y],
   * dir: [ux, uy] (direction at the end, for the head), state: 'now'|'on'|'ghost', head?: false,
   * label?, at?: [x, y] }. Lit ("now") arrows have moving dashes and a dot travelling along them.
   */
  C.links = (box) => {
    const svg = svgEl('svg');
    svg.setAttribute('class', 'vl-links');
    svg.setAttribute('aria-hidden', 'true');
    box.appendChild(svg);
    const map = new Map();
    let stop = null;
    function loop(now) {
      stop = null;
      let any = false;
      for (const r of map.values()) {
        if (r.state !== 'now' || !r.path.getTotalLength) { r.dot.setAttribute('opacity', 0); continue; }
        any = true;
        try {
          const len = r.path.getTotalLength();
          const p = r.path.getPointAtLength(((now / 1600) % 1) * len);
          r.dot.setAttribute('cx', p.x); r.dot.setAttribute('cy', p.y); r.dot.setAttribute('opacity', 1);
        } catch (e) { r.dot.setAttribute('opacity', 0); }
      }
      if (any && !VL.still) stop = VL.raf(loop);
    }
    function draw(list) {
      const w = box.clientWidth || 0, h = box.clientHeight || 0;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', w); svg.setAttribute('height', h);
      const seen = new Set();
      for (const l of list) {
        if (!l || !l.d) continue;
        seen.add(l.id);
        let r = map.get(l.id);
        if (!r) {
          const g = svgEl('g');
          r = { g, path: svgEl('path'), head: svgEl('polygon'), dot: svgEl('circle'), label: null, fresh: true };
          g.append(r.path, r.head, r.dot);
          r.dot.setAttribute('r', 4.5);
          r.dot.setAttribute('opacity', 0);
          svg.appendChild(g);
          map.set(l.id, r);
        }
        r.state = l.state || 'on';
        r.g.setAttribute('class', 'lk ' + r.state);
        if (l.color) r.g.style.setProperty('--c', l.color);
        r.path.setAttribute('d', l.d);
        if (l.head !== false && l.end && l.dir) {
          const [x, y] = l.end, [ux, uy] = l.dir;
          const hl = 11, wd = 6;
          const bx = x - ux * hl, by = y - uy * hl;
          r.head.setAttribute('points', `${x},${y} ${bx - uy * wd},${by + ux * wd} ${bx + uy * wd},${by - ux * wd}`);
        } else r.head.setAttribute('points', '');
        if (l.label) {
          if (!r.label) { r.label = svgEl('text'); r.label.setAttribute('class', 'lk-t'); r.g.appendChild(r.label); }
          r.label.textContent = String(l.label);
          r.label.setAttribute('x', l.at ? l.at[0] : 0); r.label.setAttribute('y', l.at ? l.at[1] : 0);
          r.label.setAttribute('direction', VL.isHeb(l.label) ? 'rtl' : 'ltr');
        } else if (r.label) { r.label.remove(); r.label = null; }
        // a new arrow draws itself in from its start
        if (r.fresh && r.path.getTotalLength && !VL.still) {
          r.fresh = false;
          try {
            const len = r.path.getTotalLength();
            r.path.style.strokeDasharray = len; r.path.style.strokeDashoffset = len;
            VL.raf(() => VL.raf(() => { r.path.style.transition = 'stroke-dashoffset .7s ease'; r.path.style.strokeDashoffset = 0; }));
            setTimeout(() => { r.path.style.transition = ''; r.path.style.strokeDasharray = ''; r.path.style.strokeDashoffset = ''; }, 900);
          } catch (e) { /* drawn at once */ }
        }
        r.fresh = false;
      }
      for (const [id, r] of map) if (!seen.has(id)) { r.g.remove(); map.delete(id); }
      if (!stop) stop = VL.raf(loop);
    }
    return { svg, draw, destroy() { if (stop) stop(); svg.remove(); } };
  };

  /** Path helpers: a straight line, and a soft curve that leaves and arrives along an axis. */
  C.line = (a, b) => ({ d: `M${a[0]},${a[1]} L${b[0]},${b[1]}`, end: b, dir: unit(b[0] - a[0], b[1] - a[1]) });
  C.curve = (a, b, horizontal) => {
    const k = horizontal ? (b[0] - a[0]) * 0.45 : (b[1] - a[1]) * 0.45;
    const c1 = horizontal ? [a[0] + k, a[1]] : [a[0], a[1] + k];
    const c2 = horizontal ? [b[0] - k, b[1]] : [b[0], b[1] - k];
    return { d: `M${a[0]},${a[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${b[0]},${b[1]}`, end: b, dir: unit(b[0] - c2[0], b[1] - c2[1]) };
  };
  const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  C.unit = unit;

  /** Call redraw() now, after the cards settle, and whenever `box` changes size. Returns a stop function. */
  C.watch = (box, redraw) => {
    const safe = () => { try { redraw(); } catch (e) { /* a later redraw will try again */ } };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(safe) : null;
    if (ro) ro.observe(box);
    const timers = [];
    const soon = () => { VL.raf(() => VL.raf(safe)); timers.push(setTimeout(safe, 420)); };
    soon();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(safe, () => {});
    addEventListener('vl-textmode', soon); // cards grow or shrink when notes are hidden or shown (host.js)
    return { soon, stop() { if (ro) ro.disconnect(); removeEventListener('vl-textmode', soon); timers.forEach(clearTimeout); } };
  };

  /** Hebrew in any of these texts: the picture reads right to left. */
  C.rtl = (list) => (list || []).some((n) => n && VL.isHeb(String(n.text || '') + String(n.note || '') + String(n.label || '') + String(n.title || '')));
})();
