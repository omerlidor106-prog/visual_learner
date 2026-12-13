// Light and materials for the 3D pictures (frame/scene3d-paint.js). Omer, Dec 13: "make the 3D
// models as beautiful as possible". A surface's colour comes from a key light from the upper
// left, a weaker fill light from the right, a shiny spot (specular), a soft rim on edges that
// turn away (so shapes stand out from the background), and a little fading with depth (far
// things are a touch paler, which reads as distance). Each object can say what it is made of
// with `mat`:
//   plastic (default), matte, glossy, metal, glass (see-through with bright edges),
//   soft (living tissue: gentle light, warm rim), glow (gives its own light: a sun, lava).
// All directions are in the camera's space: x right, y up, z toward the viewer.
(function () {
  const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const KEY = unit([-0.45, 0.62, 0.64]);
  const FILL = unit([0.75, -0.1, 0.5]);
  const HALF = unit([KEY[0], KEY[1], KEY[2] + 1]); // halfway between the light and the eye

  const MATS = {
    plastic: { amb: 0.4, kd: 0.64, fill: 0.16, ks: 0.34, shin: 30, rim: 0.2 },
    matte: { amb: 0.44, kd: 0.62, fill: 0.15, ks: 0.04, shin: 8, rim: 0.12 },
    glossy: { amb: 0.38, kd: 0.62, fill: 0.16, ks: 0.7, shin: 70, rim: 0.24 },
    metal: { amb: 0.3, kd: 0.52, fill: 0.22, ks: 0.95, shin: 24, rim: 0.32, tint: 0.55, bands: true },
    glass: { amb: 0.5, kd: 0.3, fill: 0.1, ks: 1.0, shin: 80, rim: 0.6, see: 0.42 },
    soft: { amb: 0.46, kd: 0.56, fill: 0.2, ks: 0.16, shin: 14, rim: 0.38, warm: true },
    glow: { amb: 1.05, kd: 0.12, fill: 0, ks: 0.15, shin: 10, rim: 0, emit: true },
  };
  const matOf = (m) => MATS[m] || MATS.plastic;

  // '#rgb', '#rrggbb' or 'rgb(…)' → [r, g, b]; anything else is a mid grey.
  const cache = new Map();
  function rgb(c) {
    if (Array.isArray(c)) return c;
    let v = cache.get(c);
    if (v) return v;
    let m = /^#?([0-9a-f]{6})$/i.exec(c || '');
    if (m) { const n = parseInt(m[1], 16); v = [n >> 16, (n >> 8) & 255, n & 255]; }
    else if ((m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(c || ''))) v = [1, 2, 3].map((i) => parseInt(m[i] + m[i], 16));
    else if ((m = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(c || ''))) v = [+m[1], +m[2], +m[3]];
    else v = [128, 128, 128];
    if (cache.size > 500) cache.clear();
    cache.set(c, v);
    return v;
  }
  const clamp = (x) => (x < 0 ? 0 : x > 255 ? 255 : Math.round(x));
  const css = (c, a = 1) => `rgba(${clamp(c[0])},${clamp(c[1])},${clamp(c[2])},${Math.max(0, Math.min(1, a))})`;

  /**
   * The colour of a surface facing `n` (unit, camera space).
   * @param {string|number[]} base  its own colour
   * @param {number[]} n            which way it faces
   * @param {string} [mat]          what it is made of
   * @param {number} [near]         0 = at the back of the scene, 1 = at the front
   * @param {number} [boost]        extra brightness (the part being read pulses a little)
   * @returns {number[]} [r, g, b]
   */
  function lit(base, n, mat, near = 0.6, boost = 1) {
    const c = rgb(base), m = matOf(mat);
    const d1 = Math.max(0, dot(n, KEY)), d2 = Math.max(0, dot(n, FILL));
    const k = (m.amb + m.kd * d1 + m.fill * d2) * (0.84 + 0.2 * near) * boost;
    const sp = m.ks * Math.pow(Math.max(0, dot(n, HALF)), m.shin);
    const edge = Math.pow(1 - Math.min(1, Math.abs(n[2])), 2.4) * m.rim;
    const t = m.tint || 0;
    const dark = VL.dark();
    const rimC = m.warm ? [255, 214, 190] : dark ? [190, 215, 255] : [255, 255, 255];
    return [0, 1, 2].map((j) => c[j] * k + (255 * (1 - t) + c[j] * 1.25 * t) * sp + rimC[j] * edge * (m.emit ? 0 : 0.8));
  }

  VL.light = { KEY, FILL, HALF, MATS, matOf, rgb, css, lit, unit, dot };
})();
