// Picture type "plot": a graph of how one quantity depends on another, drawn from its formula,
// with the formula itself above it (y = x², supply and demand, a population over time, the
// voltage on a charging capacitor). Curves can follow sliders (level 4): moving a slider
// redraws them at once. The curve or point being read is lit, and a dot runs along a lit curve.
//
// visual = { kind: 'plot', tex?: 'formula shown above', x: { label, min, max }, y: { label, min?, max? },
//   curves: [{ id, f: 'expression in x (and slider ids)', label?, tone?, dash? }],
//   points: [{ id, x, y? (on the first curve when left out), label?, tone?, guides? }],
//   active?: id, controls?: [...] }
(function () {
  const C = VL.concept;
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (t) => document.createElementNS(NS, t);
  const set = (n, a) => { for (const k in a) if (a[k] != null) n.setAttribute(k, a[k]); return n; };

  /** The curve's formula as the small calculator reads it ("y = 2x^2" → "2*x^2"). */
  const expr = (f) => String(f == null ? '' : f).trim().replace(/^=\s*/, '').replace(/^[a-zA-Z]\s*(\(\s*x\s*\))?\s*=\s*/, '')
    .replace(/(\d)\s*([a-df-zA-DF-Z(])/g, '$1*$2').replace(/\)\s*\(/g, ')*(').replace(/\*\*/g, '^');
  const val = (f, x) => { try { const y = VL.calc(expr(f), { ...(VL.vars || {}), x }); return Number.isFinite(y) ? y : NaN; } catch (e) { return NaN; } };
  const num = (a, d) => (a != null && a !== '' && Number.isFinite(+a) ? +a : d);

  function ticks(a, b) {
    const span = b - a || 1;
    const step0 = Math.pow(10, Math.floor(Math.log10(span / 5)));
    const step = [1, 2, 5, 10].map((m) => m * step0).find((s) => span / s <= 6) || step0 * 10;
    const out = [];
    for (let t = Math.ceil(a / step) * step; t <= b + step * 1e-9; t += step) out.push(Math.round(t / step) * step);
    return out;
  }
  const fmt = (t) => (Math.abs(t) >= 1e4 || (Math.abs(t) < 1e-3 && t) ? t.toExponential(0) : String(+t.toFixed(3)));

  function mount(el, v) {
    const box = VL.el('div', 'vl-cx vl-plot');
    el.appendChild(box);
    const head = VL.el('div', 'fx');
    const wrap = VL.el('div', 'chart');
    box.append(head, wrap);
    const svg = set(svgEl('svg'), { class: 'vl-svg' });
    wrap.appendChild(svg);
    let cur = v, seen = new Set(), stop = null, texNow = null;

    function draw(nv, opt) {
      cur = nv;
      if (texNow !== (nv.tex || '')) { texNow = nv.tex || ''; head.hidden = !texNow; if (texNow) VL.tex(head, texNow, true); }
      const W = wrap.clientWidth || 400, H = wrap.clientHeight || 260;
      set(svg, { viewBox: `0 0 ${W} ${H}` });
      svg.textContent = '';
      const xs = nv.x || {}, ys = nv.y || {};
      const x0 = num(xs.min, 0), x1 = num(xs.max, 10) > x0 ? num(xs.max, 10) : x0 + 10;
      const curves = (Array.isArray(nv.curves) ? nv.curves : []).filter((c) => c && c.f != null);
      // the height: as given, or what the curves reach
      let y0 = num(ys.min, NaN), y1 = num(ys.max, NaN);
      if (!Number.isFinite(y0) || !Number.isFinite(y1)) {
        let lo = Infinity, hi = -Infinity;
        for (const c of curves) for (let k = 0; k <= 60; k++) { const y = val(c.f, x0 + ((x1 - x0) * k) / 60); if (Number.isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } }
        if (!Number.isFinite(lo)) { lo = 0; hi = 10; }
        if (!Number.isFinite(y0)) y0 = Math.min(0, lo);
        if (!Number.isFinite(y1)) y1 = hi + (hi - y0) * 0.08;
      }
      if (y1 <= y0) y1 = y0 + 1;
      // room for the y axis name above the plot (SVG text is anchored by its left edge here,
      // also for Hebrew, so `side` turns 'left'/'right' into the anchor for that text)
      const L = 46, R = 14, T = ys.label ? 30 : 14, B = 38;
      const side = (txt, edge) => ((edge === 'left') !== VL.isHeb(txt) ? 'start' : 'end');
      const px = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R);
      const py = (y) => H - B - ((y - y0) / (y1 - y0)) * (H - T - B);
      const g = (cls) => svg.appendChild(set(svgEl('g'), { class: cls }));
      const grid = g('grid'), axes = g('axes'), plots = g('plots'), dots = g('dots');
      for (const t of ticks(x0, x1)) {
        grid.appendChild(set(svgEl('line'), { x1: px(t), x2: px(t), y1: T, y2: H - B }));
        const tx = set(svgEl('text'), { x: px(t), y: H - B + 16, 'text-anchor': 'middle', direction: 'ltr' }); tx.textContent = fmt(t); axes.appendChild(tx);
      }
      for (const t of ticks(y0, y1)) {
        grid.appendChild(set(svgEl('line'), { x1: L, x2: W - R, y1: py(t), y2: py(t) }));
        const tx = set(svgEl('text'), { x: L - 6, y: py(t) + 4, 'text-anchor': 'end', direction: 'ltr' }); // numbers read left to right, also in a Hebrew picture tx.textContent = fmt(t); axes.appendChild(tx);
      }
      const zy = y0 <= 0 && y1 >= 0 ? py(0) : H - B, zx = x0 <= 0 && x1 >= 0 ? px(0) : L;
      axes.appendChild(set(svgEl('line'), { class: 'ax', x1: L, x2: W - R, y1: zy, y2: zy }));
      axes.appendChild(set(svgEl('line'), { class: 'ax', x1: zx, x2: zx, y1: T, y2: H - B }));
      const lab = (txt, a) => { if (!txt) return; const t = set(svgEl('text'), { class: 'lab', ...a }); t.textContent = txt; t.setAttribute('direction', VL.isHeb(txt) ? 'rtl' : 'ltr'); axes.appendChild(t); };
      lab(xs.label, { x: W - R, y: H - 6, 'text-anchor': side(xs.label, 'right') });
      lab(ys.label, { x: 4, y: 6, 'text-anchor': side(ys.label, 'left'), 'dominant-baseline': 'hanging' });
      const act = new Set(C.active(nv));
      box.classList.toggle('has-active', act.size > 0);
      const tracers = [], usedY = [];
      curves.forEach((c, i) => {
        const id = C.idOf(c, i);
        const col = C.tone(c.tone, i);
        let d = '', pen = false, last = null;
        const pts = [];
        for (let k = 0; k <= 160; k++) {
          const x = x0 + ((x1 - x0) * k) / 160, y = val(c.f, x);
          if (!Number.isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) { pen = false; continue; }
          const p = [px(x), Math.max(T - 40, Math.min(H + 40, py(y)))];
          d += (pen ? ' L' : ' M') + p[0].toFixed(1) + ',' + p[1].toFixed(1);
          pen = true; pts.push(p);
          if (y >= y0 && y <= y1) last = p;
        }
        const path = set(svgEl('path'), { d: d.trim(), class: 'curve' + (act.has(id) ? ' now' : ''), stroke: col, 'stroke-dasharray': c.dash ? '7 6' : null });
        plots.appendChild(path);
        if (!seen.has(id) && !(opt && opt.instant) && !VL.still && path.getTotalLength) {
          try { const len = path.getTotalLength(); path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
            VL.raf(() => VL.raf(() => { path.style.transition = 'stroke-dashoffset 1s ease'; path.style.strokeDashoffset = 0; }));
            setTimeout(() => { path.style.strokeDasharray = c.dash ? '7 6' : ''; }, 1100); } catch (e) { /* drawn at once */ }
        }
        seen.add(id);
        let ly = Math.max(T + 12, last ? last[1] - 8 : 0);
        while (usedY.some((u) => Math.abs(u - ly) < 15)) ly += 16; // two curve names never on top of each other
        if (c.label && last) usedY.push(ly);
        if (c.label && last) { const t = set(svgEl('text'), { class: 'clab', x: Math.min(last[0], W - R - 4), y: ly, 'text-anchor': side(c.label, 'right'), fill: col }); t.textContent = c.label; t.setAttribute('direction', VL.isHeb(c.label) ? 'rtl' : 'ltr'); plots.appendChild(t); }
        if (act.has(id) && pts.length > 1) tracers.push({ pts, col });
      });
      const first = curves[0];
      (Array.isArray(nv.points) ? nv.points : []).forEach((p, i) => {
        if (!p) return;
        const id = C.idOf(p, i);
        const x = num(p.x, NaN), y = num(p.y, first ? val(first.f, x) : NaN);
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        const col = C.tone(p.tone || 'acc', 0);
        if (p.guides) {
          dots.appendChild(set(svgEl('line'), { class: 'guide', x1: px(x), x2: px(x), y1: py(y), y2: zy }));
          dots.appendChild(set(svgEl('line'), { class: 'guide', x1: zx, x2: px(x), y1: py(y), y2: py(y) }));
        }
        dots.appendChild(set(svgEl('circle'), { cx: px(x), cy: py(y), r: act.has(id) ? 7 : 5, fill: col, class: 'pt' + (act.has(id) ? ' now' : '') }));
        const onLeft = px(x) > (L + W - R) / 2; // a label near the right edge goes on the dot's left
        if (p.label) { const t = set(svgEl('text'), { class: 'plab', x: px(x) + (onLeft ? -9 : 9), y: py(y) - 9, 'text-anchor': side(p.label, onLeft ? 'right' : 'left') }); t.textContent = p.label; t.setAttribute('direction', VL.isHeb(p.label) ? 'rtl' : 'ltr'); dots.appendChild(t); }
      });
      // a dot that keeps running along each lit curve
      if (stop) { stop(); stop = null; }
      if (tracers.length && !VL.still) {
        const runners = tracers.map((t) => ({ ...t, dot: dots.appendChild(set(svgEl('circle'), { r: 5, fill: t.col, class: 'runner' })) }));
        const loop = (now) => {
          for (const r of runners) { const p = r.pts[Math.floor(((now / 2600) % 1) * (r.pts.length - 1))]; set(r.dot, { cx: p[0], cy: p[1] }); }
          stop = VL.raf(loop);
        };
        stop = VL.raf(loop);
      }
    }
    draw(v);
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { try { draw(cur, { instant: true }); } catch (e) { /* next time */ } }) : null;
    if (ro) ro.observe(wrap);
    return {
      update: draw,
      report: () => ({ curves: (cur.curves || []).length, points: (cur.points || []).length, active: C.active(cur) }),
      destroy() { if (stop) stop(); if (ro) ro.disconnect(); },
    };
  }
  VL.register('plot', { mount });
})();
