// What a drawn picture really put on the screen, for the report the person can send
// (js/app/report.js; Omer, Dec 12: "build a check so I can send you what really happens").
// host.js asks for it a moment after each picture is drawn and sends it to the app with the
// picture's key. Nothing here changes a picture.
//
// VL.inkOf(canvas)  → how much of a canvas differs from its plain panel (a pixel sample)
// VL.describe(el)   → counts of what is inside a drawn picture (shapes, formulas, canvases)
(function () {
  VL.inkOf = function (canvas) {
    try {
      const w = canvas.width, h = canvas.height;
      if (!w || !h) return { size: [w, h], note: 'canvas has no size' };
      const ctx = canvas.getContext('2d');
      const img = ctx.getImageData(0, 0, w, h).data;
      if (!img || !img.length) return null;
      const at = (x, y) => { const i = (y * w + x) * 4; return [img[i], img[i + 1], img[i + 2], img[i + 3]]; };
      const panel = at(Math.floor(w / 2), 2); // the top edge is the plain panel
      let n = 0, ink = 0;
      for (let gy = 1; gy < 20; gy++) {
        for (let gx = 1; gx < 30; gx++) {
          const p = at(Math.floor((gx * w) / 30), Math.floor((gy * h) / 20));
          n++;
          if (Math.abs(p[0] - panel[0]) + Math.abs(p[1] - panel[1]) + Math.abs(p[2] - panel[2]) > 30) ink++;
        }
      }
      return { size: [w, h], panel: panel.slice(0, 3), samples: n, notPanel: ink };
    } catch (e) { return { error: String(e && e.message || e) }; }
  };

  VL.describe = function (el) {
    if (!el || !el.querySelectorAll) return null;
    const count = (sel) => el.querySelectorAll(sel).length;
    const out = {
      svgShapes: count('svg rect, svg circle, svg line, svg path, svg polygon, svg polyline, svg ellipse'),
      svgTexts: count('svg text'),
      formulas: count('.katex'),
      formulaErrors: count('.katex-error'),
      canvases: count('canvas'),
      text: String(el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 300),
    };
    const svg = el.querySelector('svg');
    if (svg) out.svgView = svg.getAttribute('viewBox');
    const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    if (r) out.box = [Math.round(r.width), Math.round(r.height)];
    return out;
  };
})();
