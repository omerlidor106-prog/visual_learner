// Shared tools for every picture type inside the frame: the list of picture types
// (each one registers itself with VL.register), smooth movement between two states
// ("tweening"), named colours that suit light and dark screens, and formula drawing.
(function () {
  const VL = (window.VL = { plugins: {}, texts: {} });

  VL.register = (name, plugin) => { VL.plugins[name] = plugin; };

  VL.isHeb = (s) => /[֐-׿]/.test(String(s || ''));

  VL.dark = () => matchMedia('(prefers-color-scheme: dark)').matches;

  // Named colours a plan can use; anything else is taken as a CSS colour as written.
  const NAMED = {
    ink: ['#16181d', '#e8ebf0'], mute: ['#7a8390', '#9aa3b0'], line: ['#c9ced6', '#3a414c'],
    acc: ['#1d3fb8', '#7ea2ff'], plus: ['#d6453d', '#ff7b72'], minus: ['#2f6fdf', '#6ea8ff'],
    field: ['#e0a100', '#ffd23f'], metal: ['#9aa4b2', '#7d8896'], insulator: ['#c8b6ff', '#6d5aa8'],
    water: ['#3b9be0', '#4aa8f0'], green: ['#1f9d55', '#4cd38a'], battery: ['#3a3f47', '#c9ced6'],
    paper: ['#ffffff', '#1c2027'], hl: ['#fff4b3', '#5c5222'],
  };
  VL.color = (c) => (NAMED[c] ? NAMED[c][VL.dark() ? 1 : 0] : c || NAMED.ink[VL.dark() ? 1 : 0]);

  VL.ease = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

  /** Blend two values (numbers, or lists of numbers) at u in [0, 1]. Other values switch at the end. */
  VL.mix = (a, b, u) => {
    if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => VL.mix(x, b[i], u));
    return u < 1 ? a : b;
  };

  /** Run step(u) for u from 0 to 1 over `ms`, smoothly. Returns a function that stops it. */
  VL.tween = (ms, step, done) => {
    const t0 = performance.now();
    let id = 0;
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / ms);
      step(VL.ease(u));
      if (u < 1) id = requestAnimationFrame(tick);
      else if (done) done();
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  };

  /** Draw a formula into an element (KaTeX), or show it as plain text if that fails. */
  VL.tex = (el, tex, display = true) => {
    try { katex.render(String(tex), el, { displayMode: display, throwOnError: false, strict: 'ignore', trust: false }); }
    catch (e) { el.textContent = tex; }
  };

  VL.el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
})();
