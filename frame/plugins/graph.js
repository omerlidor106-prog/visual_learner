// Picture type "graph": a simple chart with straight lines through zero (like q = C·V)
// and marked points, with dashed guides down to the axes. It is turned into a diagram
// (diagram.js), so points slide smoothly to new places from one step to the next.
//
// visual = { kind: 'graph',
//   x: { label, min: 0, max }, y: { label, min: 0, max },
//   lines:  [{ id, slope, label?, color?, dash? }]          (y = slope · x)
//   points: [{ id, x, y, label?, side?: 'left' (label on the left of the point), color?, guides?: true }],
//   note?: a line of text above the chart }
(function () {
  const W = 400, H = 300;
  const L = 52, R = 22, T = 34, B = 46; // margins: room for the axis words

  function toDiagram(v) {
    const x = v.x || {}, y = v.y || {};
    const x0 = x.min || 0, x1 = x.max || 10, y0 = y.min || 0, y1 = y.max || 10;
    const px = (a) => L + ((a - x0) / (x1 - x0)) * (W - L - R);
    const py = (b) => H - B - ((b - y0) / (y1 - y0)) * (H - T - B);
    const items = [
      { id: 'ax', shape: 'arrow', x1: L, y1: H - B, x2: W - R + 8, y2: H - B, color: 'mute', sw: 1.6, head: 8 },
      { id: 'ay', shape: 'arrow', x1: L, y1: H - B, x2: L, y2: T - 12, color: 'mute', sw: 1.6, head: 8 },
      { id: 'axl', shape: 'text', x: (L + W - R) / 2, y: H - 12, text: x.label || '', size: 14, color: 'mute' },
      { id: 'ayl', shape: 'text', x: L + 6, y: T - 22, text: y.label || '', size: 14, color: 'mute', anchor: 'start' },
    ];
    if (v.note) items.push({ id: 'note', shape: 'text', x: W / 2, y: 12, text: v.note, size: 14, weight: 650 });
    for (const ln of v.lines || []) {
      // From the origin to wherever the line leaves the chart (top or right edge).
      const xe = ln.slope > 0 ? Math.min(x1, y1 / ln.slope) : x1;
      const ye = ln.slope * xe;
      items.push({ id: 'L' + ln.id, shape: 'line', x1: px(x0), y1: py(ln.slope * x0), x2: px(xe), y2: py(ye), color: ln.color || 'acc', sw: 3, dash: ln.dash });
      if (ln.label) items.push({ id: 'LL' + ln.id, shape: 'text', x: px(xe) - 6, y: py(ye) - 12, text: ln.label, size: 14, weight: 700, color: ln.color || 'acc', anchor: 'end' });
    }
    for (const p of v.points || []) {
      const cx = px(p.x), cy = py(p.y);
      if (p.guides !== false) {
        items.push({ id: 'GX' + p.id, shape: 'line', x1: cx, y1: cy, x2: cx, y2: H - B, color: 'mute', sw: 1.2, dash: true });
        items.push({ id: 'GY' + p.id, shape: 'line', x1: cx, y1: cy, x2: L, y2: cy, color: 'mute', sw: 1.2, dash: true });
      }
      items.push({ id: 'P' + p.id, shape: 'circle', x: cx, y: cy, r: 6.5, fill: p.color || 'plus', glow: !!p.glow });
      if (p.label) items.push({ id: 'PL' + p.id, shape: 'text', x: p.side === 'left' ? cx - 10 : cx + 10, y: cy + 16, text: p.label, size: 13, weight: 650, anchor: p.side === 'left' ? 'end' : 'start', color: p.color || 'plus' });
      if (p.xText) items.push({ id: 'PX' + p.id, shape: 'text', x: cx, y: H - B + 14, text: p.xText, size: 12, color: 'mute' });
      if (p.yText) items.push({ id: 'PY' + p.id, shape: 'text', x: L - 6, y: cy, text: p.yText, size: 12, color: 'mute', anchor: 'end' });
    }
    return { kind: 'diagram', view: [W, H], items };
  }

  VL.register('graph', {
    mount(el, v) {
      const inner = VL.plugins.diagram.mount(el, toDiagram(v));
      return { update: (nv, opt) => inner.update(toDiagram(nv), opt), zoom: (z) => inner.zoom(z), destroy: () => inner.destroy() };
    },
  });
})();
