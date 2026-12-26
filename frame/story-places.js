// The places of a story scene (frame/plugins/scene.js): sky by the time of day, hills, sea or a room,
// and what stands in the back (trees, houses, furniture), some of it from the illustration library.
//   VL.story.place(g, { place, time, weather }, W, H)  draws into the SVG group g; the ground starts at H * .62
//   VL.story.weather(g, weather, W, H)                 rain, snow, fog or wind, in front of everything
(function () {
  const S = VL.story;
  const NS = 'http://www.w3.org/2000/svg';
  const G = (parent, html, cls) => { const g = document.createElementNS(NS, 'g'); if (cls) g.setAttribute('class', cls); if (html) g.innerHTML = html; parent.appendChild(g); return g; };
  const word = (x) => String(x == null ? '' : x).toLowerCase().replace(/[^a-z]/g, '');

  // sky top, sky bottom, a veil over everything (the light of that hour)
  const TIME = {
    morning: ['#8ecbf2', '#fdebc8', ''], day: ['#6fb9ee', '#d9f0fb', ''], evening: ['#5d5a9a', '#f7a873', 'rgba(96,40,90,.16)'], night: ['#141c3d', '#3a4a7c', 'rgba(14,20,58,.4)'],
  };
  const TIMES = { morning: 'morning', dawn: 'morning', sunrise: 'morning', evening: 'evening', sunset: 'evening', dusk: 'evening', night: 'night', midnight: 'night' };
  const timeOf = (t) => TIMES[word(t)] || 'day';
  const WEATHER = { rain: 'rain', rainy: 'rain', drizzle: 'rain', storm: 'storm', stormy: 'storm', thunder: 'storm', thunderstorm: 'storm', snow: 'snow', snowy: 'snow', fog: 'fog', foggy: 'fog', mist: 'fog', wind: 'wind', windy: 'wind', clouds: 'clouds', cloudy: 'clouds' };
  const weatherOf = (w) => WEATHER[word(w)] || 'clear';

  // hill colours (far, near), ground, and [illustration, x %, size, how far down from the horizon] in the back
  const T = (n) => (i) => n[i % n.length];
  const row = (names, xs, size, dy = 0) => xs.map((x, i) => [T(names)(i), x, size * (i % 2 ? 0.86 : 1), dy + (i % 3) * 3]);
  const OUT = {
    forest: { far: '#5f9a78', near: '#47825c', ground: '#5c9150', back: [...row(['evergreen-tree'], [4, 20, 36, 52, 68, 84, 98], 86), ...row(['deciduous-tree', 'evergreen-tree'], [-2, 13, 88, 102], 128, 16)] },
    field: { far: '#a8cf8a', near: '#8fbf6b', ground: '#7fb35a', back: [...row(['deciduous-tree'], [10, 92], 62), ...row(['blossom', 'sunflower'], [22, 40, 66, 80], 15, 26)] },
    garden: { far: '#a8cf8a', near: '#8fbf6b', ground: '#7fb35a', back: [['house', 84, 84, 4], ['deciduous-tree', 12, 104, 8], ...row(['tulip', 'rose', 'sunflower'], [30, 38, 46, 60, 68], 24, 16)] },
    village: { far: '#a9c98c', near: '#8ab56d', ground: '#c2a877', back: [['house', 12, 76, 4], ['hut', 34, 58, 0], ['deciduous-tree', 48, 60, 2], ['house-with-garden', 68, 72, 3], ['house', 92, 82, 6]] },
    city: { ground: '#8d939c', line: 1, city: 1, back: [] },
    street: { ground: '#8d939c', line: 1, back: [['house', 8, 92, 6], ['convenience-store', 32, 78, 4], ['house', 55, 88, 6], ['deciduous-tree', 74, 74, 8], ['department-store', 94, 96, 6]] },
    road: { far: '#a9c98c', near: '#8ab56d', ground: '#b79f78', back: row(['deciduous-tree'], [8, 90], 70) },
    beach: { sea: 1, ground: '#ecd6a0', back: [['sailboat', 74, 34, -4], ['spiral-shell', 14, 15, 40]] },
    sea: { sea: 2, ground: '#2f7fb8', back: [['desert-island', 88, 50, 2]] },
    river: { far: '#8fbd7d', near: '#74a861', ground: '#6da35a', river: 1, back: row(['deciduous-tree', 'evergreen-tree'], [6, 20, 94], 76) },
    mountains: { peaks: 1, far: '#8fb583', near: '#7fa770', ground: '#83a873', back: [['evergreen-tree', 8, 44, 10], ['evergreen-tree', 92, 52, 14]] },
    desert: { far: '#ecc98c', near: '#e2b56f', ground: '#dcab63', back: [['cactus', 12, 48, 8], ['cactus', 88, 60, 12]] },
    snow: { far: '#dfe9f3', near: '#cddceb', ground: '#eef4fa', back: row(['evergreen-tree'], [6, 22, 78, 94], 80) },
    castle: { far: '#a9c98c', near: '#8ab56d', ground: '#7fa964', back: [['castle', 62, 160, 10], ['evergreen-tree', 10, 80, 8], ['evergreen-tree', 24, 64, 4]] },
    temple: { far: '#e0cda0', near: '#d2ba86', ground: '#cfb789', back: [['classical-building', 56, 160, 8]] },
    cave: { cave: 1, ground: '#57504e', back: [['rock', 10, 44, 14], ['rock', 92, 56, 16]] },
    space: { space: 1, ground: '#8f93a5', back: [['ringed-planet', 82, 54, -110], ['globe-showing-europe-africa', 14, 44, -96]] },
    sky: { ground: '', back: [['cloud', 18, 78, 40], ['cloud', 76, 96, 62], ['cloud', 48, 56, 6]] },
  };
  const IN = {
    room: { wall: '#ead9bd', floor: '#a9784f', back: [['couch-and-lamp', 80, 84, 20], ['potted-plant', 8, 48, 16], ['framed-picture', 52, 36, -74]] },
    kitchen: { wall: '#dfe8dc', floor: '#b98f68', back: [['cooking', 86, 40, 2], ['steaming-bowl', 70, 30, 2], ['teacup-without-handle', 58, 20, 0], ['mantelpiece-clock', 52, 28, -80]], table: 1 },
    bedroom: { wall: '#d8d6ea', floor: '#9b7a63', back: [['bed', 80, 104, 24], ['teddy-bear', 50, 24, 20], ['framed-picture', 54, 30, -78]] },
    classroom: { wall: '#e6ead4', floor: '#b48f66', board: 1, back: [['books', 8, 36, 16], ['globe-showing-europe-africa', 92, 34, 14]] },
    office: { wall: '#dde4ea', floor: '#8c8f98', back: [['desktop-computer', 82, 46, 2], ['potted-plant', 8, 44, 16], ['calendar', 52, 28, -78]], table: 1 },
    hospital: { wall: '#dcecee', floor: '#a9bcc0', back: [['bed', 80, 100, 24], ['stethoscope', 52, 28, -76]] },
    shop: { wall: '#f0e0c6', floor: '#a9845c', back: [['red-apple', 60, 20, 0], ['bread', 70, 26, 0], ['cheese-wedge', 80, 24, 0], ['glass-of-milk', 90, 24, 0], ['label', 52, 26, -80]], table: 1 },
    palace: { wall: '#7e4a68', floor: '#c9a66b', columns: 1, back: [['chair', 50, 58, 14]] },
  };
  const ALIAS = { woods: 'forest', jungle: 'forest', wood: 'forest', meadow: 'field', farm: 'field', hill: 'field', hills: 'field', battlefield: 'field', park: 'garden', yard: 'garden', town: 'village', market: 'street', square: 'street', path: 'road',
    ocean: 'sea', boat: 'sea', ship: 'sea', shore: 'beach', coast: 'beach', harbor: 'beach', lake: 'river', stream: 'river', bridge: 'river', mountain: 'mountains', winter: 'snow', tower: 'castle', house: 'room', home: 'room', hut: 'room', cottage: 'room', cabin: 'room', livingroom: 'room', inside: 'room', restaurant: 'shop', store: 'shop', cafe: 'shop', inn: 'shop',
    school: 'classroom', library: 'classroom', court: 'palace', throneroom: 'palace', hall: 'palace', moon: 'space', heaven: 'sky', clouds: 'sky', church: 'temple', synagogue: 'temple', ruins: 'temple', tunnel: 'cave', prison: 'cave', dungeon: 'cave', workshop: 'office', tent: 'desert' };

  const id = () => 'sg' + (S.n = (S.n || 0) + 1);
  const grad = (i, a, b) => `<defs><linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const icon = (g, name, x, y, size, cls) => { const h = G(g, '', cls); VL.icons.into(h, name, [x - size / 2, y - size, size]); return h; };

  function sky(g, t, w, W, H, seed) {
    const [a, b] = TIME[t];
    const i = id();
    const dull = w === 'rain' || w === 'storm' || w === 'fog' || w === 'snow';
    G(g, grad(i, a, b) + `<rect width="${W}" height="${H}" fill="url(#${i})"/>` + (dull ? `<rect width="${W}" height="${H}" fill="${t === 'night' ? '#1b2136' : '#8b97a6'}" opacity="${w === 'storm' ? 0.7 : 0.5}"/>` : ''));
    if (t === 'night' && !dull) {
      let s = '';
      for (let k = 0; k < 26; k++) s += `<circle class="star s${k % 3}" cx="${((k * 73 + seed) % 100) / 100 * W}" cy="${((k * 37) % 50) / 100 * H}" r="${k % 4 ? 0.9 : 1.6}" fill="#fff"/>`;
      G(g, s);
    }
    if (!dull) icon(g, t === 'night' ? 'crescent-moon' : 'sun', W * (t === 'evening' ? 0.2 : t === 'morning' ? 0.16 : 0.86), H * (t === 'evening' ? 0.6 : t === 'morning' ? 0.44 : 0.24), t === 'evening' ? 52 : 38);
    if (w !== 'clear' || t === 'day') for (const [x, y, z, c] of w === 'clear' ? [[0.3, 0.2, 40, 'a']] : [[0.12, 0.2, 62, 'a'], [0.42, 0.25, 76, 'b'], [0.72, 0.19, 66, 'a']]) icon(g, 'cloud', W * x, H * y + 14, z, 'cloud ' + c);
  }
  const hills = (W, y, amp, n, k) => { let d = `M0 ${y}`; for (let i = 0; i < n; i++) { const w = W / n; d += ` q${w / 2} ${-amp * (1 + ((i + k) % 2) * 0.7)} ${w} 0`; } return d + ` V${y + 60} H0z`; };

  function outside(g, p, o, W, H) {
    const hy = H * 0.62, t = timeOf(o.time), w = weatherOf(o.weather);
    if (p.space) G(g, `<rect width="${W}" height="${H}" fill="#10142b"/>` + Array.from({ length: 40 }, (_, k) => `<circle class="star s${k % 3}" cx="${((k * 61) % 100) / 100 * W}" cy="${((k * 29) % 62) / 100 * H}" r="${k % 5 ? 0.9 : 1.7}" fill="#fff"/>`).join(''));
    else if (p.cave) G(g, `<rect width="${W}" height="${H}" fill="#3a3436"/><path d="M${W * 0.3} ${hy}Q${W * 0.32} ${H * 0.2} ${W * 0.55} ${H * 0.18}Q${W * 0.78} ${H * 0.2} ${W * 0.8} ${hy}z" fill="${TIME[t][1]}" opacity=".85"/><path d="M0 0H${W}V${H * 0.14}L${W * 0.86} ${H * 0.07}L${W * 0.74} ${H * 0.18}L${W * 0.6} ${H * 0.06}L${W * 0.42} ${H * 0.14}L${W * 0.28} ${H * 0.06}L${W * 0.12} ${H * 0.2}L0 ${H * 0.1}z" fill="#2a2527"/>`);
    else sky(g, t, w, W, H, 11);
    if (p.city) G(g, Array.from({ length: Math.ceil(W / 38) }, (_, k) => {
      const h = 70 + ((k * 47) % 80), x = k * 38, lit = t === 'night' || t === 'evening' ? '#ffd76a' : '#dfe9f2';
      let s = `<rect x="${x}" y="${hy - h}" width="35" height="${h}" fill="${['#8798ab', '#a08f97', '#7d8ea0', '#9aa3ad'][k % 4]}"/>`;
      for (let y = hy - h + 9; y < hy - 14; y += 16) for (const c of [7, 20]) if ((k * 3 + y * 7 + c) % 5 > 1) s += `<rect x="${x + c}" y="${y}" width="8" height="8" fill="${lit}"/>`;
      return s;
    }).join(''));
    if (p.peaks) G(g, [[0.02, 0.36, 0.3], [0.3, 0.17, 0.34], [0.62, 0.3, 0.3], [0.9, 0.14, 0.36]].map(([x, top, half], k) => {
      const X = W * x, T0 = H * top, B = hy + 6, hw = W * half, s = (B - T0) * 0.3, dx = (hw * s) / (B - T0);
      return `<path d="M${X - hw} ${B}L${X} ${T0}L${X + hw} ${B}z" fill="${k % 2 ? '#7c879b' : '#8f99ab'}"/><path d="M${X} ${T0}L${X + hw} ${B}H${X + hw * 0.2}z" fill="#0001"/>`
        + `<path d="M${X} ${T0}L${X + dx} ${T0 + s}L${X + dx * 0.35} ${T0 + s * 0.75}L${X} ${T0 + s * 1.15}L${X - dx * 0.4} ${T0 + s * 0.8}L${X - dx} ${T0 + s}z" fill="#f4f7fb"/>`;
    }).join(''));
    if (p.far) G(g, `<path d="${hills(W, hy - 8, 34, 3, 0)}" fill="${p.far}"/><path d="${hills(W, hy + 4, 22, 4, 1)}" fill="${p.near}"/>`);
    if (p.sea) {
      const deep = p.sea === 2 ? H : hy + 26;
      G(g, `<rect y="${hy - 22}" width="${W}" height="${deep - hy + 22}" fill="#3f97cf"/>`);
      for (let r = 0; r < (p.sea === 2 ? 5 : 2); r++) {
        let d = ''; for (let x = -40; x < W + 40; x += 40) d += `M${x} ${hy - 8 + r * 24}q10-7 20 0t20 0`;
        G(g, `<path d="${d}" fill="none" stroke="#d5effc" stroke-width="2" opacity=".65"/>`, 'wave ' + (r % 2 ? 'b' : 'a'));
      }
    }
    if (p.ground && p.sea !== 2) { const y = p.sea ? hy + 22 : hy; G(g, `<path d="M0 ${y + 6}Q${W * 0.3} ${y - 5} ${W * 0.6} ${y + 3}T${W} ${y}V${H}H0z" fill="${p.ground}"/>`); }
    if (p.river) G(g, `<path d="M${W * 0.62} ${hy + 1}Q${W * 0.5} ${hy + 22} ${W * 0.74} ${hy + 44}T${W * 0.72} ${H}H${W}V${hy + 60}Q${W * 0.72} ${hy + 26} ${W * 0.7} ${hy}z" fill="#4aa3d8"/>`);
    if (p.line) G(g, `<rect y="${hy}" width="${W}" height="10" fill="#b9bec6"/><path d="M0 ${H * 0.8}H${W}" stroke="#f3f0df" stroke-width="3" stroke-dasharray="22 18" opacity=".7"/>`);
  }
  function inside(g, p, o, W, H) {
    const hy = H * 0.62, t = timeOf(o.time);
    G(g, `<rect width="${W}" height="${H}" fill="${p.wall}"/><rect y="${hy}" width="${W}" height="${H - hy}" fill="${p.floor}"/><rect y="${hy - 5}" width="${W}" height="6" fill="#0002"/>`);
    if (p.columns) G(g, [0.06, 0.28, 0.72, 0.94].map((x) => `<rect x="${W * x - 11}" width="22" height="${hy}" fill="#e6d3b4"/><rect x="${W * x - 15}" y="${hy - 8}" width="30" height="9" fill="#cdb68f"/>`).join('') + `<path d="M${W * 0.34} ${H}L${W * 0.44} ${hy}H${W * 0.56}L${W * 0.66} ${H}z" fill="#a5303a"/>`);
    else if (p.board) G(g, `<rect x="${W * 0.28}" y="${H * 0.14}" width="${W * 0.44}" height="${H * 0.3}" rx="3" fill="#2f5d4a" stroke="#8a5a3b" stroke-width="5"/>`);
    else {
      // a window shows the hour and the weather outside
      const ww = Math.min(84, W * 0.26), x = W * 0.2, y = H * 0.12, h = 76, i = id(), w = weatherOf(o.weather);
      G(g, grad(i, TIME[t][0], TIME[t][1]) + `<rect x="${x}" y="${y}" width="${ww}" height="${h}" fill="url(#${i})"/>`
        + (w === 'rain' || w === 'storm' ? Array.from({ length: 9 }, (_, k) => `<path d="M${x + 6 + ((k * 29) % (ww - 12))} ${y + 8 + ((k * 17) % 52)}l-3 10" stroke="#eaf5ff" stroke-width="1.6"/>`).join('') : '')
        + (t === 'night' && w === 'clear' ? `<circle cx="${x + ww * 0.7}" cy="${y + 20}" r="8" fill="#ffe9a8"/>` : '')
        + `<path d="M${x} ${y}h${ww}v${h}h${-ww}zM${x + ww / 2} ${y}v${h}M${x} ${y + h / 2}h${ww}" fill="none" stroke="#fffaf0" stroke-width="5"/>`);
    }
    if (p.table) G(g, `<rect x="${W * 0.52}" y="${hy}" width="${W * 0.5}" height="10" fill="#7d5638"/><rect x="${W * 0.54}" y="${hy + 10}" width="${W * 0.48}" height="24" fill="#94683f"/>`);
  }

  S.place = (g, o, W, H) => {
    const k = word(o.place), name = OUT[k] || IN[k] ? k : ALIAS[k] || 'field';
    const p = OUT[name] || IN[name], t = timeOf(o.time);
    (OUT[name] ? outside : inside)(g, p, o, W, H);
    for (const [n, x, size, dy] of p.back) icon(g, n, (W * x) / 100, H * 0.62 + dy, size);
    const veil = p.cave ? 'rgba(10,8,14,.3)' : TIME[t][2];
    if (veil && !p.space) G(g, `<rect width="${W}" height="${H}" fill="${veil}"${IN[name] ? ' opacity=".6"' : ''}/>`);
    return IN[name] ? 'in' : p.sea === 2 ? 'sea' : name === 'sky' ? 'air' : 'out';
  };

  /** The boat people at sea stand in, from x0 to x1, its rim just under y. */
  S.boat = (g, x0, x1, y) => G(g, `<path d="M${x0} ${y}H${x1}Q${x1 - 8} ${y + 32} ${x1 - 30} ${y + 34}H${x0 + 30}Q${x0 + 8} ${y + 32} ${x0} ${y}z" fill="#9a6237"/><path d="M${x0 + 5} ${y + 12}H${x1 - 5}" stroke="#7a4a26" stroke-width="2.5"/><path d="M${x0 - 3} ${y}H${x1 + 3}" stroke="#c58a52" stroke-width="6" stroke-linecap="round"/><path d="M${x0 + 6} ${y + 33}H${x1 - 6}" stroke-linecap="round" fill="none" stroke="#d5effc" stroke-width="3" opacity=".8"/>`);

  S.weather = (g, weather, W, H) => {
    const w = weatherOf(weather);
    if (w === 'rain' || w === 'storm') {
      // two sheets of drops, each drawn twice (one above the other) and slid down as one piece
      for (const c of ['a', 'b']) {
        let d = '';
        for (let k = 0; k < 34; k++) { const x = ((k * 61 + (c === 'b' ? 31 : 0)) % 100) / 100 * (W + 40), y = ((k * 43) % 100) / 100 * H; d += `M${x} ${y}l-5 15M${x} ${y - H}l-5 15`; }
        const s = G(g, `<path d="${d}" stroke="#cfe6f8" stroke-width="${c === 'a' ? 1.8 : 1.1}" opacity=".75"/>`, 'fall rain ' + c);
        s.style.setProperty('--h', H + 'px');
      }
      if (w === 'storm') G(g, `<rect width="${W}" height="${H}" fill="#fff"/>`, 'flash');
    } else if (w === 'snow') {
      for (const c of ['a', 'b']) {
        let d = '';
        for (let k = 0; k < 26; k++) { const x = ((k * 61 + (c === 'b' ? 27 : 0)) % 100) / 100 * W, y = ((k * 47) % 100) / 100 * H, r = 1.6 + (k % 3); d += `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y - H}" r="${r}"/>`; }
        G(g, `<g fill="#fff" opacity=".9">${d}</g>`, 'fall snow ' + c).style.setProperty('--h', H + 'px');
      }
    } else if (w === 'fog') G(g, `<rect x="-60" width="${W + 120}" height="${H}" fill="#dfe4e8" opacity=".38"/><ellipse cx="${W * 0.3}" cy="${H * 0.6}" rx="${W * 0.45}" ry="22" fill="#fff" opacity=".4"/><ellipse cx="${W * 0.8}" cy="${H * 0.74}" rx="${W * 0.4}" ry="18" fill="#fff" opacity=".35"/>`, 'cloud b');
    else if (w === 'wind') G(g, `<path d="M${W * 0.1} ${H * 0.3}h90q14 0 12-10t-14-4M${W * 0.45} ${H * 0.44}h110q14 0 12-10t-14-4M${W * 0.2} ${H * 0.56}h70" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>`, 'gust');
  };
})();
