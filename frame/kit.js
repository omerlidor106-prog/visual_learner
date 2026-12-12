// Shared tools for every picture type inside the frame: the list of picture types
// (each one registers itself with VL.register), smooth movement between two states
// ("tweening"), named colours that suit light and dark screens, and formula drawing.
(function () {
  const VL = (window.VL = { plugins: {}, texts: {} });

  VL.register = (name, plugin) => { VL.plugins[name] = plugin; };

  VL.isHeb = (s) => /[֐-׿]/.test(String(s || ''));

  // The app's light/dark choice ('auto' follows the device). The app sends it.
  VL.theme = 'auto';
  // Dark or light is read from the colour the page really gives its text (VL.schemeEl, set by
  // the drawer), not only from the device setting: inside the Claude copy the page was drawn dark
  // while the device said light, so pictures came out dark on dark (Omer's screenshot, Dec 12).
  VL.schemeEl = null;
  let darkAt = -1e9, darkNow = false;
  const asked = () => (VL.theme === 'auto' ? matchMedia('(prefers-color-scheme: dark)').matches : VL.theme === 'dark');
  VL.textIsLight = () => {
    try {
      const el = VL.schemeEl || document.documentElement;
      const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(getComputedStyle(el).color || '');
      if (!m) return null;
      const [r, g, b] = [m[1], m[2], m[3]].map(Number);
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55;
    } catch (e) { return null; }
  };
  VL.dark = () => {
    const now = performance.now();
    if (now - darkAt < 400) return darkNow;
    darkAt = now;
    const seen = VL.textIsLight();
    darkNow = seen == null ? asked() : seen;
    return darkNow;
  };
  VL.darkAgain = () => { darkAt = -1e9; };

  // Level 1 pictures stand still: no moving dashes, blinking or travelling shapes.
  VL.still = false;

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

  // The next screen update, like requestAnimationFrame, but with a timer as a back-up: if the
  // page's screen updates stall (seen as a blank picture inside the Claude copy, Dec 12), the
  // picture still fades in and moves, at about 30 steps a second. VL.frames counts real ones.
  VL.frames = 0;
  VL.raf = (f) => {
    let done = false, timer = 0, id = 0;
    const run = (now) => { if (done) return; done = true; clearTimeout(timer); cancelAnimationFrame(id); f(typeof now === 'number' ? now : performance.now()); };
    id = requestAnimationFrame((now) => { VL.frames++; run(now); });
    if (!done) timer = setTimeout(() => run(performance.now()), 34);
    return () => { done = true; clearTimeout(timer); cancelAnimationFrame(id); };
  };

  /** Run step(u) for u from 0 to 1 over `ms`, smoothly. Returns a function that stops it. */
  VL.tween = (ms, step, done) => {
    const t0 = performance.now();
    let stop = null;
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / ms);
      step(VL.ease(u));
      if (u < 1) stop = VL.raf(tick);
      else if (done) done();
    };
    stop = VL.raf(tick);
    return () => stop && stop();
  };

  /** Draw a formula into an element (KaTeX), or show it as plain text if that fails. */
  // The AI sometimes wraps a formula in $…$, \(…\) or \[…\], or doubles every backslash.
  VL.cleanTex = (tex) => {
    let s = String(tex == null ? '' : tex).trim();
    if (/\\\\[A-Za-z]/.test(s) && !/(^|[^\\])\\[A-Za-z]/.test(s)) s = s.replace(/\\\\(?=[A-Za-z{}()[\]])/g, '\\');
    for (const [a, b] of [['$$', '$$'], ['$', '$'], ['\\[', '\\]'], ['\\(', '\\)']]) {
      if (s.startsWith(a) && s.endsWith(b) && s.length > a.length + b.length) { s = s.slice(a.length, -b.length).trim(); break; }
    }
    return s;
  };
  VL.tex = (el, tex, display = true) => {
    tex = VL.cleanTex(tex);
    try { katex.render(String(tex), el, { displayMode: display, throwOnError: false, strict: 'ignore', trust: false }); }
    catch (e) { el.textContent = tex; }
  };

  // ---- live values for "play with it" pictures (level 4) ----
  // A number in a picture may be written as "=expression" over the sliders' values, for
  // example "=40 + 30 * V". Texts may hold {name} (or {name:2} for 2 decimals). This is a
  // small calculator of its own: nothing in it can run code.
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, min: Math.min, max: Math.max,
    pow: Math.pow, log: Math.log, exp: Math.exp, round: Math.round, floor: Math.floor, ceil: Math.ceil, atan2: Math.atan2 };
  const CONST = { pi: Math.PI, e: Math.E };

  VL.calc = (expr, vars) => {
    const src = String(expr);
    let i = 0;
    const space = () => { while (i < src.length && /\s/.test(src[i])) i++; };
    const fail = () => { throw new Error('bad expression: ' + src); };
    const peek = () => { space(); return src[i]; };
    function primary() {
      const c = peek();
      if (c === '(') { i++; const v = add(); if (peek() !== ')') fail(); i++; return v; }
      if (c === '-') { i++; return -power(); }
      if (c === '+') { i++; return power(); }
      const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i));
      if (num) { i += num[0].length; return parseFloat(num[0]); }
      const name = /^[A-Za-z_][A-Za-z_0-9]*/.exec(src.slice(i));
      if (!name) fail();
      i += name[0].length;
      const n = name[0];
      if (peek() === '(') {
        if (!Object.prototype.hasOwnProperty.call(FN, n)) fail();
        i++;
        const args = [];
        if (peek() !== ')') { args.push(add()); while (peek() === ',') { i++; args.push(add()); } }
        if (peek() !== ')') fail();
        i++;
        return FN[n](...args);
      }
      if (vars && Object.prototype.hasOwnProperty.call(vars, n)) return +vars[n];
      if (Object.prototype.hasOwnProperty.call(CONST, n)) return CONST[n];
      fail();
    }
    function power() { const b = primary(); if (peek() === '^') { i++; return Math.pow(b, power()); } return b; }
    function mul() { let v = power(); for (;;) { const c = peek(); if (c === '*') { i++; v *= power(); } else if (c === '/') { i++; v /= power(); } else return v; } }
    function add() { let v = mul(); for (;;) { const c = peek(); if (c === '+') { i++; v += mul(); } else if (c === '-') { i++; v -= mul(); } else return v; } }
    const v = add();
    if (i < src.length && peek() !== undefined) fail();
    return Number.isFinite(v) ? v : 0;
  };

  const TEX_KEYS = new Set(['tex', 'sym', 'latex', 'formula', 'f']);
  /** A copy of a picture with every "=expression" and {name} filled in from `vars`. */
  VL.resolve = (x, vars) => {
    if (typeof x === 'string') {
      if (x[0] === '=') { try { return VL.calc(x.slice(1), vars); } catch (e) { return 0; } }
      if (x.indexOf('{') < 0) return x;
      return x.replace(/\{([A-Za-z_][A-Za-z_0-9]*)(?::(\d))?\}/g, (m, n, d) => {
        if (!vars || !(n in vars)) return m;
        const v = +vars[n];
        return d != null ? v.toFixed(+d) : String(Math.round(v * 1000) / 1000);
      });
    }
    if (Array.isArray(x)) return x.map((y) => VL.resolve(y, vars));
    // LaTeX keeps its own braces: in \frac{A}{d} the {d} is LaTeX, not the slider d (Omer's
    // screenshot, Dec 12: C = εA/d came out as C = εA/1 .5). Slider values go in plain texts only.
    if (x && typeof x === 'object') { const o = {}; for (const k in x) o[k] = TEX_KEYS.has(k) || (k === 'big' && x.tex === true) ? x[k] : VL.resolve(x[k], vars); return o; }
    return x;
  };

  VL.el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
})();
