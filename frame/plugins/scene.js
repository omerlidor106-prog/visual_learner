// Picture type "scene": a moment of a story, like a picture-book page (Omer, Dec 26). A place by day
// or night, people with moods who walk, talk and hold things, animals and objects.
// visual = { kind: 'scene', place, time?, weather?,
//   actors: [{ id, who | icon, name?, color?, hair?, skin?, wears?, x (0-100), row?: 'back', size?: 'small'|'big',
//     mood?, act?, say?, think?, holds?, changed? }],
//   props: [{ id, icon, x, y? (0-100), row?, size?, name? }], active?: id,
//   cast?: the story card's characters (js/ai/story.js): their look wins over what one answer says,
//     unless the actor is marked changed }
// The art is one SVG (story-places.js, story-people.js, the illustration library); names and bubbles
// are HTML over it, so they wrap. A new x makes an actor walk there. Looks and movement: story.css.
(function () {
  const S = VL.story;
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (t, cls) => { const n = document.createElementNS(NS, t); if (cls) n.setAttribute('class', cls); return n; };
  const LOOK = ['who', 'icon', 'color', 'hair', 'skin', 'wears', 'hat', 'cape'];
  const ACTS = { walk: 'walk', walking: 'walk', run: 'run', running: 'run', escape: 'run', flee: 'run', jump: 'jump', jumping: 'jump', wave: 'wave', waving: 'wave', greet: 'wave', point: 'point', pointing: 'point', give: 'point',
    sit: 'sit', sitting: 'sit', kneel: 'sit', sleep: 'sleep', sleeping: 'sleep', lie: 'sleep', lying: 'sleep', dance: 'dance', dancing: 'dance', shake: 'shake', shaking: 'shake', tremble: 'shake', fly: 'fly', flying: 'fly' };
  const actOf = (a) => ACTS[String(a.act || '').toLowerCase().trim()] || '';
  const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  const num = (x, d) => (Number.isFinite(+x) && x !== '' && x != null ? +x : d);

  /** The actor with the look the story card gives it. */
  function dressed(a, cast) {
    const c = (Array.isArray(cast) ? cast : []).find((p) => p && (same(p.id, a.id) || (a.name && same(p.name, a.name))));
    if (!c) return a;
    const out = { ...c, ...a, name: a.name || c.name };
    if (a.changed !== true) for (const k of LOOK) { if (c[k] != null) out[k] = c[k]; else if (k === 'who' || k === 'icon') delete out[k]; }
    return out;
  }

  /** Where everyone stands: x in the picture's units, kept apart and inside it. */
  function spread(list, W, gap) {
    const sorted = list.map((a, i) => ({ a, x: (num(a.x, ((i + 1) * 100) / (list.length + 1)) / 100) * W })).sort((p, q) => p.x - q.x);
    const lo = gap * 0.55, hi = W - gap * 0.55, g = Math.min(gap, sorted.length > 1 ? (hi - lo) / (sorted.length - 1) : gap);
    sorted.forEach((p, i) => { p.x = Math.max(i ? sorted[i - 1].x + g : lo, Math.min(hi, p.x)); });
    for (let i = sorted.length - 1; i >= 0; i--) sorted[i].x = Math.min(sorted[i].x, i + 1 < sorted.length ? sorted[i + 1].x - g : hi);
    return new Map(sorted.map((p) => [p.a, p.x]));
  }

  function mount(el, v) {
    const box = VL.el('div', 'vl-scene');
    el.appendChild(box);
    const svg = svgEl('svg', 'vl-svg');
    const back = svgEl('g'), far = svgEl('g'), near = svgEl('g'), boat = svgEl('g'), front = svgEl('g', 'front');
    svg.append(back, far, near, boat, front);
    const over = VL.el('div', 'over');
    box.append(svg, over);
    let cur = v, W = 0, H = 0, placeSig = '', where = '';
    const shown = new Map(); // id -> { g, turn, pose, art, sig, x, tag }

    function measure() {
      const w = box.clientWidth || 400, h = box.clientHeight || 300;
      const nw = Math.max(250, Math.min(640, (300 * w) / h)), nh = (nw * h) / w;
      if (Math.abs(nw - W) < 1 && Math.abs(nh - H) < 1) return false;
      W = nw; H = nh;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      return true;
    }

    function drawPlace(resized) {
      const sig = [cur.place, cur.time, cur.weather].join('|');
      if (sig === placeSig && !resized) return;
      const first = !placeSig || resized;
      placeSig = sig;
      const g = svgEl('g', first ? 'place' : 'place fresh');
      where = S.place(g, cur, W, H);
      const olds = Array.from(back.childNodes);
      back.appendChild(g);
      if (first) olds.forEach((o) => o.remove()); else setTimeout(() => olds.forEach((o) => o.remove()), 700);
      front.textContent = '';
      if (where !== 'in') S.weather(front, cur.weather, W, H);
    }

    /** One actor or prop: made once, then moved and re-dressed. */
    function put(a, x, y, k, isProp) {
      const id = (isProp ? 'p:' : 'a:') + a.id;
      let r = shown.get(id);
      const born = !r;
      if (!r) {
        r = { g: svgEl('g'), turn: svgEl('g', 'turn'), pose: svgEl('g'), sig: '', tag: null };
        r.g.appendChild(r.turn); r.turn.appendChild(r.pose);
        shown.set(id, r);
      }
      const layer = a.row === 'back' || (isProp && a.y != null) ? far : near;
      if (r.g.parentNode !== layer) layer.appendChild(r.g);
      const person = !isProp && S.isPerson(a);
      const name = VL.icons.nameOf(a.icon);
      const sig = JSON.stringify([LOOK.map((f) => a[f]), a.mood, a.holds, isProp]);
      if (sig !== r.sig) {
        r.sig = sig;
        r.pose.textContent = '';
        const art = svgEl('g');
        if (person) art.innerHTML = S.person(a, actOf(a) === 'sleep' ? 'tired' : a.mood);
        else {
          const body = isProp ? '' : S.animal(name);
          if (body) { art.innerHTML = body; const head = svgEl('g', 'head'); art.appendChild(head); VL.icons.into(head, name, S.headBox); }
          else if (name) VL.icons.into(art, name, isProp ? [-20, -40, 40] : [-33, -64, 66]);
          else { const t = svgEl('text'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('y', -6); t.setAttribute('font-size', isProp ? 30 : 48); t.textContent = VL.isHeb(a.icon) || /[a-z]/i.test(a.icon || '') ? '' : String(a.icon || ''); art.appendChild(t); }
        }
        r.pose.appendChild(art);
        const holds = !isProp && VL.icons.nameOf(a.holds);
        if (holds) { const h = svgEl('g', 'held'); r.pose.appendChild(h); VL.icons.into(h, holds, person ? [7, -S.height(a) * 0.31 - 14, 24] : [-48, -34, 22]); }
        if (!isProp && !person && a.mood && FACE[S.mood(a.mood)]) { const h = svgEl('g', 'moodmark'); r.pose.appendChild(h); VL.icons.into(h, FACE[S.mood(a.mood)], [14, -84, 22]); }
      }
      const from = born ? x : r.x;
      const dist = Math.abs(x - from);
      const secs = VL.still || dist < 2 ? 0 : Math.max(0.7, Math.min(2.4, dist / 95));
      const act = isProp ? '' : actOf(a) || (secs ? 'walk' : '');
      r.x = x;
      r.g.style.transition = secs ? `transform ${secs}s ease-in-out, opacity .5s` : 'opacity .5s';
      r.g.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(3)})`;
      // the library's animals look to the left: they turn when they go right
      if (!isProp && !person && dist > 2) r.turn.style.transform = x > from ? 'scaleX(-1)' : '';
      r.g.setAttribute('class', (isProp ? 'thing' : 'actor') + (born ? ' born' : '') + (cur.active != null && [].concat(cur.active).some((z) => same(z, a.id)) ? ' lit' : ''));
      clearTimeout(r.timer);
      const go = (c) => r.pose.setAttribute('class', 'pose ' + (person ? 'person ' : 'beast ') + c);
      go(act);
      // whoever only walked over stands still on arrival
      if (secs && (act === 'walk' || act === 'run')) r.timer = setTimeout(() => go(''), secs * 1000);
      return { id, height: (person ? S.height(a) : isProp ? 40 : S.animal(name) ? 74 : 66) * k * (act === 'sleep' ? 0.45 : act === 'sit' ? 0.85 : 1), secs };
    }
    const BOATS = ['canoe', 'sailboat', 'speedboat', 'ship'];
    const FACE = { happy: 'smiling-face-with-smiling-eyes', sad: 'pensive-face', crying: 'loudly-crying-face', angry: 'angry-face', scared: 'fearful-face', surprised: 'face-with-open-mouth', love: 'smiling-face-with-heart-eyes', tired: 'tired-face', thinking: 'thinking-face' };

    function draw(nv) {
      cur = nv;
      const resized = measure();
      drawPlace(resized);
      const actors = (Array.isArray(nv.actors) ? nv.actors : []).filter((a) => a && a.id != null).slice(0, 7).map((a) => dressed(a, nv.cast));
      const props = (Array.isArray(nv.props) ? nv.props : []).filter((p) => p && p.id != null && p.icon).slice(0, 8)
        .filter((p) => where !== 'sea' || !actors.length || !BOATS.includes(VL.icons.nameOf(p.icon))); // at sea the app draws the boat itself
      const flying = (a) => actOf(a) === 'fly';
      const afloat = where === 'sea' && actors.some((a) => a.row !== 'back' && !flying(a) && S.isPerson(a));
      const size = (a) => (a.size === 'big' ? 1.3 : a.size === 'small' ? 0.7 : 1);
      const base = Math.min(1.25, (H * 0.44) / 108, W / 250);
      const seen = new Set();
      const bubbles = [];
      let x0 = W, x1 = 0;
      const labels = [];
      for (const [list, isProp] of [[props, true], [actors, false]]) {
        for (const row of ['back', 'front']) {
          const mine = list.filter((a) => (a.row === 'back') === (row === 'back'));
          const k0 = base * (row === 'back' ? 0.72 : 1);
          const y0 = H * (row === 'back' ? 0.72 : 0.89);
          const at = isProp ? new Map(mine.map((a, i) => [a, (Math.max(4, Math.min(96, num(a.x, 20 + i * 22))) / 100) * W])) : spread(mine, W, 58 * k0);
          for (const a of mine) {
            const x = at.get(a), k = k0 * size(a);
            const y = isProp && a.y != null ? Math.max(20, (Math.min(100, num(a.y, 50)) / 100) * H) + 20 * k : flying(a) ? y0 - H * 0.24 : y0 + (isProp ? 6 : 0);
            const r = put(a, x, y, k, isProp);
            seen.add(r.id);
            if (!isProp && row === 'front' && !flying(a)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
            if (a.name) labels.push({ x, y, text: a.name, secs: r.secs, id: r.id });
            if (!isProp && (a.say || a.think)) bubbles.push({ x, y: y - r.height, text: String(a.say || a.think), think: !a.say, secs: r.secs });
          }
        }
      }
      for (const [id, r] of shown) if (!seen.has(id)) { shown.delete(id); clearTimeout(r.timer); r.g.style.opacity = '0'; setTimeout(() => r.g.remove(), 500); }
      boat.textContent = '';
      if (afloat) S.boat(boat, x0 - 52 * base, x1 + 52 * base, H * 0.89 - 24 * base);
      drawWords(labels, bubbles);
    }

    function drawWords(labels, bubbles) {
      over.textContent = '';
      const pw = box.clientWidth || 400, s = pw / W;
      const place = (n, x) => { const w = n.offsetWidth || 60, l = Math.max(4, Math.min(pw - w - 4, x * s - w / 2)); n.style.left = l + 'px'; return [l, l + w]; };
      for (const l of labels) {
        const n = VL.el('div', 'nm', l.text);
        n.style.animationDelay = l.secs + 's';
        over.appendChild(n);
        place(n, l.x);
        n.style.top = l.y * s + 3 + 'px';
      }
      const placed = [];
      for (const b of bubbles.slice(0, 3)) {
        const n = VL.el('div', 'bub' + (b.think ? ' think' : ''), b.text);
        n.setAttribute('dir', 'auto');
        n.style.animationDelay = b.secs * 0.8 + 's';
        over.appendChild(n);
        const [x0, x1] = place(n, b.x);
        const h = n.offsetHeight || 30;
        let top = b.y * s - h - 12;
        for (const o of placed) if (x0 < o.x1 + 6 && x1 > o.x0 - 6 && top < o.y1 + 6 && top + h > o.y0 - 6) top = o.y0 - h - 8;
        top = Math.max(4, top);
        n.style.top = top + 'px';
        n.style.setProperty('--tail', Math.max(12, Math.min(x1 - x0 - 12, b.x * s - x0)) + 'px');
        placed.push({ x0, x1, y0: top, y1: top + h });
      }
    }

    draw(v);
    let size = box.clientWidth + 'x' + box.clientHeight;
    // only a new size draws again; the first time also once the fonts gave the bubbles their real width
    const watch = VL.concept.watch(box, () => { const now = box.clientWidth + 'x' + box.clientHeight; if (now !== size) { size = now; draw(cur); } });
    return {
      update: draw,
      report: () => ({ place: cur.place, time: cur.time, actors: (cur.actors || []).map((a) => a.id + '@' + a.x), props: (cur.props || []).length }),
      destroy() { watch.stop(); for (const r of shown.values()) clearTimeout(r.timer); },
    };
  }
  VL.register('scene', { mount });
})();
