// Labels in a 3D scene (frame/plugins/scene3d.js). Omer, Dec 13 (round 18): "the text often
// hides the picture itself, maybe because of the small screen". So a part's name no longer sits
// on the model: names that point at a part (`pin`, set by frame/model-kit.js) stand beside the
// model, in a column on each side on a wide picture or in a row above and below it on a narrow
// one, each joined to its point by a thin bent line with a dot on the part. The space they
// need is kept free first (reserve), and the model is drawn in what is left. The part being
// read gets a coloured badge. Labels without a point (the AI's own) stay where it put them,
// with a soft outline so they read on any background.
//
// Which names show depends on the text mode (VL.textMode, the frame's "Aa" button, host.js):
// 'full' all of them, 'names' the part being read (or, with none being read, every main name),
// 'none' none. "Minor" names (the other parts of a model while one is read) show only in 'full'.
(function () {
  const FONT = '"Noto Sans Hebrew", system-ui, sans-serif';
  const lum = (c) => { const [r, g, b] = VL.light.rgb(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const badgeColour = (c) => { const v = VL.color(c === 'hl' || !c ? 'acc' : c); return lum(v) > 0.82 ? VL.color('acc') : v; };

  function plain(ctx, at, text, color, size, a, proj, pill) {
    const p = proj(at);
    return { z: p.z, draw: () => {
      if (VL.textMode === 'none' || text == null || text === '') return;
      const fs = Math.round((size || 15) * (VL.textMode === 'names' && !pill ? 0.85 : 1));
      ctx.font = `700 ${fs}px ${FONT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.direction = VL.isHeb(text) ? 'rtl' : 'ltr';
      if (pill) { badge(ctx, p.x, p.y, [String(text)], fs, badgeColour(color), a); return; }
      ctx.lineWidth = 4; ctx.lineJoin = 'round';
      ctx.strokeStyle = VL.light.css(VL.light.rgb(VL.color('paper')), 0.85 * a);
      ctx.strokeText(text, p.x, p.y);
      ctx.fillStyle = VL.light.css(VL.light.rgb(VL.color(color || 'ink')), a);
      ctx.fillText(text, p.x, p.y);
    } };
  }

  // A rounded coloured badge with one to three lines of text, centred on (x, y).
  function badge(ctx, x, y, lines, fs, bg, a) {
    const w = Math.max(...lines.map((s) => ctx.measureText(s).width)) + fs * 1.1, lh = fs * 1.22, h = lines.length * lh + fs * 0.6;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,' + 0.26 * a + ')'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
    ctx.fillStyle = VL.light.css(VL.light.rgb(bg), 0.96 * a);
    ctx.beginPath();
    const r = Math.min(h / 2, fs);
    if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, r); else ctx.rect(x - w / 2, y - h / 2, w, h);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = lum(bg) > 0.6 ? `rgba(20,22,28,${a})` : `rgba(255,255,255,${a})`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((s, i) => ctx.fillText(s, x, y - ((lines.length - 1) * lh) / 2 + i * lh + 1));
    return { w, h };
  }

  // Break a name into at most three lines no wider than maxW.
  function wrap(ctx, text, maxW) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    if (lines.length > 3) { lines.length = 3; lines[2] += '…'; }
    return lines.length ? lines : [''];
  }

  const visible = (items) => {
    const m = VL.textMode;
    if (m === 'none') return [];
    const ok = items.filter((c) => c.text && c.a > 0.04);
    if (m !== 'names') return ok;
    return ok.some((c) => c.active) ? ok.filter((c) => c.active) : ok.filter((c) => !c.minor);
  };
  // the "Aa" button (host.js) sits in the top corner at the start of the line: names keep clear of it
  const BTN = 46;
  const btnSide = () => (document.documentElement.getAttribute('dir') === 'rtl' ? 'right' : 'left');
  const fontOf = (c) => (c.active ? `800 14.5px ${FONT}` : `600 12.5px ${FONT}`);

  /**
   * Decide where the side names go and how much room they need, before the model is drawn.
   * @param items  [{ pin, text, active, a }], pins in scene units
   * @param side   (pin) → [x, y] of the pin seen by the camera (scene units, before scaling)
   * @returns {{ items, mode, left, right, top, bottom }}  the room to keep free on each side, in px
   */
  function reserve(ctx, items, W, H, side) {
    const out = { items: visible(items), mode: 'none', left: 0, right: 0, top: 0, bottom: 0 };
    const list = out.items;
    if (!list.length) return out;
    const wide = W >= H * 1.05 && W >= 360;
    for (const c of list) { const s = side(c.pin); c.sx = s[0]; c.sy = s[1]; }
    if (wide) {
      out.mode = 'sides';
      const cw = Math.max(84, Math.min(180, W * 0.22));
      for (const c of list) c.side = c.sx < 0 ? 'left' : 'right';
      // keep the two columns about even
      const count = (s) => list.filter((c) => c.side === s).length;
      while (Math.abs(count('left') - count('right')) > 1) {
        const from = count('left') > count('right') ? 'left' : 'right';
        const mov = list.filter((c) => c.side === from).sort((p, q) => Math.abs(p.sx) - Math.abs(q.sx))[0];
        mov.side = from === 'left' ? 'right' : 'left';
      }
      for (const c of list) {
        ctx.font = fontOf(c);
        c.lines = wrap(ctx, c.text, cw - 18);
        c.w = Math.max(...c.lines.map((s) => ctx.measureText(s).width)) + (c.active ? 22 : 12);
        c.h = c.lines.length * (c.active ? 17.5 : 15) + (c.active ? 10 : 4);
        out[c.side] = Math.max(out[c.side], Math.min(cw, c.w + 18));
      }
    } else {
      out.mode = 'bands';
      for (const c of list) c.band = c.sy >= 0 || list.length === 1 ? 'top' : 'bottom';
      for (const band of ['top', 'bottom']) {
        const row = list.filter((c) => c.band === band).sort((p, q) => p.sx - q.sx);
        if (!row.length) continue;
        const skip = band === 'top' ? BTN : 0, x0 = btnSide() === 'left' ? skip : 0;
        const cell = (W - skip) / row.length;
        let tall = 0;
        row.forEach((c, i) => {
          ctx.font = fontOf(c);
          c.cell = [x0 + i * cell, x0 + (i + 1) * cell];
          c.lines = wrap(ctx, c.text, Math.max(60, cell - 14));
          c.w = Math.max(...c.lines.map((s) => ctx.measureText(s).width)) + (c.active ? 22 : 12);
          c.h = c.lines.length * (c.active ? 17.5 : 15) + (c.active ? 10 : 4);
          tall = Math.max(tall, c.h);
        });
        out[band] = tall + 16;
      }
    }
    return out;
  }

  /** Draw the side names and their bent lines, once the pins are on screen (proj). */
  function draw(ctx, res, W, H, proj) {
    if (!res.items.length) return;
    const line = (c) => (c.active ? badgeColour(c.color) : VL.color('mute'));
    const placed = [];
    if (res.mode === 'sides') {
      for (const s of ['left', 'right']) {
        const col = res.items.filter((c) => c.side === s).map((c) => ({ c, p: proj(c.pin) })).sort((m, n) => m.p.y - n.p.y);
        // the wanted heights, pushed apart so the names never overlap, and kept on the picture
        let y = s === btnSide() ? BTN : 6;
        for (const m of col) { m.y = Math.max(m.p.y, y + m.c.h / 2); y = m.y + m.c.h / 2 + 8; }
        for (let i = col.length - 1; i >= 0; i--) { // and back up from the bottom edge
          const m = col[i];
          const lim = i === col.length - 1 ? H - 6 - m.c.h / 2 : col[i + 1].y - col[i + 1].c.h / 2 - 8 - m.c.h / 2;
          m.y = Math.max((s === btnSide() ? BTN : 6) + m.c.h / 2, Math.min(m.y, lim));
        }
        for (const m of col) {
          const inner = s === 'left' ? res.left - 6 : W - res.right + 6;
          m.x = s === 'left' ? inner - m.c.w / 2 : inner + m.c.w / 2;
          m.elbow = [s === 'left' ? inner + 8 : inner - 8, m.y];
          m.end = [inner, m.y];
          placed.push(m);
        }
      }
    } else {
      for (const c of res.items) {
        const p = proj(c.pin);
        const top = c.band === 'top';
        const y = top ? 8 + c.h / 2 : H - 8 - c.h / 2;
        const x = Math.max(c.cell[0] + c.w / 2 + 2, Math.min(c.cell[1] - c.w / 2 - 2, p.x));
        placed.push({ c, p, x, y, end: [x, top ? y + c.h / 2 : y - c.h / 2], elbow: null });
      }
    }
    for (const m of placed) { // the lines first, then the names over them
      const a = m.c.a;
      ctx.strokeStyle = VL.light.css(VL.light.rgb(line(m.c)), (m.c.active ? 0.95 : 0.6) * a);
      ctx.lineWidth = m.c.active ? 1.7 : 1;
      ctx.beginPath();
      ctx.moveTo(m.p.x, m.p.y);
      if (m.elbow) ctx.lineTo(m.elbow[0], m.elbow[1]);
      ctx.lineTo(m.end[0], m.end[1]);
      ctx.stroke();
      ctx.fillStyle = VL.light.css(VL.light.rgb(line(m.c)), a);
      ctx.beginPath(); ctx.arc(m.p.x, m.p.y, m.c.active ? 3.6 : 2.4, 0, Math.PI * 2); ctx.fill();
      if (m.c.active) { ctx.strokeStyle = `rgba(255,255,255,${0.9 * a})`; ctx.lineWidth = 1.3; ctx.stroke(); }
    }
    for (const m of placed) {
      const c = m.c;
      ctx.font = fontOf(c);
      ctx.direction = VL.isHeb(c.text) ? 'rtl' : 'ltr';
      if (c.active) { badge(ctx, m.x, m.y, c.lines, 14.5, badgeColour(c.color), c.a); continue; }
      const lh = 15;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
      ctx.strokeStyle = VL.light.css(VL.light.rgb(VL.color('paper')), 0.9 * c.a);
      ctx.fillStyle = VL.light.css(VL.light.rgb(VL.color('ink')), 0.92 * c.a);
      c.lines.forEach((s, i) => {
        const yy = m.y - ((c.lines.length - 1) * lh) / 2 + i * lh;
        ctx.strokeText(s, m.x, yy); ctx.fillText(s, m.x, yy);
      });
    }
  }

  VL.labels3d = { plain, reserve, draw, badge };
})();
