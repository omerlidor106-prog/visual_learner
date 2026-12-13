// Icons for the pictures (Omer, Dec 13: "beautiful, polished visuals across all of life, like the
// range of emoji in WhatsApp"). About 460 flat colour illustrations in ten packs by domain
// (science, life, earth, history, economy, general, body, tech, food, arts; frame/icons/<pack>.js, made by
// tools/build-icons.mjs from Microsoft's Fluent Emoji, MIT, plus a few of our own). The AI picks an
// icon by its name ("dna", "classical-building", "capacitor"); an emoji it writes instead is turned
// into the same icon when the packs have it. A pack is loaded only the first time a picture needs one
// of its icons, so the app stays light. frame/icons/index.js (loaded first) says which pack holds
// which name.
//   VL.icons.nameOf(x)       the catalog name for a name, a "pack:name" or an emoji, or ''
//   VL.icons.put(el, x)      draw icon x into element el (an <svg> is added); false if x is unknown
//   VL.icons.into(g, x, box) draw icon x into an SVG group g, fitted into box [x, y, size]
//   VL.icons.add(pack, map)  called by a pack file when it has loaded
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const idx = VL.iconIndex || { home: {}, emoji: {} };
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const packs = {}; // pack -> { name: inner SVG }
  const waiting = {}; // pack -> [callbacks]
  const failed = {};

  function nameOf(x) {
    if (x == null) return '';
    let s = String(x).trim();
    if (!s) return '';
    if (own(idx.home, s)) return s;
    const low = s.toLowerCase().replace(/^[a-z]+:/, '').replace(/[\s_]+/g, '-');
    if (own(idx.home, low)) return low;
    const em = s.replace(/️/g, '');
    if (own(idx.emoji, em)) return idx.emoji[em];
    // a skin-tone or gender variant of an emoji: try its first character alone
    const first = Array.from(em)[0];
    if (first && own(idx.emoji, first)) return idx.emoji[first];
    return '';
  }

  function load(pack, done) {
    if (packs[pack]) { done(true); return; }
    if (failed[pack]) { done(false); return; }
    (waiting[pack] = waiting[pack] || []).push(done);
    if (waiting[pack].length > 1) return;
    try {
      const s = document.createElement('script');
      s.src = 'icons/' + pack + '.js';
      s.onerror = () => { failed[pack] = true; const w = waiting[pack] || []; delete waiting[pack]; w.forEach((f) => f(false)); };
      (document.head || document.documentElement).appendChild(s);
    } catch (e) { failed[pack] = true; delete waiting[pack]; done(false); }
  }

  /** Fill an SVG element with icon `name` as soon as its pack is here. */
  function fill(svgNode, name) {
    const pack = idx.home[name];
    load(pack, (ok) => {
      if (!ok || !packs[pack] || !own(packs[pack], name)) return;
      try { svgNode.innerHTML = packs[pack][name]; } catch (e) { /* stays empty */ }
      svgNode.setAttribute('data-ready', '1');
    });
  }

  VL.icons = {
    nameOf,
    has: (x) => !!nameOf(x),
    add(pack, map) {
      packs[pack] = map || {};
      const w = waiting[pack] || [];
      delete waiting[pack];
      w.forEach((f) => { try { f(true); } catch (e) { /* one icon failing leaves the rest */ } });
    },
    put(el, x) {
      const name = nameOf(x);
      if (!name) return false;
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 32 32');
      svg.setAttribute('class', 'vl-ico');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('data-icon', name);
      el.appendChild(svg);
      fill(svg, name);
      return true;
    },
    into(g, x, box) {
      const name = nameOf(x);
      if (!name) return false;
      const [bx, by, size] = box;
      const k = size / 32;
      const inner = document.createElementNS(NS, 'g');
      inner.setAttribute('transform', `translate(${bx},${by}) scale(${k})`);
      inner.setAttribute('data-icon', name);
      g.appendChild(inner);
      fill(inner, name);
      return true;
    },
    loaded: () => Object.keys(packs),
  };
})();
