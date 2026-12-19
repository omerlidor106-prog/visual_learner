// Picture type "circuit": a clean flat drawing of an electric circuit, of the very case the text
// talks about (Omer, Dec 19: "the text works an example with two resistors and the picture stays on a
// general circuit; show what is being talked about, in 2D if 3D is too heavy"). The AI only lists the
// parts and their numbers; this file lays them out, works out the current through and the voltage
// across every part (series and parallel), colours each wire by its voltage (orange at +, blue at -),
// and sends dots along the wires as fast as the current. It is turned into a diagram (diagram.js),
// so parts move smoothly from one step to the next and sliders change it at once.
//
// visual = { kind: 'circuit', V: 18 (the battery), name?: 'סוללה',
//   parts: [ { id, type: 'resistor' | 'bulb' | 'switch' | 'wire', R?, name?, open? },
//            { id, type: 'parallel', parts: [ ...one part per branch ] }, ... ]   (in order round the loop)
//   active?: id (the part being read: it glows),
//   calc?: false (hide the worked-out volts and amps until the text gets there; a step sets calc: true) }
(function () {
  const TOP = 88, SLOT = 104, GROUP = 146, BR = 110, BX = 40;

  const kindOf = (p) => {
    const t = String((p && (p.type || p.shape || p.kind)) || '').toLowerCase();
    if (/parallel|branch|מקביל/.test(t) || (Array.isArray(p.parts) && !/series/.test(t))) return 'parallel';
    if (/bulb|lamp|light|נורה/.test(t)) return 'bulb';
    if (/switch|key|מפסק|מתג/.test(t)) return 'switch';
    if (/wire|חוט/.test(t)) return 'wire';
    if (/batt|cell|source|סוללה/.test(t)) return 'battery';
    return 'resistor';
  };
  const num = (x, d) => (Number.isFinite(+x) ? +x : d);

  // Resistance of a part: an open switch is a break (Infinity), a closed one or a wire is 0.
  function resist(p) {
    const k = kindOf(p);
    if (k === 'switch') return p.open === true || p.closed === false ? Infinity : 0;
    if (k === 'wire') return 0;
    if (k === 'parallel') {
      const rs = (p.parts || []).map(resist);
      if (rs.some((r) => r === 0)) return 0;
      const g = rs.reduce((s, r) => s + (r === Infinity ? 0 : 1 / r), 0);
      return g > 0 ? 1 / g : Infinity;
    }
    return Math.max(0, num(p.R != null ? p.R : p.value, k === 'bulb' ? 10 : 1));
  }

  // The current through every part and the voltage across it: { id: { I, U } }.
  function solve(v, parts) {
    const V = num(v.V != null ? v.V : v.voltage, 0);
    const Rt = parts.reduce((s, p) => s + resist(p), 0);
    const I = Rt === Infinity ? 0 : Rt > 0 ? V / Rt : NaN; // NaN: a short circuit
    const out = {};
    let gapGiven = false; // with no current, the whole voltage stands across the first break
    const drop = (p, i) => {
      const R = resist(p);
      if (R === Infinity) { const U = gapGiven ? 0 : V; gapGiven = true; return U; }
      return i * R;
    };
    for (const p of parts) {
      const U = I === 0 ? (resist(p) === Infinity ? drop(p, 0) : 0) : drop(p, I);
      out[p.id] = { I, U };
      if (kindOf(p) === 'parallel') {
        const rs = (p.parts || []).map(resist);
        const shortAt = rs.indexOf(0);
        (p.parts || []).forEach((b, k) => {
          const ib = shortAt >= 0 ? (k === shortAt ? I : 0) : rs[k] === Infinity ? 0 : U / rs[k];
          out[b.id] = { I: ib, U };
        });
      }
    }
    return { V, I, out };
  }

  const fmt = (x) => {
    if (!Number.isFinite(x)) return '—';
    const a = Math.abs(x);
    return a >= 100 ? String(Math.round(x)) : a >= 10 ? x.toFixed(1).replace(/\.0$/, '') : String(+x.toFixed(2));
  };
  // a wire's colour by its voltage: orange at the battery's +, blue at its -
  function potColour(phi, V) {
    const u = V > 0 ? Math.max(0, Math.min(1, phi / V)) : 0;
    const a = [59, 130, 246], b = [234, 122, 47];
    return 'rgb(' + a.map((c, i) => Math.round(c + (b[i] - c) * u)).join(',') + ')';
  }

  function toDiagram(v, yard) {
    const ref = yard.I, refP = yard.P;
    let parts = (Array.isArray(v.parts) ? v.parts : Array.isArray(v.items) ? v.items : []).filter((p) => p && typeof p === 'object');
    parts = parts.map((p, i) => ({ ...p, id: String(p.id != null ? p.id : 'p' + i) }));
    // a battery written as one of the parts gives the circuit its voltage
    const bat = parts.find((p) => kindOf(p) === 'battery');
    if (bat) { v = { ...v, V: v.V != null ? v.V : num(bat.V != null ? bat.V : bat.value, 0), name: v.name || bat.name }; parts = parts.filter((p) => p !== bat); }
    parts.forEach((p) => { if (kindOf(p) === 'parallel') p.parts = (p.parts || []).filter(Boolean).map((b, k) => ({ ...b, id: String(b.id != null ? b.id : p.id + '_' + k) })); });
    const { V, I, out } = solve(v, parts);
    const dark = VL.dark();
    const ink = dark ? '#e6e9ef' : '#1f2933';
    const dotC = dark ? '#ffffff' : '#ffffff';
    const voltC = dark ? '#5eead4' : '#0f766e', ampC = dark ? '#fdba74' : '#c2410c';
    const items = [];
    const showCalc = v.calc !== false;
    const speed = (i) => (Number.isFinite(i) && ref > 0 ? Math.min(3, Math.abs(i) / ref) : 0);

    // where each part sits along the top wire
    let x = BX + 54;
    const slots = parts.map((p) => {
      const w = kindOf(p) === 'parallel' ? GROUP : SLOT;
      const s = { p, x0: x, x1: x + w };
      x += w;
      return s;
    });
    const right = x + 40;
    const depth = Math.max(0, ...parts.map((p) => (kindOf(p) === 'parallel' ? ((p.parts || []).length - 1) * BR : 0)));
    const BOT = TOP + Math.max(170, depth + 90);
    const mid = (TOP + BOT) / 2;

    const wire = (id, pts, phi, i) => {
      for (let k = 1; k < pts.length; k++) {
        const [a, b] = [pts[k - 1], pts[k]];
        if (a[0] === b[0] && a[1] === b[1]) continue;
        const seg = { x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
        items.push({ id: id + 'w' + k, shape: 'line', ...seg, stroke: potColour(phi, V), sw: 4 });
        items.push({ id: id + 'd' + k, shape: 'line', ...seg, stroke: dotC, sw: 4.5, dots: true, flow: speed(i), opacity: 0.95 });
      }
    };
    const label = (id, cx, cy, p, r, below) => {
      const k = kindOf(p);
      // the name and its value on two lines: a Hebrew name and a number on one line came out
      // in the wrong order ("Ω 3 נורה")
      const val = k === 'switch' || k === 'wire' ? '' : p.R != null || p.value != null ? fmt(resist(p)) + ' Ω' : '';
      items.push({ id: id + 'n', shape: 'text', x: cx, y: cy - (val ? 46 : 28), text: String(p.name || p.label || p.id), size: 17, weight: 700, color: ink, role: 'label' });
      if (val) items.push({ id: id + 'v', shape: 'text', x: cx, y: cy - 26, text: val, size: 15, weight: 600, color: ink, role: 'board' });
      if (showCalc && r && k !== 'wire') {
        const y = below ? cy + 32 : cy + 30;
        items.push({ id: id + 'u', shape: 'text', x: cx - 5, y, text: fmt(r.U) + ' V', size: 15, weight: 600, color: voltC, anchor: 'end', role: 'board' });
        items.push({ id: id + 'i', shape: 'text', x: cx + 5, y, text: fmt(r.I) + ' A', size: 15, weight: 600, color: ampC, anchor: 'start', role: 'board' });
      }
    };
    // one part drawn across [cx-28, cx+28] on the line y = cy
    const part = (p, cx, cy, phiIn, phiOut, r) => {
      const id = 'c' + p.id, k = kindOf(p);
      const on = String(v.active) === p.id;
      if (on) items.push({ id: id + 'h', shape: 'rect', x: cx - 40, y: cy - 22, w: 80, h: 44, r: 12, fill: 'hl', opacity: 0.55, glow: true });
        if (k === 'resistor') {
        const pts = [[cx - 28, cy]];
        for (let j = 0; j < 6; j++) pts.push([cx - 21 + j * 8.4, cy + (j % 2 ? 9 : -9)]);
        pts.push([cx + 28, cy]);
        items.push({ id: id + 'z', shape: 'path', d: 'M' + pts.map((q) => q.join(' ')).join(' L'), fill: 'none', stroke: on ? '#f59e0b' : ink, sw: 3 });
      } else if (k === 'bulb') {
        // brighter with more power; the first picture's power is the yardstick, so a slider shows it
        const P = r && Number.isFinite(r.I) ? r.I * r.U : 0;
        const lit = P > 1e-9 ? Math.min(1, 0.3 + (1.4 * P) / Math.max(refP, 1e-9)) : 0.06;
        items.push({ id: id + 'l1', shape: 'line', x1: cx - 28, y1: cy, x2: cx - 15, y2: cy, stroke: ink, sw: 3 });
        items.push({ id: id + 'l2', shape: 'line', x1: cx + 15, y1: cy, x2: cx + 28, y2: cy, stroke: ink, sw: 3 });
        items.push({ id: id + 'g', shape: 'circle', x: cx, y: cy, r: 15, fill: '#facc15', opacity: lit, glow: lit > 0.3, stroke: ink, sw: 2.5 });
        items.push({ id: id + 'x1', shape: 'line', x1: cx - 10, y1: cy - 10, x2: cx + 10, y2: cy + 10, stroke: ink, sw: 2 });
        items.push({ id: id + 'x2', shape: 'line', x1: cx - 10, y1: cy + 10, x2: cx + 10, y2: cy - 10, stroke: ink, sw: 2 });
      } else if (k === 'switch') {
        const open = resist(p) === Infinity;
        items.push({ id: id + 'l1', shape: 'line', x1: cx - 28, y1: cy, x2: cx - 20, y2: cy, stroke: potColour(phiIn, V), sw: 4 });
        items.push({ id: id + 'l2', shape: 'line', x1: cx + 20, y1: cy, x2: cx + 28, y2: cy, stroke: potColour(phiOut, V), sw: 4 });
        items.push({ id: id + 'arm', shape: 'line', x1: cx - 20, y1: cy, x2: cx + 18, y2: open ? cy - 20 : cy, stroke: ink, sw: 3.5 });
        items.push({ id: id + 'p1', shape: 'circle', x: cx - 20, y: cy, r: 4, fill: ink });
        items.push({ id: id + 'p2', shape: 'circle', x: cx + 20, y: cy, r: 4, fill: ink });
      } else {
        wire(id + 'm', [[cx - 28, cy], [cx + 28, cy]], phiIn, r && r.I);
      }
      label(id, cx, cy, p, r);
    };

    // the loop: battery (left side) -> top wire with the parts -> right side -> bottom -> battery
    let phi = V;
    items.push({ id: 'bt+', shape: 'line', x1: BX - 20, y1: mid - 7, x2: BX + 20, y2: mid - 7, stroke: ink, sw: 3 });
    items.push({ id: 'bt-', shape: 'line', x1: BX - 11, y1: mid + 7, x2: BX + 11, y2: mid + 7, stroke: ink, sw: 8 });
    items.push({ id: 'bts+', shape: 'text', x: BX - 30, y: mid - 14, text: '+', size: 18, weight: 700, color: potColour(V, V), role: 'board' });
    items.push({ id: 'bts-', shape: 'text', x: BX - 30, y: mid + 22, text: '−', size: 18, weight: 700, color: potColour(0, V), role: 'board' });
    if (v.name) items.push({ id: 'btn', shape: 'text', x: BX + 30, y: mid - 28, text: String(v.name), size: 16, weight: 700, color: ink, anchor: 'start', role: 'label' });
    items.push({ id: 'btv', shape: 'text', x: BX + 30, y: mid - 6, text: fmt(V) + ' V', size: 16, weight: 700, color: ink, anchor: 'start', role: 'board' });
    if (showCalc) items.push({ id: 'bti', shape: 'text', x: BX + 30, y: mid + 15, text: fmt(I) + ' A', size: 15, weight: 600, color: ampC, anchor: 'start', role: 'board' });
    if (String(v.active) === 'battery' || (bat && String(v.active) === String(bat.id))) items.push({ id: 'bth', shape: 'rect', x: BX - 26, y: mid - 24, w: 52, h: 48, r: 12, fill: 'hl', opacity: 0.55, glow: true });
    wire('up', [[BX, mid - 7], [BX, TOP], [slots.length ? slots[0].x0 : right, TOP]], V, I);

    slots.forEach((s, n) => {
      const r = out[s.p.id];
      const next = n + 1 < slots.length ? slots[n + 1].x0 : right;
      const after = phi - (r ? r.U : 0);
      if (kindOf(s.p) !== 'parallel') {
        const cx = (s.x0 + s.x1) / 2;
        wire('t' + n + 'a', [[s.x0, TOP], [cx - 28, TOP]], phi, I);
        part(s.p, cx, TOP, phi, after, r);
        wire('t' + n + 'b', [[cx + 28, TOP], [next, TOP]], after, I);
      } else {
        const gl = s.x0 + 14, gr = s.x1 - 14, cx = (gl + gr) / 2;
        const br = s.p.parts || [];
        wire('t' + n + 'a', [[s.x0, TOP], [gl, TOP]], phi, I);
        br.forEach((b, k) => {
          const y = TOP + k * BR, rb = out[b.id];
          if (k > 0) {
            wire('t' + n + 'L' + k, [[gl, y - BR], [gl, y]], phi, br.slice(k).reduce((S, q) => S + ((out[q.id] && out[q.id].I) || 0), 0));
            wire('t' + n + 'R' + k, [[gr, y], [gr, y - BR]], after, br.slice(k).reduce((S, q) => S + ((out[q.id] && out[q.id].I) || 0), 0));
          }
          wire('t' + n + 'b' + k + 'a', [[gl, y], [cx - 28, y]], phi, rb && rb.I);
          part(b, cx, y, phi, after, rb);
          wire('t' + n + 'b' + k + 'b', [[cx + 28, y], [gr, y]], after, rb && rb.I);
        });
        wire('t' + n + 'b', [[gr, TOP], [next, TOP]], after, I);
      }
      phi = after;
    });
    wire('back', [[right, TOP], [right, BOT], [BX, BOT], [BX, mid + 7]], 0, I);
    return { kind: 'diagram', view: [right + 24, BOT + 30], items };
  }

  // the current that counts as "normal speed" for the dots and the power that counts as "fully lit":
  // the first ones shown, so a slider that halves the current visibly halves the speed
  const refOf = (v) => {
    const ps = (Array.isArray(v.parts) ? v.parts : []).filter((p) => p && kindOf(p) !== 'battery');
    const bat = (Array.isArray(v.parts) ? v.parts : []).find((p) => p && kindOf(p) === 'battery');
    const V = num(v.V != null ? v.V : bat && (bat.V != null ? bat.V : bat.value), 0);
    const Rt = ps.reduce((s, p) => s + resist(p), 0);
    const I = Rt > 0 && Rt !== Infinity ? V / Rt : 0;
    return I > 0 ? { I, P: V * I } : { I: 1, P: Math.max(V, 1) };
  };
  const shapeOf = (v) => JSON.stringify((v.parts || []).map((p) => p && [p.id, kindOf(p), (p.parts || []).length]));

  VL.register('circuit', {
    mount(el, v) {
      let ref = refOf(v), shape = shapeOf(v);
      const inner = VL.plugins.diagram.mount(el, toDiagram(v, ref));
      return {
        update(nv, opt) {
          // a different circuit (a new example) sets a new normal speed; a slider does not
          if (shapeOf(nv) !== shape && !(opt && opt.instant)) { shape = shapeOf(nv); ref = refOf(nv); }
          return inner.update(toDiagram(nv, ref), opt);
        },
        zoom: (z) => inner.zoom(z),
        report: () => (inner.report ? inner.report() : {}),
        destroy: () => inner.destroy(),
      };
    },
  });
  VL.circuitSolve = (v) => solve(v, (v.parts || []).filter((p) => kindOf(p) !== 'battery')); // for the tests
})();
